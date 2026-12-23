// 只有測試版（build.ps1 -Test）才會編進去；給學生的版本沒有這個檔的功能。
#if TESTHOOK
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Imaging;
using System.IO;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

namespace KQ
{
    partial class MainForm
    {
        [DllImport("user32.dll")] static extern bool PrintWindow(IntPtr h, IntPtr dc, int flags);
        delegate bool EnumProc(IntPtr h, IntPtr l);
        [DllImport("user32.dll")] static extern bool EnumWindows(EnumProc f, IntPtr l);
        [DllImport("user32.dll")] static extern bool EnumChildWindows(IntPtr p, EnumProc f, IntPtr l);
        [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetClassName(IntPtr h, StringBuilder s, int n);
        [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
        [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
        [DllImport("user32.dll")] static extern IntPtr SendMessage(IntPtr h, int msg, IntPtr w, IntPtr l);
        [DllImport("user32.dll")] static extern bool PostMessage(IntPtr h, int msg, IntPtr w, IntPtr l);
        [DllImport("user32.dll")] static extern int GetDlgCtrlID(IntPtr h);
        [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr h);

        string testDir, menuPick;
        Timer testTimer;
        bool testBusy;

        partial void InitTest(string[] args)
        {
            for (int i = 0; i + 1 < args.Length; i++) if (args[i] == "--test") testDir = args[i + 1];
            if (testDir == null) return;
            Directory.CreateDirectory(testDir);
            // 放在螢幕外面，不打擾正在用電腦的人
            WindowState = FormWindowState.Normal;
            Bounds = new Rectangle(-4000, 0, 1366, 728);
            ShowInTaskbar = false;
            testTimer = new Timer();
            testTimer.Interval = 150;
            testTimer.Tick += delegate { TestTick(); };
            testTimer.Start();
            // 存檔視窗一出現就搬到螢幕外面
            var mover = new Timer();
            mover.Interval = 15;
            mover.Tick += delegate
            {
                foreach (IntPtr h in Native.Dialogs(Handle))
                {
                    Native.RECT r;
                    Native.GetWindowRect(h, out r);
                    if (r.L > -2000) Native.SetWindowPos(h, IntPtr.Zero, -3800, 60, 0, 0, 0x0001 | 0x0004 | 0x0010);
                }
            };
            mover.Start();
        }

        protected override bool ShowWithoutActivation { get { return testDir != null; } }

        partial void TestArgs(ref string args)
        {
                        if (testDir != null) scale = 1f;
            if (testDir != null) args += " --force-device-scale-factor=1 --disable-features=CalculateNativeWinOcclusion --disable-backgrounding-occluded-windows";
        }
        partial void TestDownloadFolder(ref string dir) { if (testDir != null) dir = testDir; }
        partial void TestRedirect(ref string path)
        {
            // 測試時不可以存進使用者的「下載」
            if (testDir != null && !path.StartsWith(testDir, StringComparison.OrdinalIgnoreCase)) { Log("redirect from " + path); path = Path.Combine(testDir, Path.GetFileName(path)); }
        }
        partial void TestFail(string text) { Log("FAIL " + text); }
        partial void Log(string text)
        {
            if (testDir == null) return;
            if (text.Length > 400) text = text.Substring(0, 400);
            try { File.AppendAllText(Path.Combine(testDir, "log.txt"), DateTime.Now.ToString("HH:mm:ss.fff ") + text + "\r\n", Encoding.UTF8); }
            catch (Exception) { }
        }
        partial void TestContextMenu(CoreWebView2ContextMenuRequestedEventArgs e, ref bool taken)
        {
            if (testDir == null) return;
            // 測試時不把原生選單彈到螢幕上；要選哪一項由指令決定
            e.Handled = true;
            taken = true;
            if (menuPick == null) return;
            foreach (var it in e.MenuItems)
                if (it.Name == menuPick) { e.SelectedCommandId = it.CommandId; Log("menu pick " + it.Name + " " + it.Label); }
            menuPick = null;
        }

        async void TestTick()
        {
            if (testBusy || testDir == null) return;
            string file = Path.Combine(testDir, "cmd.txt");
            if (!File.Exists(file)) return;
            testBusy = true;
            string[] lines = new string[0];
            try { lines = File.ReadAllLines(file, Encoding.UTF8); File.Delete(file); }
            catch (Exception) { testBusy = false; return; }
            foreach (string line in lines)
            {
                if (line.Trim().Length == 0) continue;
                try { await Run(line); }
                catch (Exception x) { Log("testerr " + line + " : " + x.Message); }
            }
            Log("END");
            testBusy = false;
        }

        WebView2 ViewOf(string n)
        {
            if (n == "panel") return panel;
            if (n == "chrome") return chrome;
            if (n == "notice") return notice;
            return active.View;
        }

        async Task Mouse(CoreWebView2 c, string type, int x, int y, string button)
        {
            await c.CallDevToolsProtocolMethodAsync("Input.dispatchMouseEvent",
                "{\"type\":\"" + type + "\",\"x\":" + x + ",\"y\":" + y + ",\"button\":\"" + button + "\",\"clickCount\":1}");
        }

        async Task Run(string line)
        {
            string[] a = line.Split(new char[] { ' ' }, 2);
            string cmd = a[0], rest = a.Length > 1 ? a[1] : "";
            if (cmd == "wait") await Task.Delay(int.Parse(rest));
            else if (cmd == "shot") Shot(rest);
            else if (cmd == "click" || cmd == "rclick")
            {
                string[] p = rest.Split(' ');
                CoreWebView2 c = ViewOf(p[0]).CoreWebView2;
                int x = int.Parse(p[1]), y = int.Parse(p[2]);
                string b = cmd == "click" ? "left" : "right";
                await Mouse(c, "mouseMoved", x, y, "none");
                await Mouse(c, "mousePressed", x, y, b);
                await Mouse(c, "mouseReleased", x, y, b);
            }
            else if (cmd == "type")
            {
                string[] p = rest.Split(new char[] { ' ' }, 2);
                await ViewOf(p[0]).CoreWebView2.CallDevToolsProtocolMethodAsync("Input.insertText", "{\"text\":" + json.Serialize(p[1]) + "}");
            }
            else if (cmd == "enter")
            {
                CoreWebView2 c = ViewOf(rest).CoreWebView2;
                await c.CallDevToolsProtocolMethodAsync("Input.dispatchKeyEvent", "{\"type\":\"keyDown\",\"key\":\"Enter\",\"code\":\"Enter\",\"windowsVirtualKeyCode\":13,\"text\":\"\\r\"}");
                await c.CallDevToolsProtocolMethodAsync("Input.dispatchKeyEvent", "{\"type\":\"keyUp\",\"key\":\"Enter\",\"code\":\"Enter\",\"windowsVirtualKeyCode\":13}");
            }
            else if (cmd == "js")
            {
                string[] p = rest.Split(new char[] { ' ' }, 2);
                Log("js " + await ViewOf(p[0]).CoreWebView2.ExecuteScriptAsync(p[1]));
            }
            else if (cmd == "jsfile")   // 長的結果寫成檔案
            {
                string[] p = rest.Split(new char[] { ' ' }, 3);
                File.WriteAllText(Path.Combine(testDir, p[1]), await ViewOf(p[0]).CoreWebView2.ExecuteScriptAsync(p[2]), Encoding.UTF8);
            }
            else if (cmd == "ui") OnUi(rest);
            else if (cmd == "nav") active.Core.Navigate(rest);
            else if (cmd == "menu") menuPick = rest;
            else if (cmd == "state")
            {
                var s = new StringBuilder("state step=" + Step() + " mode=" + mode + " word=" + word.Word + " notice=" + notice.Visible + " zoom=" + active.View.ZoomFactor + " tabs=");
                foreach (Tab t in tabs) s.Append("[" + t.Id + (t == active ? "*" : "") + " " + t.Url + "]");
                Log(s.ToString());
                Log("data " + dataDir);
            }
            else if (cmd == "windows") ListWindows();
            else if (cmd == "dlg") await Dialog(rest);
            else if (cmd == "real") await RealKeys(rest);
            else if (cmd == "close") Close();
        }

        List<IntPtr> MyWindows()
        {
            uint me = (uint)Process.GetCurrentProcess().Id;
            var list = new List<IntPtr>();
            EnumWindows(delegate(IntPtr h, IntPtr l)
            {
                uint pid;
                Native.GetWindowThreadProcessId(h, out pid);
                if (pid == me && IsWindowVisible(h)) list.Add(h);
                return true;
            }, IntPtr.Zero);
            foreach (IntPtr h in Native.Dialogs(Handle)) if (!list.Contains(h)) list.Add(h);
            return list;
        }
        static string Cls(IntPtr h) { var s = new StringBuilder(128); GetClassName(h, s, 128); return s.ToString(); }
        static string Txt(IntPtr h) { var s = new StringBuilder(256); GetWindowText(h, s, 256); return s.ToString(); }
        void ListWindows()
        {
            foreach (IntPtr h in MyWindows())
            {
                Native.RECT r;
                Native.GetWindowRect(h, out r);
                Log("window " + Cls(h) + " '" + Txt(h) + "' " + r.L + "," + r.T + " " + (r.R - r.L) + "x" + (r.B - r.T));
                if (Cls(h) == "#32770")
                    EnumChildWindows(h, delegate(IntPtr c, IntPtr l)
                    {
                        if (Cls(c) == "Button" && IsWindowVisible(c)) Log("button " + GetDlgCtrlID(c) + " '" + Txt(c) + "'");
                        return true;
                    }, IntPtr.Zero);
            }
        }

        void Grab(IntPtr h, string path)
        {
            Native.RECT r;
            Native.GetWindowRect(h, out r);
            using (Bitmap b = new Bitmap(r.R - r.L, r.B - r.T))
            {
                using (Graphics g = Graphics.FromImage(b))
                {
                    IntPtr dc = g.GetHdc();
                    PrintWindow(h, dc, 2);
                    g.ReleaseHdc(dc);
                }
                b.Save(path, ImageFormat.Png);
            }
        }
        void Shot(string name)
        {
            Grab(Handle, Path.Combine(testDir, name + ".png"));
            foreach (IntPtr h in MyWindows())
                if (h != Handle && Cls(h) == "#32770") Grab(h, Path.Combine(testDir, name + "_dlg.png"));
        }

        // 按存檔視窗的按鈕：ok＝存檔（id 1）、cancel＝取消（id 2）
        async Task Dialog(string which)
        {
            foreach (IntPtr h in MyWindows())
            {
                if (Cls(h) != "#32770") continue;
                int want = which == "ok" ? 1 : 2;
                IntPtr button = IntPtr.Zero;
                EnumChildWindows(h, delegate(IntPtr c, IntPtr l)
                {
                    if (Cls(c) == "Button" && GetDlgCtrlID(c) == want) button = c;
                    return true;
                }, IntPtr.Zero);
                if (button != IntPtr.Zero) { PostMessage(button, 0x00F5, IntPtr.Zero, IntPtr.Zero); Log("dlg clicked '" + Txt(button) + "' in '" + Txt(h) + "'"); }
                await Task.Delay(300);
                return;
            }
            Log("dlg none");
        }

        // 真的按鍵（測快捷鍵）：短暫移回螢幕，確定自己在最前面才送
        async Task RealKeys(string keys)
        {
            Location = new Point(0, 0);
            Activate();
            SetForegroundWindow(Handle);
            await Task.Delay(250);
            string[] p = keys.Split(' ');
            foreach (string one in p)
            {
                if (one == "focus") { active.View.Focus(); await Task.Delay(200); continue; }
                if (one == "addr") { FocusAddress(); await Task.Delay(300); continue; }
                uint pid;
                Native.GetWindowThreadProcessId(Native.GetForegroundWindow(), out pid);
                IntPtr fg = Native.GetForegroundWindow();
                if (pid != (uint)Process.GetCurrentProcess().Id && Native.GetAncestor(fg, 3) != Handle) { var fc = new StringBuilder(64); Native.GetClassName(fg, fc, 64); Log("real skipped: not foreground " + fc); break; }
                if (one.StartsWith("shot:")) { Shot(one.Substring(5)); continue; }
                SendKeys.SendWait(one);
                Log("real sent " + one);
                await Task.Delay(900);
                Log("real tabs=" + tabs.Count + " zoom=" + active.View.ZoomFactor + " open=" + !IsDisposed);
            }
            Location = new Point(-4000, 0);
        }
    }
}
#endif
