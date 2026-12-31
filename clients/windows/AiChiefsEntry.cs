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
                "Workezzy AI Boardroom",
                "Launch AI CEO or AI Chief Sales Officer in a dedicated desktop window.",
                "https://www.workezzy.co.in/ai-chiefs/login?workspace=ai-ceo",
                "Open AI CEO",
                "https://www.workezzy.co.in/ai-chiefs/login?workspace=ai-cso",
                "Open AI CSO"
            ));
        }
    }
}
