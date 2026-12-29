using System;
using System.Management;
using System.Collections.Generic;
using System.Windows.Forms;
using System.Threading.Tasks;

class Companion : Form {
    const string Instructions = "Read system drive BitLocker status and Windows Automatic Updates. No files are opened. No changes are made. Unknown values are omitted. Paste the resulting code in CyberShield > Devices for a paid check.";
    readonly TextBox output = new TextBox { Left=20, Top=182, Width=410, ReadOnly=true };
    readonly Button read = new Button { Left=20, Top=120, Width=180, Height=40, Text="Read settings locally" };
    Companion() {
        Text="Workezzy CyberShield · Windows";
        ClientSize=new System.Drawing.Size(460,250);
        AutoScaleMode=AutoScaleMode.Dpi;
        Controls.Add(new Label{Text=Instructions, Left=20, Top=22, Width=410, Height=90});
        Controls.Add(output);
        Controls.Add(read);
        read.Click += async (s,e) => {
            read.Enabled=false;
            output.Text="Reading…";
            try { output.Text=await Task.Run(()=>ReadSettings()); }
            catch { output.Text="Unable to read device settings."; }
            finally { read.Enabled=true; }
        };
    }
    static bool? ReadDrive() {
        try {
            using(var search=new ManagementObjectSearcher(@"root\CIMV2\Security\MicrosoftVolumeEncryption", "SELECT DriveLetter, ProtectionStatus FROM Win32_EncryptableVolume")) {
                search.Options.Timeout=TimeSpan.FromSeconds(5);
                using(var found=search.Get()) {
                    foreach(ManagementObject volume in found) {
                        if(string.Equals(Convert.ToString(volume["DriveLetter"]), System.IO.Path.GetPathRoot(Environment.SystemDirectory).TrimEnd('\\'),StringComparison.OrdinalIgnoreCase)) {
                            if (volume["ProtectionStatus"] == null) return null;
                            int status=Convert.ToInt32(volume["ProtectionStatus"]);
                            if(status==1) return true;
                            // Suspended protection can coexist with an encrypted drive.
                            if(status==0) {
                                using(var result=volume.InvokeMethod("GetConversionStatus", null, null)) {
                                    if(result["ReturnValue"]!=null && Convert.ToUInt32(result["ReturnValue"])==0 &&
                                       result["ConversionStatus"]!=null && Convert.ToUInt32(result["ConversionStatus"])==0)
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
            dynamic autoUpdate=Activator.CreateInstance(Type.GetTypeFromProgID("Microsoft.Update.AutoUpdate"));
            int level=(int)autoUpdate.Settings.NotificationLevel;
            if(level==4)return true;
            if(level==1)return false;
        } catch (Exception) { /* Managed or unsupported. */ }
        return null;
    }
    static string Encode(bool? drive,bool? updates) {
        var parts=new List<string>();
        if (drive.HasValue)parts.Add("encrypted="+(drive.Value?"1":"0"));
        if (updates.HasValue)parts.Add("updates="+(updates.Value?"1":"0"));
        return parts.Count==0?"Settings unavailable. No assessment performed.":string.Join(",",parts);
    }
    static string ReadSettings() { return Encode(ReadDrive(),ReadUpdates()); }
    [STAThread]
    static int Main(string[] args) {
        if(args.Length==1 && args[0]=="--self-test")
            return Encode(null,false)=="updates=0" && Encode(true,null)=="encrypted=1" && Encode(null,null).StartsWith("Settings unavailable") ? 0:1;
        Application.EnableVisualStyles();
        Application.Run(new Companion());
        return 0;
    }
}
