using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Management;
using System.Net;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Numerics;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using System.Windows.Forms;

class Companion : Form {
    const string Instructions = "Check local BitLocker, update and firewall status, or request a Windows Defender Quick Scan. This companion does not provide continuous protection. Pair with your active Cyber THaD subscription below.";
    readonly TextBox output = new TextBox { Left = 20, Top = 182, Width = 410, ReadOnly = true };
    readonly TextBox pairingCode = new TextBox { Left = 20, Top = 254, Width = 410, UseSystemPasswordChar = true };
    readonly Button pair = new Button { Left = 20, Top = 286, Width = 180, Height = 36, Text = "Pair this device" };
    readonly Button check = new Button { Left = 215, Top = 286, Width = 215, Height = 36, Text = "Check connection" };
    readonly Label connection = new Label { Left = 20, Top = 334, Width = 410, Height = 48, Text = "Not checked. A connection is not proof of protection." };
    readonly NotifyIcon trayIcon = new NotifyIcon { Visible = true, Text = "Workezzy Cyber THaD Companion", Icon = System.Drawing.SystemIcons.Shield };
    readonly Timer bgTimer = new Timer { Interval = 300000 };
    FileSystemWatcher downloadsWatcher;
    int recentDownloadBurst = 0;
    DateTime burstWindowStart = DateTime.UtcNow;
    bool exitingApp = false;
    bool connectionBusy;
    const string CustomerApi = "https://workezy-backend.onrender.com/api/cybershield/customer";
    static string CredentialPath() {
        return Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Workezzy", "CyberTHaD", "device.dat");
    }
    class PairingData { public string deviceId {get;set;} public string deviceCredential {get;set;} }
    static void SaveCredential(PairingData data) {
        string path = CredentialPath();
        Directory.CreateDirectory(Path.GetDirectoryName(path));
        var json = new JavaScriptSerializer().Serialize(data);
        var bytes = ProtectedData.Protect(Encoding.UTF8.GetBytes(json), null, DataProtectionScope.CurrentUser);
        File.WriteAllBytes(path, bytes);
    }
    static PairingData ReadCredential() {
        string path = CredentialPath();
        if (!File.Exists(path)) return null;
        var raw = ProtectedData.Unprotect(File.ReadAllBytes(path), null, DataProtectionScope.CurrentUser);
        return new JavaScriptSerializer().Deserialize<PairingData>(Encoding.UTF8.GetString(raw));
    }
    static async Task<PairingData> PairCustomerDeviceAsync(string code) {
        if (code.Length != 43 || code.Any(c => !(char.IsLetterOrDigit(c) || c == '-' || c == '_'))) throw new ArgumentException("Invalid pairing code.");
        var json = new JavaScriptSerializer().Serialize(new {pairingCode=code,platform="windows",consent=true});
        using (var client = CreateHttpsClient(null))
        using (var content = new StringContent(json, Encoding.UTF8, "application/json")) {
            var resp=await client.PostAsync(CustomerApi+"/device-activation",content);
            if(!resp.IsSuccessStatusCode) throw new InvalidOperationException("Unable to pair. Verify code, platform and subscription.");
            var data=new JavaScriptSerializer().Deserialize<PairingData>(await resp.Content.ReadAsStringAsync());
            if(data==null || string.IsNullOrEmpty(data.deviceId) || string.IsNullOrEmpty(data.deviceCredential)) throw new InvalidOperationException("Invalid activation response.");
            return data;
        }
    }
    static async Task<bool> CheckCustomerDeviceAsync(PairingData data) {
        if(data==null)return false;
        Guid id;
        if(!Guid.TryParse(data.deviceId,out id))return false;
        using(var client=CreateHttpsClient(data.deviceCredential))
        using(var content=new StringContent("{}",Encoding.UTF8,"application/json")) {
            var resp=await client.PostAsync(CustomerApi+"/devices/"+id.ToString()+"/heartbeat",content);
            return resp.IsSuccessStatusCode;
        }
    }
    readonly Button read = new Button { Left = 20, Top = 120, Width = 180, Height = 40, Text = "Read settings locally" };
    readonly Button scanBtn = new Button { Left = 215, Top = 120, Width = 215, Height = 40, Text = "Run Defender Quick Scan" };

    Companion() {
        Text = "Workezzy Cyber THaD - Windows companion";
        ClientSize = new System.Drawing.Size(460, 405);
        AutoScaleMode = AutoScaleMode.Dpi;
        Controls.Add(new Label { Text = Instructions, Left = 20, Top = 22, Width = 410, Height = 90 });
        Controls.Add(output);
        Controls.Add(read);
        Controls.Add(scanBtn);
        Controls.Add(new Label {Left=20,Top=228,Width=410,Height=24,Text="One-time pairing code from your paid customer dashboard:"});
        Controls.Add(pairingCode);
        Controls.Add(pair);
        Controls.Add(check);
        Controls.Add(connection);
        pair.Click += async (s,e) => {
            if(connectionBusy)return;
            string code=pairingCode.Text.Trim();
            pairingCode.Clear();
            if(MessageBox.Show("Connect this computer to your Cyber THaD account? Device connection status will be sent; personal files will not be uploaded.", "Connect Cyber THaD",MessageBoxButtons.YesNo,MessageBoxIcon.Question)!=DialogResult.Yes)return;
            connectionBusy=true;pair.Enabled=false;check.Enabled=false;
            try {
                var data=await PairCustomerDeviceAsync(code);
                SaveCredential(data);
                connection.Text="Device connected. Pairing does not verify protection.";
            } catch {connection.Text="Pairing failed. Check the code, subscription or connection.";}
            finally {connectionBusy=false;pair.Enabled=true;check.Enabled=true;}
        };
        check.Click += async (s,e) => {
            if(connectionBusy)return;
            connectionBusy=true;pair.Enabled=false;check.Enabled=false;
            try {
                connection.Text=await CheckCustomerDeviceAsync(ReadCredential())?"Subscription and connection verified.":"Not connected or subscription inactive.";
            } catch { connection.Text="Unable to verify connection."; }
            finally {connectionBusy=false;pair.Enabled=true;check.Enabled=true;}
        };

        InitTrayAndBackground();
        read.Click += async (s, e) => {
            read.Enabled = false;
            output.Text = "Reading…";
            try { output.Text = await Task.Run(() => ReadSettings()); }
            catch { output.Text = "Unable to read device settings."; }
            finally { read.Enabled = true; }
        };

        scanBtn.Click += async (s, e) => {
            scanBtn.Enabled = false;
            output.Text = "Running Windows Defender Quick Scan…";
            try {
                var res = await Task.Run(() => RunDefenderScan(null));
                output.Text = res.Summary;
            } catch {
                output.Text = "Windows Defender scan unavailable.";
            } finally {
                scanBtn.Enabled = true;
            }
        };
    }

    void InitTrayAndBackground() {
        var trayMenu = new ContextMenuStrip();
        trayMenu.Items.Add("Open Cyber THaD", null, (s, e) => { Show(); WindowState = FormWindowState.Normal; });
        trayMenu.Items.Add("Exit Background Monitor", null, (s, e) => { exitingApp = true; trayIcon.Visible = false; Application.Exit(); });
        trayIcon.ContextMenuStrip = trayMenu;
        trayIcon.DoubleClick += (s, e) => { Show(); WindowState = FormWindowState.Normal; };

        FormClosing += (s, e) => {
            if (!exitingApp && e.CloseReason == CloseReason.UserClosing && ReadCredential() != null) {
                e.Cancel = true;
                Hide();
                trayIcon.ShowBalloonTip(3000, "Cyber THaD", "Background monitoring remains active in the system tray.", ToolTipIcon.Info);
            } else {
                trayIcon.Visible = false;
                if (downloadsWatcher != null) downloadsWatcher.Dispose();
                bgTimer.Stop();
            }
        };
        StartBackgroundMonitors();
    }

    static string DetectRemoteAccessTools() {
        string[] known = { "anydesk", "teamviewer", "rustdesk", "ultraviewer", "remoting_host" };
        try {
            var found = Process.GetProcesses()
                .Select(p => { try { return p.ProcessName.ToLowerInvariant(); } catch { return ""; } })
                .Where(n => known.Any(k => n.Contains(k)))
                .Distinct()
                .ToArray();
            return found.Length > 0 ? string.Join(",", found) : "";
        } catch { return ""; }
    }

    static async Task PostDeviceEventAsync(PairingData data, string eventType, string severity, string detectionSource, string title, string detail, string processName) {
        if (data == null) return;
        Guid id;
        if (!Guid.TryParse(data.deviceId, out id)) return;
        try {
            var json = new JavaScriptSerializer().Serialize(new {
                eventType = eventType,
                severity = severity,
                detectionSource = detectionSource,
                title = title,
                detail = detail,
                processName = processName
            });
            using (var client = CreateHttpsClient(data.deviceCredential))
            using (var content = new StringContent(json, Encoding.UTF8, "application/json")) {
                await client.PostAsync(CustomerApi + "/devices/" + id.ToString() + "/events", content);
            }
        } catch { }
    }

    void StartBackgroundMonitors() {
        try {
            string dl = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile), "Downloads");
            if (Directory.Exists(dl)) {
                downloadsWatcher = new FileSystemWatcher(dl) { IncludeSubdirectories = false, EnableRaisingEvents = true };
                downloadsWatcher.Created += async (s, e) => {
                    string ext = Path.GetExtension(e.Name ?? "").ToLowerInvariant();
                    if (new[] { ".exe", ".bat", ".ps1", ".vbs", ".scr", ".msi" }.Contains(ext)) {
                        await PostDeviceEventAsync(ReadCredential(), "malware_defender_assisted", "medium", "CYBER_THAD_HEURISTIC", "Executable downloaded: " + e.Name, "Verify publisher before running.", e.Name);
                    }
                    if ((DateTime.UtcNow - burstWindowStart).TotalSeconds > 5) {
                        burstWindowStart = DateTime.UtcNow;
                        recentDownloadBurst = 1;
                    } else {
                        recentDownloadBurst++;
                        if (recentDownloadBurst == 15) {
                            await PostDeviceEventAsync(ReadCredential(), "ransomware_behavior", "high", "CYBER_THAD_HEURISTIC", "Rapid file creation burst in Downloads", "15+ files created within 5 seconds.", "");
                        }
                    }
                };
            }
        } catch { }

        bgTimer.Tick += async (s, e) => {
            var cred = ReadCredential();
            if (cred == null) return;
            try { await CheckCustomerDeviceAsync(cred); } catch { }
            string remote = DetectRemoteAccessTools();
            if (!string.IsNullOrEmpty(remote)) {
                await PostDeviceEventAsync(cred, "remote_access_detected", "medium", "OS_TELEMETRY", "Remote access tool active: " + remote, "Do not approve UPI or banking actions while screen sharing.", remote);
            }
        };
        bgTimer.Start();
    }

    // --- 1. Device Security Posture (BitLocker, Windows Updates, Windows Defender Firewall) ---

    static bool? ReadDrive() {
        try {
            using (var search = new ManagementObjectSearcher(@"root\CIMV2\Security\MicrosoftVolumeEncryption", "SELECT DriveLetter, ProtectionStatus FROM Win32_EncryptableVolume")) {
                search.Options.Timeout = TimeSpan.FromSeconds(5);
                using (var found = search.Get()) {
                    foreach (ManagementObject volume in found) {
                        if (string.Equals(Convert.ToString(volume["DriveLetter"]), Path.GetPathRoot(Environment.SystemDirectory).TrimEnd('\\'), StringComparison.OrdinalIgnoreCase)) {
                            if (volume["ProtectionStatus"] == null) return null;
                            int status = Convert.ToInt32(volume["ProtectionStatus"]);
                            if (status == 1) return true;
                            if (status == 0) {
                                using (var result = volume.InvokeMethod("GetConversionStatus", null, null)) {
                                    if (result["ReturnValue"] != null && Convert.ToUInt32(result["ReturnValue"]) == 0 &&
                                        result["ConversionStatus"] != null && Convert.ToUInt32(result["ConversionStatus"]) == 0)
                                        return false;
                                }
                            }
                        }
                    }
                }
            }
        } catch (Exception) { /* Unavailable provider or permission. */ }
        return null;
    }

    static bool? ReadUpdates() {
        try {
            dynamic autoUpdate = Activator.CreateInstance(Type.GetTypeFromProgID("Microsoft.Update.AutoUpdate"));
            int level = (int)autoUpdate.Settings.NotificationLevel;
            if (level == 4) return true;
            if (level == 1) return false;
        } catch (Exception) { /* Managed or unsupported. */ }
        return null;
    }

    static bool? ReadFirewall() {
        try {
            Type fwType = Type.GetTypeFromProgID("HNetCfg.FwPolicy2");
            if (fwType == null) return null;
            dynamic fw = Activator.CreateInstance(fwType);
            // Profiles: 1 = Domain, 2 = Private, 4 = Public
            bool domainOn = (bool)fw.FirewallEnabled(1);
            bool privateOn = (bool)fw.FirewallEnabled(2);
            bool publicOn = (bool)fw.FirewallEnabled(4);
            return domainOn && privateOn && publicOn;
        } catch (Exception) { /* Managed or unavailable. */ }
        return null;
    }

    static string Encode(bool? drive, bool? updates, bool? firewall) {
        var parts = new List<string>();
        if (drive.HasValue) parts.Add("encrypted=" + (drive.Value ? "1" : "0"));
        if (updates.HasValue) parts.Add("updates=" + (updates.Value ? "1" : "0"));
        if (firewall.HasValue) parts.Add("firewall=" + (firewall.Value ? "1" : "0"));
        return parts.Count == 0 ? "Settings unavailable. No assessment performed." : string.Join(",", parts);
    }

    static string ReadSettings() { return Encode(ReadDrive(), ReadUpdates(), ReadFirewall()); }

    // --- 2. Windows Defender MpCmdRun.exe Scan Invocation ---

    public sealed class DefenderScanResult {
        public bool Executed { get; set; }
        public int ExitCode { get; set; }
        public bool Clean { get; set; }
        public string Summary { get; set; }
    }

    static string FindMpCmdRun() {
        string primary = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "Windows Defender", "MpCmdRun.exe");
        if (File.Exists(primary)) return primary;
        string platformRoot = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.CommonApplicationData), "Microsoft", "Windows Defender", "Platform");
        if (Directory.Exists(platformRoot)) {
            var latest = Directory.GetDirectories(platformRoot).OrderByDescending(d => d, StringComparer.OrdinalIgnoreCase).FirstOrDefault();
            if (latest != null) {
                string candidate = Path.Combine(latest, "MpCmdRun.exe");
                if (File.Exists(candidate)) return candidate;
            }
        }
        return null;
    }

    public static DefenderScanResult RunDefenderScan(string targetPath, int timeoutMs = 120000) {
        string exe = FindMpCmdRun();
        if (string.IsNullOrEmpty(exe)) {
            return new DefenderScanResult { Executed = false, ExitCode = -1, Clean = false, Summary = "MpCmdRun.exe not found." };
        }
        string args = string.IsNullOrWhiteSpace(targetPath)
            ? "-Scan -ScanType 1"
            : string.Format("-Scan -ScanType 3 -File \"{0}\"", targetPath.Replace("\"", ""));

        var psi = new ProcessStartInfo {
            FileName = exe,
            Arguments = args,
            UseShellExecute = false,
            CreateNoWindow = true,
            RedirectStandardOutput = true,
            RedirectStandardError = true
        };
        using (var proc = Process.Start(psi)) {
            string stdout = proc.StandardOutput.ReadToEnd();
            string stderr = proc.StandardError.ReadToEnd();
            if (!proc.WaitForExit(timeoutMs)) {
                try { proc.Kill(); } catch { }
                return new DefenderScanResult { Executed = false, ExitCode = -2, Clean = false, Summary = "Defender scan timed out." };
            }
            bool clean = proc.ExitCode == 0;
            string detail = clean ? "Defender scan clean (exit 0)." : string.Format("Defender scan exited with code {0}.", proc.ExitCode);
            if (!string.IsNullOrWhiteSpace(stderr) && !clean) detail += " " + stderr.Trim();
            else if (!string.IsNullOrWhiteSpace(stdout) && !clean) detail += " " + stdout.Trim();
            return new DefenderScanResult { Executed = true, ExitCode = proc.ExitCode, Clean = clean, Summary = detail };
        }
    }

    // --- 3. Ed25519 + SHA-256 Rule Bundle Verification (RFC 8032) ---

    public static string CanonicalBundlePayload(int version, string expiresAt, IEnumerable<string> domains, IEnumerable<string> ips) {
        var normDomains = (domains ?? Enumerable.Empty<string>())
            .Where(s => !string.IsNullOrWhiteSpace(s))
            .Select(s => s.Trim().ToLowerInvariant())
            .Distinct(StringComparer.Ordinal)
            .OrderBy(s => s, StringComparer.Ordinal);
        var normIps = (ips ?? Enumerable.Empty<string>())
            .Where(s => !string.IsNullOrWhiteSpace(s))
            .Select(s => s.Trim())
            .Distinct(StringComparer.Ordinal)
            .OrderBy(s => s, StringComparer.Ordinal);
        return string.Format("{0}|{1}|{2}|{3}", version, (expiresAt ?? "").Trim(), string.Join(",", normDomains), string.Join(",", normIps));
    }

    public static string ComputeSha256Hex(string payload) {
        using (var sha = SHA256.Create()) {
            byte[] hash = sha.ComputeHash(Encoding.UTF8.GetBytes(payload));
            var sb = new StringBuilder(hash.Length * 2);
            foreach (byte b in hash) sb.Append(b.ToString("x2"));
            return sb.ToString();
        }
    }

    public static bool VerifyRuleBundle(
        int version,
        string expiresAt,
        IEnumerable<string> domains,
        IEnumerable<string> ips,
        string expectedSha256,
        string signatureBase64,
        string publicKeyBase64,
        int currentVersion
    ) {
        if (version <= currentVersion || version < 1) return false;
        DateTimeOffset expiry;
        if (!DateTimeOffset.TryParse(expiresAt, out expiry) || expiry <= DateTimeOffset.UtcNow) return false;

        string payload = CanonicalBundlePayload(version, expiresAt, domains, ips);
        if (!string.IsNullOrWhiteSpace(expectedSha256)) {
            string computed = ComputeSha256Hex(payload);
            if (!string.Equals(expectedSha256.Trim(), computed, StringComparison.OrdinalIgnoreCase)) return false;
        }

        if (string.IsNullOrWhiteSpace(signatureBase64) || string.IsNullOrWhiteSpace(publicKeyBase64)) return false;
        try {
            byte[] sig = Convert.FromBase64String(signatureBase64.Trim());
            byte[] pub = Convert.FromBase64String(publicKeyBase64.Trim());
            return Ed25519Verify(Encoding.UTF8.GetBytes(payload), sig, pub);
        } catch {
            return false;
        }
    }

    static readonly BigInteger P = (BigInteger.One << 255) - 19;
    static readonly BigInteger L = (BigInteger.One << 252) + BigInteger.Parse("27742317777372353535851937790883648493");
    static readonly BigInteger D = Mod(-121665 * ModInv(121666, P), P);
    static readonly BigInteger SqrtM1 = BigInteger.ModPow(2, (P - 1) / 4, P);
    static readonly BigInteger Bx = BigInteger.Parse("15112221349535400772501151409588531511454012693041857206046113283949847762202");
    static readonly BigInteger By = BigInteger.Parse("46316835694926478169428394003475163141307993866256225615783033603165251855960");

    struct ExtPoint {
        public BigInteger X, Y, Z, T;
        public ExtPoint(BigInteger x, BigInteger y, BigInteger z, BigInteger t) { X = x; Y = y; Z = z; T = t; }
    }

    static BigInteger Mod(BigInteger a, BigInteger m) {
        BigInteger r = a % m;
        return r.Sign < 0 ? r + m : r;
    }

    static BigInteger ModInv(BigInteger a, BigInteger m) { return BigInteger.ModPow(Mod(a, m), m - 2, m); }

    static BigInteger FromLittleEndian(byte[] bytes, int offset, int count) {
        byte[] buf = new byte[count + 1];
        Buffer.BlockCopy(bytes, offset, buf, 0, count);
        return new BigInteger(buf);
    }

    static bool TryDecompress(byte[] enc, out ExtPoint pt) {
        pt = default(ExtPoint);
        if (enc == null || enc.Length != 32) return false;
        byte[] copy = (byte[])enc.Clone();
        int xSign = (copy[31] >> 7) & 1;
        copy[31] &= 0x7F;
        BigInteger y = FromLittleEndian(copy, 0, 32);
        if (y >= P) return false;

        BigInteger y2 = Mod(y * y, P);
        BigInteger u = Mod(y2 - 1, P);
        BigInteger v = Mod(D * y2 + 1, P);
        BigInteger x2 = Mod(u * ModInv(v, P), P);
        BigInteger x = BigInteger.ModPow(x2, (P + 3) / 8, P);
        if (Mod(x * x - x2, P) != 0) x = Mod(x * SqrtM1, P);
        if (Mod(x * x - x2, P) != 0) return false;
        if (x.IsZero && xSign == 1) return false;
        if (((x.IsEven ? 0 : 1) != xSign)) x = P - x;

        pt = new ExtPoint(x, y, BigInteger.One, Mod(x * y, P));
        return true;
    }

    static ExtPoint PointAdd(ExtPoint p, ExtPoint q) {
        BigInteger a = Mod((p.Y - p.X) * (q.Y - q.X), P);
        BigInteger b = Mod((p.Y + p.X) * (q.Y + q.X), P);
        BigInteger c = Mod(2 * p.T * q.T * D, P);
        BigInteger d = Mod(2 * p.Z * q.Z, P);
        BigInteger e = b - a;
        BigInteger f = d - c;
        BigInteger g = d + c;
        BigInteger h = b + a;
        return new ExtPoint(Mod(e * f, P), Mod(g * h, P), Mod(f * g, P), Mod(e * h, P));
    }

    static ExtPoint ScalarMul(ExtPoint p, BigInteger k) {
        var acc = new ExtPoint(BigInteger.Zero, BigInteger.One, BigInteger.One, BigInteger.Zero);
        var cur = p;
        while (k > BigInteger.Zero) {
            if (!k.IsEven) acc = PointAdd(acc, cur);
            cur = PointAdd(cur, cur);
            k >>= 1;
        }
        return acc;
    }

    static bool PointsEqual(ExtPoint p, ExtPoint q) {
        return Mod(p.X * q.Z - q.X * p.Z, P).IsZero && Mod(p.Y * q.Z - q.Y * p.Z, P).IsZero;
    }

    public static bool Ed25519Verify(byte[] message, byte[] signature, byte[] publicKey) {
        if (message == null || signature == null || signature.Length != 64) return false;
        // Support either raw 32-byte Ed25519 public key or 44-byte X.509 SPKI DER
        byte[] rawKey = publicKey;
        if (rawKey != null && rawKey.Length == 44) {
            byte[] trimmed = new byte[32];
            Buffer.BlockCopy(rawKey, 12, trimmed, 0, 32);
            rawKey = trimmed;
        }
        ExtPoint aPt, rPt;
        if (!TryDecompress(rawKey, out aPt)) return false;

        byte[] rBytes = new byte[32];
        Buffer.BlockCopy(signature, 0, rBytes, 0, 32);
        if (!TryDecompress(rBytes, out rPt)) return false;

        BigInteger s = FromLittleEndian(signature, 32, 32);
        if (s >= L) return false;

        byte[] kHash;
        using (var sha512 = SHA512.Create()) {
            byte[] input = new byte[32 + 32 + message.Length];
            Buffer.BlockCopy(rBytes, 0, input, 0, 32);
            Buffer.BlockCopy(rawKey, 0, input, 32, 32);
            Buffer.BlockCopy(message, 0, input, 64, message.Length);
            kHash = sha512.ComputeHash(input);
        }
        BigInteger k = Mod(FromLittleEndian(kHash, 0, 64), L);

        var bPt = new ExtPoint(Bx, By, BigInteger.One, Mod(Bx * By, P));
        ExtPoint lhs = ScalarMul(bPt, s);
        ExtPoint rhs = PointAdd(rPt, ScalarMul(aPt, k));
        return PointsEqual(lhs, rhs);
    }

    // --- 4. HTTPS Enrolment & Heartbeat ---

    static string EnsureHttps(string baseUrl) {
        Uri uri;
        if (!Uri.TryCreate((baseUrl ?? "").Trim().TrimEnd('/'), UriKind.Absolute, out uri) || uri.Scheme != Uri.UriSchemeHttps) {
            throw new ArgumentException("Only HTTPS API endpoints are permitted.");
        }
        return uri.ToString().TrimEnd('/');
    }

    static HttpClient CreateHttpsClient(string token) {
        ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12;
        var client = new HttpClient(new HttpClientHandler { AllowAutoRedirect = false }) { Timeout = TimeSpan.FromSeconds(15) };
        client.DefaultRequestHeaders.Accept.Add(new MediaTypeWithQualityHeaderValue("application/json"));
        if (!string.IsNullOrWhiteSpace(token)) {
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token.Trim());
        }
        return client;
    }

    public static async Task<string> EnrollDeviceAsync(string baseUrl, string token, string label) {
        string url = EnsureHttps(baseUrl) + "/api/cybershield/devices";
        var serializer = new JavaScriptSerializer();
        string body = serializer.Serialize(new {
            consent = true,
            label = string.IsNullOrWhiteSpace(label) ? Environment.MachineName : label.Trim(),
            kind = "computer",
            platform = "windows"
        });
        using (var client = CreateHttpsClient(token))
        using (var content = new StringContent(body, Encoding.UTF8, "application/json")) {
            var resp = await client.PostAsync(url, content);
            resp.EnsureSuccessStatusCode();
            return await resp.Content.ReadAsStringAsync();
        }
    }

    public static async Task<string> SendHeartbeatAsync(string baseUrl, string token, string deviceId, int ruleVersion) {
        string url = EnsureHttps(baseUrl) + "/api/cybershield/devices/" + Uri.EscapeDataString(deviceId) + "/heartbeat";
        var serializer = new JavaScriptSerializer();
        string body = serializer.Serialize(new {
            posture = new {
                encrypted = ReadDrive(),
                updates = ReadUpdates(),
                firewall = ReadFirewall()
            },
            ruleVersion = ruleVersion,
            timestamp = DateTimeOffset.UtcNow.ToString("o")
        });
        using (var client = CreateHttpsClient(token))
        using (var content = new StringContent(body, Encoding.UTF8, "application/json")) {
            var resp = await client.PostAsync(url, content);
            resp.EnsureSuccessStatusCode();
            return await resp.Content.ReadAsStringAsync();
        }
    }

    [STAThread]
    static int Main(string[] args) {
        if (args.Length == 1 && args[0] == "--self-test") {
            bool postureOk = Encode(null, false, true) == "updates=0,firewall=1"
                && Encode(true, null, null) == "encrypted=1"
                && Encode(null, null, null).StartsWith("Settings unavailable");
            string payload = CanonicalBundlePayload(2, "2099-01-01T00:00:00Z", new[] { "B.example", "a.example" }, new[] { "203.0.113.1" });
            bool canonicalOk = payload == "2|2099-01-01T00:00:00Z|a.example,b.example|203.0.113.1";
            bool endpointOk = CustomerApi.StartsWith("https://") && CustomerApi.EndsWith("/cybershield/customer");
            return (postureOk && canonicalOk && endpointOk) ? 0 : 1;
        }
        Application.EnableVisualStyles();
        Application.Run(new Companion());
        return 0;
    }
}
