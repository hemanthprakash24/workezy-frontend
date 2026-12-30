using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Net;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Net.NetworkInformation;
using System.Net.Sockets;
using System.Security.Cryptography;
using System.Security.Cryptography.X509Certificates;
using System.ServiceProcess;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Timers;
using System.Web.Script.Serialization;
using Microsoft.Win32;

namespace Workezzy.CyberShield {
    public class CyberShieldService : ServiceBase {
        public const string ServiceId = "WorkezzyCyberTHaDService";
        const string CustomerApi = "https://workezy-backend.onrender.com/api/cybershield/customer";
        const int FastTickIntervalMs = 60000;   // 60 seconds
        const int SlowTickMultiplier = 5;       // 5 minutes (5 x 60s)
        const int BurstThreshold = 15;          // >15 files in 5 seconds
        const int BurstWindowSeconds = 5;

        static readonly string[] SuspiciousExecExtensions = { ".exe", ".bat", ".ps1", ".vbs", ".scr", ".msi" };
        static readonly string[] RansomwareExtensions = { ".locked", ".enc", ".crypt" };
        static readonly int[] DefaultSuspiciousPorts = { 4444, 5555, 6667, 31337 };
        static readonly string[] DefaultMinerNames = { "xmrig", "minerd", "cgminer" };
        static readonly string[] RemoteAccessNames = { "anydesk", "teamviewer", "rustdesk", "ultraviewer", "remoting_host" };

        static readonly HashSet<string> seenRemovableDrives = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        static readonly HashSet<string> knownLanMacs = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        static bool lanBaselineInitialized = false;
        static readonly HashSet<string> knownStartupEntries = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        static bool startupBaselineInitialized = false;
        static readonly HashSet<string> knownDnsServers = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        static bool dnsBaselineInitialized = false;
        static readonly ConcurrentDictionary<int, CpuSample> cpuSamples = new ConcurrentDictionary<int, CpuSample>();
        static readonly ConcurrentDictionary<string, DateTime> alertCooldowns = new ConcurrentDictionary<string, DateTime>(StringComparer.OrdinalIgnoreCase);
        static readonly object burstLock = new object();
        static readonly Queue<DateTime> recentFileEvents = new Queue<DateTime>();
        static readonly object queueFileLock = new object();

        readonly List<FileSystemWatcher> watchers = new List<FileSystemWatcher>();
        System.Timers.Timer monitorTimer;
        int tickCount = 0;
        int timerRunning = 0;
        RuleStore ruleStore;

        class CpuSample {
            public TimeSpan TotalProcessorTime { get; set; }
            public DateTime TimestampUtc { get; set; }
        }

        public class PairingData {
            public string deviceId { get; set; }
            public string deviceCredential { get; set; }
        }

        public class SecurityEventPayload {
            public string ruleId { get; set; }
            public string eventType { get; set; }
            public string severity { get; set; }
            public string detectionSource { get; set; }
            public string title { get; set; }
            public string detail { get; set; }
            public string processName { get; set; }
            public string timestamp { get; set; }
        }

        public class RuleCacheData {
            public int version { get; set; }
            public string expiresAt { get; set; }
            public string sha256 { get; set; }
            public List<string> maliciousHashes { get; set; }
            public List<string> maliciousIps { get; set; }
            public List<string> maliciousDomains { get; set; }
            public List<int> suspiciousPorts { get; set; }
            public List<string> minerProcesses { get; set; }
        }

        public class RuleStore {
            public int Version { get; private set; }
            public HashSet<string> MaliciousHashes { get; private set; }
            public HashSet<string> MaliciousIps { get; private set; }
            public HashSet<string> MaliciousDomains { get; private set; }
            public HashSet<int> SuspiciousPorts { get; private set; }
            public HashSet<string> MinerProcesses { get; private set; }

            public RuleStore() {
                Version = 1;
                MaliciousHashes = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
                MaliciousIps = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
                MaliciousDomains = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
                SuspiciousPorts = new HashSet<int>(DefaultSuspiciousPorts);
                MinerProcesses = new HashSet<string>(DefaultMinerNames, StringComparer.OrdinalIgnoreCase);
            }

            public static RuleStore LoadFromCache() {
                var store = new RuleStore();
                try {
                    string path = RulesCachePath();
                    if (!File.Exists(path)) return store;
                    string json = File.ReadAllText(path, Encoding.UTF8);
                    var data = new JavaScriptSerializer().Deserialize<RuleCacheData>(json);
                    if (data == null) return store;

                    DateTimeOffset expiry;
                    if (!string.IsNullOrWhiteSpace(data.expiresAt) &&
                        DateTimeOffset.TryParse(data.expiresAt, out expiry) &&
                        expiry <= DateTimeOffset.UtcNow) {
                        return store;
                    }

                    if (!string.IsNullOrWhiteSpace(data.sha256)) {
                        string canonical = CanonicalCachePayload(data);
                        if (!string.Equals(data.sha256.Trim(), ComputeSha256Hex(canonical), StringComparison.OrdinalIgnoreCase)) {
                            return store;
                        }
                    }

                    store.Version = data.version > 0 ? data.version : 1;
                    if (data.maliciousHashes != null) {
                        foreach (string h in data.maliciousHashes) {
                            if (!string.IsNullOrWhiteSpace(h)) store.MaliciousHashes.Add(h.Trim().ToLowerInvariant());
                        }
                    }
                    if (data.maliciousIps != null) {
                        foreach (string ip in data.maliciousIps) {
                            if (!string.IsNullOrWhiteSpace(ip)) store.MaliciousIps.Add(ip.Trim());
                        }
                    }
                    if (data.maliciousDomains != null) {
                        foreach (string d in data.maliciousDomains) {
                            if (!string.IsNullOrWhiteSpace(d)) store.MaliciousDomains.Add(d.Trim().ToLowerInvariant());
                        }
                    }
                    if (data.suspiciousPorts != null && data.suspiciousPorts.Count > 0) {
                        foreach (int p in data.suspiciousPorts) {
                            if (p > 0 && p <= 65535) store.SuspiciousPorts.Add(p);
                        }
                    }
                    if (data.minerProcesses != null && data.minerProcesses.Count > 0) {
                        foreach (string m in data.minerProcesses) {
                            if (!string.IsNullOrWhiteSpace(m)) store.MinerProcesses.Add(m.Trim().ToLowerInvariant());
                        }
                    }
                } catch { }
                return store;
            }

            static string CanonicalCachePayload(RuleCacheData data) {
                var hashes = (data.maliciousHashes ?? new List<string>()).Select(s => (s ?? "").Trim().ToLowerInvariant()).Where(s => s.Length > 0).OrderBy(s => s, StringComparer.Ordinal);
                var ips = (data.maliciousIps ?? new List<string>()).Select(s => (s ?? "").Trim()).Where(s => s.Length > 0).OrderBy(s => s, StringComparer.Ordinal);
                var domains = (data.maliciousDomains ?? new List<string>()).Select(s => (s ?? "").Trim().ToLowerInvariant()).Where(s => s.Length > 0).OrderBy(s => s, StringComparer.Ordinal);
                return string.Format("{0}|{1}|{2}|{3}|{4}", data.version, (data.expiresAt ?? "").Trim(), string.Join(",", hashes), string.Join(",", ips), string.Join(",", domains));
            }
        }

        public CyberShieldService() {
            ServiceName = ServiceId;
            CanStop = true;
            CanShutdown = true;
            AutoLog = true;
        }

        static string DataDirectory() {
            return Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Workezzy", "CyberTHaD");
        }

        static string CredentialPath() {
            return Path.Combine(DataDirectory(), "device.dat");
        }

        static string ProtectedFoldersConfigPath() {
            return Path.Combine(DataDirectory(), "protected-folders.txt");
        }

        static string RulesCachePath() {
            return Path.Combine(DataDirectory(), "rules-cache.json");
        }

        static string EventsQueuePath() {
            return Path.Combine(DataDirectory(), "events-queue.jsonl");
        }

        public static PairingData ReadCredential() {
            try {
                string path = CredentialPath();
                if (!File.Exists(path)) return null;
                byte[] cipher = File.ReadAllBytes(path);
                byte[] raw;
                try {
                    raw = ProtectedData.Unprotect(cipher, null, DataProtectionScope.CurrentUser);
                } catch {
                    raw = ProtectedData.Unprotect(cipher, null, DataProtectionScope.LocalMachine);
                }
                return new JavaScriptSerializer().Deserialize<PairingData>(Encoding.UTF8.GetString(raw));
            } catch {
                return null;
            }
        }

        static HttpClient CreateHttpsClient(string token) {
            ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12;
            var client = new HttpClient(new HttpClientHandler { AllowAutoRedirect = false }) {
                Timeout = TimeSpan.FromSeconds(15)
            };
            client.DefaultRequestHeaders.Accept.Add(new MediaTypeWithQualityHeaderValue("application/json"));
            if (!string.IsNullOrWhiteSpace(token)) {
                client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token.Trim());
            }
            return client;
        }

        static void EnqueueOfflineEvent(SecurityEventPayload payload) {
            try {
                string path = EventsQueuePath();
                Directory.CreateDirectory(Path.GetDirectoryName(path));
                string line = new JavaScriptSerializer().Serialize(payload);
                lock (queueFileLock) {
                    if (File.Exists(path)) {
                        var existing = File.ReadAllLines(path, Encoding.UTF8);
                        if (existing.Length >= 1000) {
                            File.WriteAllLines(path, existing.Skip(existing.Length - 900).ToArray(), Encoding.UTF8);
                        }
                    }
                    File.AppendAllText(path, line + Environment.NewLine, Encoding.UTF8);
                }
            } catch { }
        }

        static async Task FlushOfflineQueueAsync(PairingData data) {
            if (data == null) return;
            Guid id;
            if (!Guid.TryParse(data.deviceId, out id)) return;
            string path = EventsQueuePath();
            string[] lines;
            lock (queueFileLock) {
                if (!File.Exists(path)) return;
                lines = File.ReadAllLines(path, Encoding.UTF8).Where(l => !string.IsNullOrWhiteSpace(l)).ToArray();
                if (lines.Length == 0) return;
            }

            var remaining = new List<string>();
            bool networkFailed = false;
            using (var client = CreateHttpsClient(data.deviceCredential)) {
                string url = CustomerApi + "/devices/" + id.ToString() + "/events";
                foreach (string line in lines) {
                    if (networkFailed) {
                        remaining.Add(line);
                        continue;
                    }
                    try {
                        using (var content = new StringContent(line, Encoding.UTF8, "application/json")) {
                            var resp = await client.PostAsync(url, content);
                            if (!resp.IsSuccessStatusCode && (int)resp.StatusCode >= 500) {
                                networkFailed = true;
                                remaining.Add(line);
                            }
                        }
                    } catch {
                        networkFailed = true;
                        remaining.Add(line);
                    }
                }
            }

            lock (queueFileLock) {
                if (remaining.Count == 0) {
                    try { File.Delete(path); } catch { }
                } else {
                    try { File.WriteAllLines(path, remaining.ToArray(), Encoding.UTF8); } catch { }
                }
            }
        }

        static bool ShouldEmitAlert(string dedupKey, TimeSpan cooldown) {
            DateTime now = DateTime.UtcNow;
            DateTime last;
            if (alertCooldowns.TryGetValue(dedupKey, out last) && (now - last) < cooldown) {
                return false;
            }
            alertCooldowns[dedupKey] = now;
            return true;
        }

        static async Task EmitEventAsync(PairingData data, string ruleId, string eventType, string severity, string detectionSource, string title, string detail, string processName) {
            var payload = new SecurityEventPayload {
                ruleId = ruleId,
                eventType = eventType,
                severity = severity,
                detectionSource = detectionSource,
                title = title,
                detail = detail,
                processName = processName ?? "",
                timestamp = DateTimeOffset.UtcNow.ToString("o")
            };

            if (data == null) {
                EnqueueOfflineEvent(payload);
                return;
            }
            Guid id;
            if (!Guid.TryParse(data.deviceId, out id)) {
                EnqueueOfflineEvent(payload);
                return;
            }

            string json = new JavaScriptSerializer().Serialize(payload);
            try {
                using (var client = CreateHttpsClient(data.deviceCredential))
                using (var content = new StringContent(json, Encoding.UTF8, "application/json")) {
                    var resp = await client.PostAsync(CustomerApi + "/devices/" + id.ToString() + "/events", content);
                    if (!resp.IsSuccessStatusCode) {
                        EnqueueOfflineEvent(payload);
                    }
                }
            } catch {
                EnqueueOfflineEvent(payload);
            }
        }

        static async Task SendHeartbeatAsync(PairingData data) {
            if (data == null) return;
            Guid id;
            if (!Guid.TryParse(data.deviceId, out id)) return;
            try {
                using (var client = CreateHttpsClient(data.deviceCredential))
                using (var content = new StringContent("{}", Encoding.UTF8, "application/json")) {
                    await client.PostAsync(CustomerApi + "/devices/" + id.ToString() + "/heartbeat", content);
                }
            } catch { }
        }

        // --- Protected Folder Monitoring ---

        public static string[] GetProtectedFolders() {
            var folders = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
            string profile = Environment.GetFolderPath(Environment.SpecialFolder.UserProfile);
            if (!string.IsNullOrEmpty(profile)) {
                folders.Add(Path.Combine(profile, "Downloads"));
            }
            string docs = Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments);
            if (!string.IsNullOrEmpty(docs)) folders.Add(docs);
            string desktop = Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory);
            if (!string.IsNullOrEmpty(desktop)) folders.Add(desktop);

            try {
                string cfg = ProtectedFoldersConfigPath();
                if (File.Exists(cfg)) {
                    foreach (string rawLine in File.ReadAllLines(cfg, Encoding.UTF8)) {
                        string line = (rawLine ?? "").Trim();
                        if (string.IsNullOrEmpty(line) || line.StartsWith("#")) continue;
                        string expanded = Environment.ExpandEnvironmentVariables(line);
                        if (Directory.Exists(expanded)) folders.Add(expanded);
                    }
                }
            } catch { }

            return folders.Where(Directory.Exists).ToArray();
        }

        void StartFolderWatchers() {
            foreach (string folder in GetProtectedFolders()) {
                try {
                    var watcher = new FileSystemWatcher(folder) {
                        IncludeSubdirectories = false,
                        NotifyFilter = NotifyFilters.FileName | NotifyFilters.LastWrite | NotifyFilters.Size,
                        EnableRaisingEvents = true
                    };
                    watcher.Created += OnProtectedFileCreatedOrChanged;
                    watcher.Changed += OnProtectedFileCreatedOrChanged;
                    watcher.Renamed += OnProtectedFileRenamed;
                    watchers.Add(watcher);
                } catch { }
            }
        }

        void OnProtectedFileCreatedOrChanged(object sender, FileSystemEventArgs e) {
            try {
                string name = e.Name ?? "";
                string ext = Path.GetExtension(name).ToLowerInvariant();
                if (e.ChangeType == WatcherChangeTypes.Created && SuspiciousExecExtensions.Contains(ext)) {
                    if (ShouldEmitAlert("fs-exec:" + e.FullPath, TimeSpan.FromMinutes(2))) {
                        var _ = EmitEventAsync(
                            ReadCredential(),
                            "FS-EXEC",
                            "malware_defender_assisted",
                            "medium",
                            "CYBER_THAD_HEURISTIC",
                            "Suspicious executable in protected folder: " + name,
                            "Verify publisher or run Windows Defender before opening " + e.FullPath,
                            name
                        );
                    }
                }
                RecordBurstAndAlertIfExceeded(e.FullPath);
            } catch { }
        }

        void OnProtectedFileRenamed(object sender, RenamedEventArgs e) {
            try {
                string name = e.Name ?? "";
                string ext = Path.GetExtension(name).ToLowerInvariant();
                if (RansomwareExtensions.Contains(ext)) {
                    if (ShouldEmitAlert("fs-ransom-ext:" + e.FullPath, TimeSpan.FromMinutes(5))) {
                        var _ = EmitEventAsync(
                            ReadCredential(),
                            "FS-RANSOM-EXT",
                            "ransomware_behavior",
                            "high",
                            "CYBER_THAD_HEURISTIC",
                            "Suspicious ransomware extension rename: " + name,
                            "File renamed to " + ext + " in protected folder. Disconnect from network and inspect running processes before quarantining.",
                            name
                        );
                    }
                }
                RecordBurstAndAlertIfExceeded(e.FullPath);
            } catch { }
        }

        void RecordBurstAndAlertIfExceeded(string samplePath) {
            bool burstDetected = false;
            lock (burstLock) {
                DateTime now = DateTime.UtcNow;
                recentFileEvents.Enqueue(now);
                while (recentFileEvents.Count > 0 && (now - recentFileEvents.Peek()).TotalSeconds > BurstWindowSeconds) {
                    recentFileEvents.Dequeue();
                }
                if (recentFileEvents.Count > BurstThreshold) {
                    burstDetected = true;
                    recentFileEvents.Clear();
                }
            }
            if (burstDetected && ShouldEmitAlert("fs-ransom-burst", TimeSpan.FromMinutes(1))) {
                var _ = EmitEventAsync(
                    ReadCredential(),
                    "FS-RANSOM-BURST",
                    "ransomware_behavior",
                    "critical",
                    "CYBER_THAD_HEURISTIC",
                    "Rapid bulk file-modification burst detected",
                    "More than 15 file modifications occurred within 5 seconds near " + samplePath + ". Pause unknown processes, disconnect network, and quarantine affected files safely.",
                    ""
                );
            }
        }

        // --- Shared Helpers ---

        public static string ComputeSha256Hex(string payload) {
            using (var sha = SHA256.Create()) {
                byte[] hash = sha.ComputeHash(Encoding.UTF8.GetBytes(payload ?? ""));
                var sb = new StringBuilder(hash.Length * 2);
                foreach (byte b in hash) sb.Append(b.ToString("x2"));
                return sb.ToString();
            }
        }

        public static string ComputeFileSha256Hex(string filePath) {
            try {
                using (var fs = new FileStream(filePath, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete))
                using (var sha = SHA256.Create()) {
                    byte[] hash = sha.ComputeHash(fs);
                    var sb = new StringBuilder(hash.Length * 2);
                    foreach (byte b in hash) sb.Append(b.ToString("x2"));
                    return sb.ToString();
                }
            } catch {
                return null;
            }
        }

        static bool IsAuthenticodeSigned(string filePath) {
            try {
                using (var cert = X509Certificate.CreateFromSignedFile(filePath)) {
                    return cert != null && cert.GetCertHash().Length > 0;
                }
            } catch {
                return false;
            }
        }

        static bool IsTempExecutionPath(string filePath) {
            if (string.IsNullOrWhiteSpace(filePath)) return false;
            string lower = filePath.ToLowerInvariant();
            string tempDir = (Path.GetTempPath() ?? "").TrimEnd('\\').ToLowerInvariant();
            return (!string.IsNullOrEmpty(tempDir) && lower.StartsWith(tempDir))
                || lower.Contains("\\appdata\\local\\temp\\")
                || lower.Contains("\\windows\\temp\\")
                || lower.Contains("\\temp\\");
        }

        static string RunShortProcess(string fileName, string arguments, int timeoutMs) {
            try {
                var psi = new ProcessStartInfo {
                    FileName = fileName,
                    Arguments = arguments,
                    UseShellExecute = false,
                    RedirectStandardOutput = true,
                    RedirectStandardError = true,
                    CreateNoWindow = true
                };
                using (var proc = Process.Start(psi)) {
                    if (proc == null) return "";
                    var outTask = proc.StandardOutput.ReadToEndAsync();
                    if (!proc.WaitForExit(timeoutMs)) {
                        try { proc.Kill(); } catch { }
                        return "";
                    }
                    return outTask.Wait(1000) ? (outTask.Result ?? "") : "";
                }
            } catch { return ""; }
        }

        // --- DE-006 / DE-008: Suspicious Unsigned/Temp-Path Process & SHA-256 RuleStore Check ---

        public static List<SecurityEventPayload> ScanProcessesForSuspiciousAndHashes(RuleStore rules) {
            var findings = new List<SecurityEventPayload>();
            try {
                foreach (var proc in Process.GetProcesses()) {
                    try {
                        string exePath = null;
                        try { exePath = proc.MainModule != null ? proc.MainModule.FileName : null; } catch { continue; }
                        if (string.IsNullOrWhiteSpace(exePath) || !File.Exists(exePath)) continue;

                        bool inTemp = IsTempExecutionPath(exePath);
                        bool hasRulesHashes = rules != null && rules.MaliciousHashes.Count > 0;
                        if (!inTemp && !hasRulesHashes) continue;

                        string sha256 = ComputeFileSha256Hex(exePath);
                        if (hasRulesHashes && !string.IsNullOrEmpty(sha256) && rules.MaliciousHashes.Contains(sha256)) {
                            findings.Add(new SecurityEventPayload {
                                ruleId = "DE-008",
                                eventType = "malicious_process_hash",
                                severity = "critical",
                                detectionSource = "CYBER_THAD_RULES",
                                title = "Known malicious process hash detected: " + proc.ProcessName,
                                detail = "Process " + proc.ProcessName + " (" + exePath + ") matched cached threat SHA-256 " + sha256 + ".",
                                processName = proc.ProcessName,
                                timestamp = DateTimeOffset.UtcNow.ToString("o")
                            });
                            continue;
                        }

                        if (inTemp && !IsAuthenticodeSigned(exePath)) {
                            findings.Add(new SecurityEventPayload {
                                ruleId = "DE-006",
                                eventType = "suspicious_temp_process",
                                severity = "high",
                                detectionSource = "CYBER_THAD_HEURISTIC",
                                title = "Unsigned process running from Temp path: " + proc.ProcessName,
                                detail = "Unsigned executable running from temporary directory: " + exePath + " (SHA-256: " + (sha256 ?? "unavailable") + ").",
                                processName = proc.ProcessName,
                                timestamp = DateTimeOffset.UtcNow.ToString("o")
                            });
                        }
                    } catch { }
                    finally { try { proc.Dispose(); } catch { } }
                }
            } catch { }
            return findings;
        }

        // --- DE-011: Cryptojacking CPU-Spike & Known Miner Check ---

        public static List<SecurityEventPayload> DetectCryptojackingProcesses(RuleStore rules) {
            var findings = new List<SecurityEventPayload>();
            var miners = (rules != null && rules.MinerProcesses.Count > 0)
                ? rules.MinerProcesses
                : new HashSet<string>(DefaultMinerNames, StringComparer.OrdinalIgnoreCase);

            var activePids = new HashSet<int>();
            DateTime now = DateTime.UtcNow;
            int cores = Math.Max(1, Environment.ProcessorCount);

            try {
                foreach (var proc in Process.GetProcesses()) {
                    try {
                        activePids.Add(proc.Id);
                        string name = (proc.ProcessName ?? "").ToLowerInvariant();
                        if (miners.Any(m => name.Contains(m))) {
                            findings.Add(new SecurityEventPayload {
                                ruleId = "DE-011",
                                eventType = "cryptojacking_detected",
                                severity = "high",
                                detectionSource = "CYBER_THAD_HEURISTIC",
                                title = "Known cryptominer process detected: " + proc.ProcessName,
                                detail = "Process " + proc.ProcessName + " (PID " + proc.Id + ") matches known cryptojacking binary signature.",
                                processName = proc.ProcessName,
                                timestamp = DateTimeOffset.UtcNow.ToString("o")
                            });
                        }

                        if (proc.Id > 4) {
                            TimeSpan cpuTime = proc.TotalProcessorTime;
                            CpuSample prev;
                            if (cpuSamples.TryGetValue(proc.Id, out prev)) {
                                double wallMs = (now - prev.TimestampUtc).TotalMilliseconds;
                                if (wallMs >= 10000) {
                                    double cpuPct = ((cpuTime - prev.TotalProcessorTime).TotalMilliseconds / (wallMs * cores)) * 100.0;
                                    cpuSamples[proc.Id] = new CpuSample { TotalProcessorTime = cpuTime, TimestampUtc = now };
                                    if (cpuPct >= 85.0 && !name.Equals("system", StringComparison.OrdinalIgnoreCase) && !name.Equals("idle", StringComparison.OrdinalIgnoreCase)) {
                                        findings.Add(new SecurityEventPayload {
                                            ruleId = "DE-011",
                                            eventType = "cryptojacking_cpu_spike",
                                            severity = "medium",
                                            detectionSource = "OS_TELEMETRY",
                                            title = "Sustained high CPU spike detected: " + proc.ProcessName,
                                            detail = string.Format("Process {0} (PID {1}) sustained {2:F1}% total CPU utilization.", proc.ProcessName, proc.Id, cpuPct),
                                            processName = proc.ProcessName,
                                            timestamp = DateTimeOffset.UtcNow.ToString("o")
                                        });
                                    }
                                }
                            } else {
                                cpuSamples[proc.Id] = new CpuSample { TotalProcessorTime = cpuTime, TimestampUtc = now };
                            }
                        }
                    } catch { }
                    finally { try { proc.Dispose(); } catch { } }
                }
                foreach (int pid in cpuSamples.Keys.ToArray()) {
                    if (!activePids.Contains(pid)) {
                        CpuSample removed;
                        cpuSamples.TryRemove(pid, out removed);
                    }
                }
            } catch { }
            return findings;
        }

        // --- DE-012 / NG-004 / NG-008: Active TCP Connections Check ---

        public static List<SecurityEventPayload> ScanActiveTcpConnections(RuleStore rules) {
            var findings = new List<SecurityEventPayload>();
            var suspiciousPorts = (rules != null && rules.SuspiciousPorts.Count > 0)
                ? rules.SuspiciousPorts
                : new HashSet<int>(DefaultSuspiciousPorts);

            try {
                var conns = IPGlobalProperties.GetIPGlobalProperties().GetActiveTcpConnections();
                foreach (var conn in conns) {
                    string remoteIp = conn.RemoteEndPoint != null && conn.RemoteEndPoint.Address != null
                        ? conn.RemoteEndPoint.Address.ToString()
                        : "";
                    int remotePort = conn.RemoteEndPoint != null ? conn.RemoteEndPoint.Port : 0;
                    int localPort = conn.LocalEndPoint != null ? conn.LocalEndPoint.Port : 0;

                    if (rules != null && !string.IsNullOrEmpty(remoteIp) && rules.MaliciousIps.Contains(remoteIp)) {
                        findings.Add(new SecurityEventPayload {
                            ruleId = "NG-004",
                            eventType = "malicious_ip_connection",
                            severity = "critical",
                            detectionSource = "CYBER_THAD_RULES",
                            title = "Connection to cached malicious IP: " + remoteIp,
                            detail = string.Format("Active TCP connection to {0}:{1} (state {2}) matched cached threat IP list.", remoteIp, remotePort, conn.State),
                            processName = "",
                            timestamp = DateTimeOffset.UtcNow.ToString("o")
                        });
                    }

                    if (suspiciousPorts.Contains(remotePort) || suspiciousPorts.Contains(localPort)) {
                        int flaggedPort = suspiciousPorts.Contains(remotePort) ? remotePort : localPort;
                        findings.Add(new SecurityEventPayload {
                            ruleId = "DE-012",
                            eventType = "suspicious_port_connection",
                            severity = "high",
                            detectionSource = "OS_TELEMETRY",
                            title = "Suspicious port activity detected: " + flaggedPort,
                            detail = string.Format("Active TCP connection between {0} and {1}:{2} uses known C2/backdoor port {3}.", conn.LocalEndPoint, remoteIp, remotePort, flaggedPort),
                            processName = "",
                            timestamp = DateTimeOffset.UtcNow.ToString("o")
                        });
                    }
                }
            } catch { }
            return findings;
        }

        // --- NG-010: DNS Server Configuration Check ---

        public static List<SecurityEventPayload> InspectDnsConfiguration(RuleStore rules) {
            var findings = new List<SecurityEventPayload>();
            try {
                var currentDns = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
                foreach (var ni in NetworkInterface.GetAllNetworkInterfaces()) {
                    if (ni.OperationalStatus != OperationalStatus.Up) continue;
                    if (ni.NetworkInterfaceType == NetworkInterfaceType.Loopback) continue;
                    var props = ni.GetIPProperties();
                    if (props == null) continue;
                    foreach (IPAddress dns in props.DnsAddresses) {
                        if (dns == null) continue;
                        if (dns.AddressFamily != AddressFamily.InterNetwork && dns.AddressFamily != AddressFamily.InterNetworkV6) continue;
                        string ip = dns.ToString();
                        currentDns.Add(ip);
                        if (rules != null && rules.MaliciousIps.Contains(ip)) {
                            findings.Add(new SecurityEventPayload {
                                ruleId = "NG-010",
                                eventType = "dns_hijack_suspected",
                                severity = "critical",
                                detectionSource = "CYBER_THAD_RULES",
                                title = "Malicious DNS server configured: " + ip,
                                detail = "Network adapter " + ni.Name + " is configured with DNS server " + ip + " which matches cached threat intelligence.",
                                processName = "",
                                timestamp = DateTimeOffset.UtcNow.ToString("o")
                            });
                        }
                    }
                }

                if (!dnsBaselineInitialized) {
                    foreach (string ip in currentDns) knownDnsServers.Add(ip);
                    dnsBaselineInitialized = true;
                } else {
                    var added = currentDns.Where(ip => !knownDnsServers.Contains(ip)).ToArray();
                    if (added.Length > 0) {
                        foreach (string ip in added) knownDnsServers.Add(ip);
                        findings.Add(new SecurityEventPayload {
                            ruleId = "NG-010",
                            eventType = "dns_configuration_changed",
                            severity = "medium",
                            detectionSource = "OS_TELEMETRY",
                            title = "DNS server configuration changed",
                            detail = "New DNS server address(es) detected: " + string.Join(", ", added) + ". Verify this matches your router or trusted DNS provider.",
                            processName = "",
                            timestamp = DateTimeOffset.UtcNow.ToString("o")
                        });
                    }
                }
            } catch { }
            return findings;
        }

        // --- DE-014: Chrome Browser Extension Audit ---

        public static List<SecurityEventPayload> AuditChromeExtensions() {
            var findings = new List<SecurityEventPayload>();
            try {
                string extRoot = Path.Combine(
                    Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                    "Google", "Chrome", "User Data", "Default", "Extensions"
                );
                if (!Directory.Exists(extRoot)) return findings;

                foreach (string extDir in Directory.GetDirectories(extRoot)) {
                    try {
                        var versionDir = Directory.GetDirectories(extDir)
                            .OrderByDescending(d => d, StringComparer.OrdinalIgnoreCase)
                            .FirstOrDefault();
                        if (versionDir == null) continue;
                        string manifestPath = Path.Combine(versionDir, "manifest.json");
                        if (!File.Exists(manifestPath)) continue;

                        string manifest = File.ReadAllText(manifestPath, Encoding.UTF8);
                        bool hasAllUrls = manifest.IndexOf("<all_urls>", StringComparison.OrdinalIgnoreCase) >= 0;
                        bool hasWebRequest = manifest.IndexOf("webRequest", StringComparison.OrdinalIgnoreCase) >= 0;
                        if (hasAllUrls && hasWebRequest) {
                            string extId = Path.GetFileName(extDir);
                            findings.Add(new SecurityEventPayload {
                                ruleId = "DE-014",
                                eventType = "risky_browser_extension",
                                severity = "medium",
                                detectionSource = "CYBER_THAD_HEURISTIC",
                                title = "High-privilege Chrome extension detected: " + extId,
                                detail = "Extension " + extId + " requests both <all_urls> and webRequest permissions, allowing interception of web traffic.",
                                processName = "chrome",
                                timestamp = DateTimeOffset.UtcNow.ToString("o")
                            });
                        }
                    } catch { }
                }
            } catch { }
            return findings;
        }

        // --- DE-009 / DE-010 / DE-015 / NG-005 / NG-014 ---

        public static string DetectRemoteAccessTools() {
            try {
                var found = Process.GetProcesses()
                    .Select(p => { try { return p.ProcessName.ToLowerInvariant(); } catch { return ""; } finally { try { p.Dispose(); } catch { } } })
                    .Where(n => RemoteAccessNames.Any(k => n.Contains(k)))
                    .Distinct()
                    .ToArray();
                return found.Length > 0 ? string.Join(",", found) : "";
            } catch { return ""; }
        }

        public static string[] DetectUsbRemovableDrives() {
            var newlyInserted = new List<string>();
            try {
                foreach (var drive in DriveInfo.GetDrives()) {
                    try {
                        if (drive.DriveType == DriveType.Removable && drive.IsReady) {
                            string root = drive.Name ?? "";
                            if (!string.IsNullOrEmpty(root) && seenRemovableDrives.Add(root)) {
                                string label = "";
                                try { label = drive.VolumeLabel; } catch { }
                                newlyInserted.Add(string.IsNullOrEmpty(label) ? root : root + " (" + label + ")");
                            }
                        }
                    } catch { }
                }
            } catch { }
            return newlyInserted.ToArray();
        }

        public static string ReadWifiSecurity() {
            try {
                string output = RunShortProcess("netsh", "wlan show interfaces", 5000);
                if (string.IsNullOrEmpty(output)) return "";
                var lines = output.Split(new[] { '\r', '\n' }, StringSplitOptions.RemoveEmptyEntries);
                foreach (string line in lines) {
                    int idx = line.IndexOf(':');
                    if (idx <= 0) continue;
                    string key = line.Substring(0, idx).Trim();
                    if (!key.Equals("Authentication", StringComparison.OrdinalIgnoreCase)) continue;
                    string auth = line.Substring(idx + 1).Trim();
                    string upper = auth.ToUpperInvariant();
                    bool weak = upper == "OPEN"
                        || upper.Contains("WEP")
                        || (upper.Contains("WPA") && !upper.Contains("WPA2") && !upper.Contains("WPA3"));
                    if (weak) return auth;
                }
            } catch { }
            return "";
        }

        public static string[] DiscoverAuthorizedLanDevices(bool isPaired) {
            if (!isPaired) return new string[0];
            var newlyDiscovered = new List<string>();
            try {
                string output = RunShortProcess("arp", "-a", 5000);
                if (string.IsNullOrEmpty(output)) return new string[0];
                var currentMacs = new List<string>();
                var lines = output.Split(new[] { '\r', '\n' }, StringSplitOptions.RemoveEmptyEntries);
                foreach (string line in lines) {
                    var parts = line.Trim().Split(new[] { ' ', '\t' }, StringSplitOptions.RemoveEmptyEntries);
                    if (parts.Length >= 3 && parts[2].Equals("dynamic", StringComparison.OrdinalIgnoreCase)) {
                        string mac = parts[1].Trim();
                        if (!string.IsNullOrEmpty(mac)) currentMacs.Add(mac);
                    }
                }
                if (!lanBaselineInitialized) {
                    foreach (string mac in currentMacs) knownLanMacs.Add(mac);
                    lanBaselineInitialized = true;
                    return new string[0];
                }
                foreach (string mac in currentMacs) {
                    if (knownLanMacs.Add(mac)) newlyDiscovered.Add(mac);
                }
            } catch { }
            return newlyDiscovered.ToArray();
        }

        public static string[] DetectStartupChanges() {
            var newlyAdded = new List<string>();
            try {
                var currentNames = new List<string>();
                using (var hkcu = Registry.CurrentUser.OpenSubKey(@"Software\Microsoft\Windows\CurrentVersion\Run", false)) {
                    if (hkcu != null) currentNames.AddRange(hkcu.GetValueNames().Select(n => "HKCU\\" + n));
                }
                using (var hklm = Registry.LocalMachine.OpenSubKey(@"Software\Microsoft\Windows\CurrentVersion\Run", false)) {
                    if (hklm != null) currentNames.AddRange(hklm.GetValueNames().Select(n => "HKLM\\" + n));
                }
                if (!startupBaselineInitialized) {
                    foreach (string name in currentNames) knownStartupEntries.Add(name);
                    startupBaselineInitialized = true;
                    return new string[0];
                }
                foreach (string name in currentNames) {
                    if (knownStartupEntries.Add(name)) newlyAdded.Add(name);
                }
            } catch { }
            return newlyAdded.ToArray();
        }

        // --- Service Lifecycle & Periodic Execution ---

        protected override void OnStart(string[] args) {
            ruleStore = RuleStore.LoadFromCache();
            StartFolderWatchers();

            monitorTimer = new System.Timers.Timer(FastTickIntervalMs);
            monitorTimer.AutoReset = true;
            monitorTimer.Elapsed += async (s, e) => await OnMonitorTickAsync();
            monitorTimer.Start();
        }

        protected override void OnStop() {
            StopMonitors();
        }

        protected override void OnShutdown() {
            StopMonitors();
        }

        void StopMonitors() {
            if (monitorTimer != null) {
                monitorTimer.Stop();
                monitorTimer.Dispose();
                monitorTimer = null;
            }
            foreach (var w in watchers) {
                try { w.EnableRaisingEvents = false; w.Dispose(); } catch { }
            }
            watchers.Clear();
        }

        async Task OnMonitorTickAsync() {
            if (Interlocked.Exchange(ref timerRunning, 1) == 1) return;
            try {
                int currentTick = Interlocked.Increment(ref tickCount);
                var cred = ReadCredential();
                if (cred != null) {
                    await FlushOfflineQueueAsync(cred);
                }

                var rules = ruleStore ?? RuleStore.LoadFromCache();

                // Fast checks (every 60s): DE-006/DE-008, DE-011, DE-012/NG-004/NG-008, DE-009, DE-010
                foreach (var ev in ScanProcessesForSuspiciousAndHashes(rules)) {
                    if (ShouldEmitAlert(ev.ruleId + ":" + ev.processName + ":" + ev.title, TimeSpan.FromMinutes(10))) {
                        await EmitEventAsync(cred, ev.ruleId, ev.eventType, ev.severity, ev.detectionSource, ev.title, ev.detail, ev.processName);
                    }
                }
                foreach (var ev in DetectCryptojackingProcesses(rules)) {
                    if (ShouldEmitAlert(ev.ruleId + ":" + ev.processName, TimeSpan.FromMinutes(10))) {
                        await EmitEventAsync(cred, ev.ruleId, ev.eventType, ev.severity, ev.detectionSource, ev.title, ev.detail, ev.processName);
                    }
                }
                foreach (var ev in ScanActiveTcpConnections(rules)) {
                    if (ShouldEmitAlert(ev.ruleId + ":" + ev.title, TimeSpan.FromMinutes(5))) {
                        await EmitEventAsync(cred, ev.ruleId, ev.eventType, ev.severity, ev.detectionSource, ev.title, ev.detail, ev.processName);
                    }
                }

                string remote = DetectRemoteAccessTools();
                if (!string.IsNullOrEmpty(remote) && ShouldEmitAlert("DE-009:" + remote, TimeSpan.FromMinutes(5))) {
                    await EmitEventAsync(cred, "DE-009", "remote_access_detected", "medium", "OS_TELEMETRY", "Remote access tool active: " + remote, "Do not approve UPI or banking actions while screen sharing.", remote);
                }

                foreach (string usb in DetectUsbRemovableDrives()) {
                    await EmitEventAsync(cred, "DE-010", "usb_storage_inserted", "medium", "OS_TELEMETRY", "Removable USB storage inserted: " + usb, "Scan removable media before opening files.", usb);
                }

                // Slow checks (every 5m): Heartbeat, NG-010, DE-014, DE-015, NG-005, NG-014
                if (currentTick == 1 || (currentTick % SlowTickMultiplier) == 0) {
                    ruleStore = RuleStore.LoadFromCache();
                    if (cred != null) {
                        await SendHeartbeatAsync(cred);
                    }

                    foreach (var ev in InspectDnsConfiguration(ruleStore)) {
                        if (ShouldEmitAlert(ev.ruleId + ":" + ev.title, TimeSpan.FromMinutes(15))) {
                            await EmitEventAsync(cred, ev.ruleId, ev.eventType, ev.severity, ev.detectionSource, ev.title, ev.detail, ev.processName);
                        }
                    }

                    foreach (var ev in AuditChromeExtensions()) {
                        if (ShouldEmitAlert(ev.ruleId + ":" + ev.title, TimeSpan.FromHours(6))) {
                            await EmitEventAsync(cred, ev.ruleId, ev.eventType, ev.severity, ev.detectionSource, ev.title, ev.detail, ev.processName);
                        }
                    }

                    string[] newStartup = DetectStartupChanges();
                    if (newStartup.Length > 0) {
                        string entries = string.Join(",", newStartup);
                        await EmitEventAsync(cred, "DE-015", "startup_task_changed", "medium", "OS_TELEMETRY", "New startup entry added: " + entries, "Verify this program is authorized to run at startup.", entries);
                    }

                    string weakWifi = ReadWifiSecurity();
                    if (!string.IsNullOrEmpty(weakWifi) && ShouldEmitAlert("NG-005:" + weakWifi, TimeSpan.FromMinutes(15))) {
                        await EmitEventAsync(cred, "NG-005", "wifi_weak_security", "high", "OS_TELEMETRY", "Weak Wi-Fi security detected: " + weakWifi, "Avoid sensitive transactions on Open, WEP, or legacy WPA networks.", "");
                    }

                    string[] newLan = DiscoverAuthorizedLanDevices(cred != null);
                    if (newLan.Length > 0) {
                        string macList = string.Join(",", newLan);
                        await EmitEventAsync(cred, "NG-014", "network_unknown_device", "medium", "OS_TELEMETRY", "New LAN device(s) detected: " + macList, "Verify unknown devices on your local network.", "");
                    }
                }
            } catch { }
            finally {
                Interlocked.Exchange(ref timerRunning, 0);
            }
        }

        // --- Self-Test & Entry Point ---

        public static int RunSelfTest() {
            try {
                var rules = RuleStore.LoadFromCache();
                string[] folders = GetProtectedFolders();
                var procFindings = ScanProcessesForSuspiciousAndHashes(rules);
                var minerFindings = DetectCryptojackingProcesses(rules);
                var tcpFindings = ScanActiveTcpConnections(rules);
                var dnsFindings = InspectDnsConfiguration(rules);
                var extFindings = AuditChromeExtensions();
                string remote = DetectRemoteAccessTools();
                string[] usb = DetectUsbRemovableDrives();
                string[] startup = DetectStartupChanges();
                string wifi = ReadWifiSecurity();
                string[] lan = DiscoverAuthorizedLanDevices(false);
                bool httpsOk = CustomerApi.StartsWith("https://", StringComparison.OrdinalIgnoreCase);

                bool allOk = rules != null
                    && folders != null
                    && procFindings != null
                    && minerFindings != null
                    && tcpFindings != null
                    && dnsFindings != null
                    && extFindings != null
                    && remote != null
                    && usb != null
                    && startup != null
                    && wifi != null
                    && lan != null
                    && httpsOk;

                Console.WriteLine(string.Format(
                    "SelfTest: ok={0} folders={1} proc={2} miner={3} tcp={4} dns={5} ext={6}",
                    allOk, folders.Length, procFindings.Count, minerFindings.Count, tcpFindings.Count, dnsFindings.Count, extFindings.Count
                ));
                return allOk ? 0 : 1;
            } catch (Exception ex) {
                Console.Error.WriteLine("SelfTest failed: " + ex.Message);
                return 1;
            }
        }

        static int Main(string[] args) {
            if (args != null && args.Length == 1 && args[0] == "--self-test") {
                return RunSelfTest();
            }
            ServiceBase.Run(new CyberShieldService());
            return 0;
        }
    }
}
