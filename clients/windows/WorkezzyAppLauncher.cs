using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Windows.Forms;

namespace WorkezzyLauncher
{
    public class AppForm : Form
    {
        public AppForm(string title, string subtitle, string primaryUrl, string primaryLabel, string secondaryUrl, string secondaryLabel)
        {
            Text = title;
            Size = new Size(460, 270);
            StartPosition = FormStartPosition.CenterScreen;
            FormBorderStyle = FormBorderStyle.FixedSingle;
            MaximizeBox = false;
            BackColor = Color.FromArgb(16, 22, 47);
            ForeColor = Color.White;

            var lblTitle = new Label
            {
                Text = title,
                Font = new Font("Segoe UI", 15, FontStyle.Bold),
                ForeColor = Color.White,
                Location = new Point(24, 24),
                AutoSize = true
            };

            var lblSub = new Label
            {
                Text = subtitle,
                Font = new Font("Segoe UI", 9.5f, FontStyle.Regular),
                ForeColor = Color.FromArgb(203, 213, 225),
                Location = new Point(24, 60),
                Size = new Size(400, 48)
            };

            var btnPrimary = new Button
            {
                Text = primaryLabel,
                Font = new Font("Segoe UI", 10, FontStyle.Bold),
                BackColor = Color.FromArgb(98, 70, 234),
                ForeColor = Color.White,
                FlatStyle = FlatStyle.Flat,
                Location = new Point(24, 126),
                Size = new Size(190, 44),
                Cursor = Cursors.Hand
            };
            btnPrimary.FlatAppearance.BorderSize = 0;
            btnPrimary.Click += (s, e) => LaunchApp(primaryUrl);

            var btnSecondary = new Button
            {
                Text = secondaryLabel,
                Font = new Font("Segoe UI", 10, FontStyle.Bold),
                BackColor = Color.FromArgb(30, 41, 59),
                ForeColor = Color.White,
                FlatStyle = FlatStyle.Flat,
                Location = new Point(226, 126),
                Size = new Size(196, 44),
                Cursor = Cursors.Hand
            };
            btnSecondary.FlatAppearance.BorderColor = Color.FromArgb(71, 85, 105);
            btnSecondary.Click += (s, e) => LaunchApp(secondaryUrl);

            var lblFooter = new Label
            {
                Text = "Workezzy Desktop Launcher  |  workezzy.co.in",
                Font = new Font("Segoe UI", 8.5f),
                ForeColor = Color.FromArgb(148, 163, 184),
                Location = new Point(24, 192),
                AutoSize = true
            };

            Controls.Add(lblTitle);
            Controls.Add(lblSub);
            Controls.Add(btnPrimary);
            Controls.Add(btnSecondary);
            Controls.Add(lblFooter);
        }

        private static void LaunchApp(string url)
        {
            string[] candidates = {
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), @"Microsoft\Edge\Application\msedge.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), @"Microsoft\Edge\Application\msedge.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), @"Google\Chrome\Application\chrome.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), @"Google\Chrome\Application\chrome.exe")
            };
            foreach (var exe in candidates)
            {
                if (File.Exists(exe))
                {
                    Process.Start(new ProcessStartInfo(exe, "--app=" + url) { UseShellExecute = true });
                    return;
                }
            }
            Process.Start(new ProcessStartInfo(url) { UseShellExecute = true });
        }
    }
}
