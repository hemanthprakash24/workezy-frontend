using System;
using System.Windows.Forms;

namespace WorkezzyLauncher
{
    static class Program
    {
        [STAThread]
        static void Main()
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Application.Run(new AppForm(
                "Workezzy HireSmart",
                "Launch HireSmart Recruiter Workspace or Candidate Portal in a desktop window.",
                "https://www.workezzy.co.in/hiresmart/login",
                "Recruiter Workspace",
                "https://www.workezzy.co.in/candidate/login",
                "Candidate Portal"
            ));
        }
    }
}
