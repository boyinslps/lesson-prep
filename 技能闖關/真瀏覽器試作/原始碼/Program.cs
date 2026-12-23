// 電腦快手瀏覽器（試作）｜made by 資訊老師黃博胤
// 只支援 C# 5 語法（用 Windows 內建的 csc.exe 編譯）。
using System;
using System.Collections;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: AssemblyTitle("電腦快手瀏覽器")]
[assembly: AssemblyProduct("電腦快手瀏覽器")]
[assembly: AssemblyCompany("資訊老師黃博胤")]
[assembly: AssemblyCopyright("made by 資訊老師黃博胤")]
[assembly: AssemblyVersion("0.1.0.0")]

namespace KQ
{
    static class Program
    {
        [STAThread]
        static void Main(string[] args)
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            try { Application.Run(new MainForm(args)); }
            catch (FileNotFoundException)
            {
                MessageBox.Show("程式的檔案不完整。\n請老師把整個「電腦快手瀏覽器」資料夾重新複製一次。", "電腦快手瀏覽器");
            }
        }
    }

    // 一個分頁＝一個內容 WebView2
    class Tab
    {
        public int Id;
        public WebView2 View;
        public CoreWebView2 Core;
        public string Title = "新分頁";
        public string Url = "";
        public string Requested = "";   // 轉址前原本要去的網址
    }

    class Keyword
    {
        public string Word;
    }

    class Config
    {
        public string Home = "https://www.google.com/webhp?igu=1";
        public List<string> Allow = new List<string>();
        public List<Keyword> Practice = new List<Keyword>();
        public List<Keyword> Challenge = new List<Keyword>();
        public bool Broken;

        public static Config Load(string path)
        {
            Config c = new Config();
            try
            {
                var d = new JavaScriptSerializer().Deserialize<Dictionary<string, object>>(File.ReadAllText(path, Encoding.UTF8));
                if (d.ContainsKey("home")) c.Home = (string)d["home"];
                foreach (object o in (IEnumerable)d["allow"]) c.Allow.Add(((string)o).Trim().ToLowerInvariant());
                Read((IEnumerable)d["practice"], c.Practice);
                Read((IEnumerable)d["challenge"], c.Challenge);
                if (c.Allow.Count == 0 || c.Practice.Count == 0 || c.Challenge.Count == 0) throw new Exception("empty");
            }
            catch (Exception)
            {
                c = new Config();
                c.Broken = true;
                c.Allow.AddRange(new string[] { "www.google.com", "google.com", "www.google.com.tw" });
                c.Practice.Add(Make("石虎"));
                c.Challenge.Add(Make("玉山"));
            }
            return c;
        }
        static Keyword Make(string w)
        {
            Keyword k = new Keyword();
            k.Word = w;
            return k;
        }
        static void Read(IEnumerable src, List<Keyword> dst)
        {
            foreach (object o in src)
            {
                var d = (Dictionary<string, object>)o;
                Keyword k = new Keyword();
                k.Word = ((string)d["word"]).Trim();
                if (k.Word.Length > 0) dst.Add(k);
            }
        }

        // 嚴格比對主機名稱：完全相同；清單裡「.」開頭的才比對結尾
        public bool Allowed(string host)
        {
            host = host.ToLowerInvariant().TrimEnd('.');
            foreach (string a in Allow)
            {
                if (a.Length == 0) continue;
                if (a[0] == '.')
                {
                    if (host == a.Substring(1) || host.EndsWith(a, StringComparison.Ordinal)) return true;
                }
                else if (host == a) return true;
            }
            return false;
        }
    }

    static class ImageCheck
    {
        // 用檔頭判斷是不是真的圖片
        public static string Kind(string path)
        {
            byte[] b = new byte[512];
            int n;
            using (FileStream f = File.OpenRead(path)) n = f.Read(b, 0, b.Length);
            if (n >= 3 && b[0] == 0xFF && b[1] == 0xD8 && b[2] == 0xFF) return "JPEG";
            if (n >= 8 && b[0] == 0x89 && b[1] == 0x50 && b[2] == 0x4E && b[3] == 0x47) return "PNG";
            if (n >= 6 && Ascii(b, 0, 4) == "GIF8") return "GIF";
            if (n >= 12 && Ascii(b, 0, 4) == "RIFF" && Ascii(b, 8, 4) == "WEBP") return "WebP";
            if (n >= 12 && Ascii(b, 4, 4) == "ftyp" && (Ascii(b, 8, 4) == "avif" || Ascii(b, 8, 4) == "avis")) return "AVIF";
            string s = Encoding.UTF8.GetString(b, 0, n).TrimStart('\uFEFF', ' ', '\r', '\n', '\t').ToLowerInvariant();
            if (s.StartsWith("<svg") || ((s.StartsWith("<?xml") || s.StartsWith("<!--")) && s.Contains("<svg"))) return "SVG";
            return null;
        }
        static string Ascii(byte[] b, int at, int len) { return Encoding.ASCII.GetString(b, at, len); }
    }

    static class Native
    {
        [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
        [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
        public struct RECT { public int L, T, R, B; }
        [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
        [DllImport("user32.dll")] public static extern bool SetWindowPos(IntPtr h, IntPtr after, int x, int y, int cx, int cy, int flags);
        public delegate bool EnumProc(IntPtr h, IntPtr l);
        [DllImport("user32.dll")] public static extern bool EnumWindows(EnumProc f, IntPtr l);
        [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
        [DllImport("user32.dll")] public static extern IntPtr GetAncestor(IntPtr h, int flags);
        [DllImport("user32.dll", CharSet = CharSet.Unicode)] public static extern int GetClassName(IntPtr h, StringBuilder s, int n);

        // 掛在某個視窗底下、看得到的對話方塊（瀏覽器自己的「另存新檔」在別的行程）
        public static List<IntPtr> Dialogs(IntPtr owner)
        {
            var list = new List<IntPtr>();
            EnumWindows(delegate(IntPtr h, IntPtr l)
            {
                if (h == owner || !IsWindowVisible(h)) return true;
                var s = new StringBuilder(64);
                GetClassName(h, s, 64);
                if (s.ToString() == "#32770" && GetAncestor(h, 3) == owner) list.Add(h);
                return true;
            }, IntPtr.Zero);
            return list;
        }
    }

    partial class MainForm : Form
    {
        const string UiHost = "https://kq.ui/";
        readonly string baseDir = AppDomain.CurrentDomain.BaseDirectory;
        readonly JavaScriptSerializer json = new JavaScriptSerializer();
        Config config;
        CoreWebView2Environment env;
        string dataRoot, dataDir;
        bool simulateOffline;
        float scale = 1f;

        WebView2 panel, chrome, notice;
        Label sign;
        readonly List<Tab> tabs = new List<Tab>();
        readonly Stack<string> closed = new Stack<string>();
        Tab active;
        int nextId = 1;

        // 關卡狀態
        string mode = "practice";
        Keyword word;
        int challengeAt = -1;
        bool clicked, saving, done, bigSeen, addrFocus;
        bool menuImage, dialogOpen;   // 右鍵點過圖片；存檔視窗開著
        string msgType = "", msgText = "", savedName = "", savedDir = "", savedKind = "";
        string noticeText = null;

        readonly Timer pollTimer = new Timer();
        bool polling;

        public MainForm(string[] args)
        {
            for (int i = 0; i < args.Length; i++)
                if (args[i] == "--simulate-offline") simulateOffline = true;

            Text = "電腦快手瀏覽器";
            BackColor = Color.FromArgb(0xFB, 0xF1, 0xDE);
            using (Graphics g = CreateGraphics()) scale = g.DpiX / 96f;
            MinimumSize = new Size(S(900), S(560));
            StartPosition = FormStartPosition.Manual;
            Bounds = new Rectangle(Screen.PrimaryScreen.WorkingArea.Location, new Size(S(1200), S(700)));
            WindowState = FormWindowState.Maximized;
            try { Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); }
            catch (Exception) { }

            config = Config.Load(Path.Combine(baseDir, "config.json"));
            word = config.Practice[new Random().Next(config.Practice.Count)];
            InitTest(args);

            sign = new Label();
            sign.Text = "made by 資訊老師黃博胤";
            sign.Font = new Font("Microsoft JhengHei", 9f);
            sign.TextAlign = ContentAlignment.MiddleRight;
            sign.ForeColor = Color.FromArgb(0x47, 0x50, 0x63);
            Controls.Add(sign);

            Load += OnLoadAsync;
            Resize += delegate { Arrange(); };
            FormClosed += delegate { Cleanup(); };
        }

        int S(int v) { return (int)Math.Round(v * scale); }

        partial void InitTest(string[] args);
        partial void TestDownloadFolder(ref string dir);
        partial void TestRedirect(ref string path);
        partial void TestContextMenu(CoreWebView2ContextMenuRequestedEventArgs e, ref bool taken);
        partial void Log(string text);

        // ---------------- 啟動 ----------------
        async void OnLoadAsync(object sender, EventArgs ea)
        {
            try
            {
                dataRoot = Path.Combine(Path.GetTempPath(), "KQBrowser");
                RemoveOldData();
                dataDir = Path.Combine(dataRoot, Guid.NewGuid().ToString("N"));
                Directory.CreateDirectory(dataDir);

                var opt = new CoreWebView2EnvironmentOptions();
                opt.Language = "zh-TW";
                // 強制安全搜尋：Google 一律連到 forcesafesearch.google.com
                string rules = "MAP www.google.com forcesafesearch.google.com, MAP google.com forcesafesearch.google.com, MAP www.google.com.tw forcesafesearch.google.com";
                if (simulateOffline) rules = "MAP * ~NOTFOUND";
                string extra = "--host-resolver-rules=\"" + rules + "\"";
                if (simulateOffline) extra += " --no-proxy-server";
                opt.AdditionalBrowserArguments = extra + TestBrowserArgs();
                env = await CoreWebView2Environment.CreateAsync(null, dataDir, opt);
                Log("runtime " + env.BrowserVersionString);

                panel = await MakeUi("panel.html");
                chrome = await MakeUi("chrome.html");
                notice = await MakeUi("notice.html");
                notice.Visible = false;
                Arrange();
                await NewTab(config.Home);
            }
            catch (WebView2RuntimeNotFoundException)
            {
                Fail("這台電腦沒有「Microsoft Edge WebView2」，所以打不開。\n\n請舉手找老師。\n（老師：請安裝 WebView2 Runtime，或更新 Microsoft Edge。）");
                return;
            }
            catch (Exception x)
            {
                Log("ERR " + x);
                Fail("電腦快手瀏覽器打不開。\n\n請舉手找老師。\n（老師：" + x.Message + "）");
                return;
            }

            pollTimer.Interval = 500;
            pollTimer.Tick += delegate { PollDialog(); PollPage(); };
            pollTimer.Start();
            Push();
        }

        string TestBrowserArgs()
        {
            string s = "";
            TestArgs(ref s);
            return s;
        }
        partial void TestArgs(ref string args);

        void Fail(string text)
        {
            TestFail(text);
            MessageBox.Show(this, text, "電腦快手瀏覽器");
            Close();
        }
        partial void TestFail(string text);

        async Task<WebView2> MakeUi(string page)
        {
            WebView2 v = new WebView2();
            v.DefaultBackgroundColor = Color.FromArgb(0xFB, 0xF1, 0xDE);
            Controls.Add(v);
            await v.EnsureCoreWebView2Async(env);
            CoreWebView2 c = v.CoreWebView2;
            c.Settings.AreDefaultContextMenusEnabled = false;
            c.Settings.AreDevToolsEnabled = false;
            c.Settings.AreBrowserAcceleratorKeysEnabled = false;
            c.Settings.IsZoomControlEnabled = false;
            c.Settings.IsStatusBarEnabled = false;
            c.Settings.IsGeneralAutofillEnabled = false;
            c.Settings.IsPasswordAutosaveEnabled = false;
            c.SetVirtualHostNameToFolderMapping("kq.ui", Path.Combine(baseDir, "ui"), CoreWebView2HostResourceAccessKind.DenyCors);
            c.NavigationStarting += delegate(object s, CoreWebView2NavigationStartingEventArgs e)
            {
                if (!e.Uri.StartsWith(UiHost, StringComparison.Ordinal)) e.Cancel = true;
            };
            c.NewWindowRequested += delegate(object s, CoreWebView2NewWindowRequestedEventArgs e) { e.Handled = true; };
            // 只有我們自己的介面頁可以和程式傳訊息
            c.WebMessageReceived += delegate(object s, CoreWebView2WebMessageReceivedEventArgs e)
            {
                if (!e.Source.StartsWith(UiHost, StringComparison.Ordinal)) return;
                string m;
                try { m = e.TryGetWebMessageAsString(); }
                catch (Exception) { return; }
                BeginInvoke(new Action(delegate { OnUi(m); }));
            };
            v.KeyDown += OnShortcut;
            c.Navigate(UiHost + page);
            return v;
        }

        // ---------------- 版面 ----------------
        void Arrange()
        {
            if (sign == null) return;
            int w = ClientSize.Width, h = ClientSize.Height;
            int foot = S(20), pw = S(344), top = S(92);
            sign.SetBounds(0, h - foot, w - S(8), foot);
            if (panel != null) panel.SetBounds(0, 0, pw, h - foot);
            if (chrome != null) chrome.SetBounds(pw, 0, w - pw, top);
            Rectangle area = new Rectangle(pw, top, Math.Max(10, w - pw), Math.Max(10, h - top - foot));
            foreach (Tab t in tabs) if (t.View != null) t.View.Bounds = area;
            if (notice != null) notice.Bounds = area;
        }

        // ---------------- 分頁 ----------------
        async Task<Tab> NewTab(string url)
        {
            Tab t = await CreateTab();
            Select(t);
            if (url != null) t.Core.Navigate(url);
            return t;
        }

        async Task<Tab> CreateTab()
        {
            Tab t = new Tab();
            t.Id = nextId++;
            t.View = new WebView2();
            t.View.Visible = false;
            tabs.Add(t);
            Controls.Add(t.View);
            Arrange();
            await t.View.EnsureCoreWebView2Async(env);
            t.Core = t.View.CoreWebView2;
            Wire(t);
            return t;
        }

        void Select(Tab t)
        {
            active = t;
            noticeText = null;
            foreach (Tab o in tabs) o.View.Visible = o == t;
            if (t.View.Visible) t.View.BringToFront();
            if (notice != null) notice.Visible = false;
            t.View.Focus();
            Push();
        }

        async void CloseTab(Tab t)
        {
            int i = tabs.IndexOf(t);
            if (i < 0) return;
            if (t.Url.StartsWith("http", StringComparison.Ordinal)) closed.Push(t.Url);
            // 關最後一個分頁時，先開一個新的
            if (tabs.Count == 1) await NewTab(config.Home);
            i = tabs.IndexOf(t);
            if (i < 0) return;
            tabs.RemoveAt(i);
            Controls.Remove(t.View);
            t.View.Dispose();
            if (active == t) Select(tabs[Math.Min(i, tabs.Count - 1)]);
            else Push();
        }

        void Wire(Tab t)
        {
            CoreWebView2 c = t.Core;
            c.Settings.IsWebMessageEnabled = false;        // 外部網頁不可和程式傳訊息
            c.Settings.AreHostObjectsAllowed = false;
            c.Settings.IsBuiltInErrorPageEnabled = false;   // 出錯時用我們自己的中文畫面
            c.Settings.AreDevToolsEnabled = false;
            c.Settings.IsPasswordAutosaveEnabled = false;
            c.Settings.IsGeneralAutofillEnabled = false;

            t.View.KeyDown += OnShortcut;
            c.NavigationStarting += delegate(object s, CoreWebView2NavigationStartingEventArgs e) { OnNavigating(t, e); };
            c.NavigationCompleted += delegate(object s, CoreWebView2NavigationCompletedEventArgs e) { OnNavigated(t, e); };
            c.SourceChanged += delegate { t.Url = c.Source; Log("source " + t.Id + " " + c.Source); Evaluate(); Push(); };
            c.HistoryChanged += delegate { Push(); };
            c.DocumentTitleChanged += delegate { t.Title = c.DocumentTitle; Push(); };
            c.NewWindowRequested += delegate(object s, CoreWebView2NewWindowRequestedEventArgs e) { OnNewWindow(e); };
            c.WindowCloseRequested += delegate { BeginInvoke(new Action(delegate { CloseTab(t); })); };
            c.DownloadStarting += delegate(object s, CoreWebView2DownloadStartingEventArgs e) { OnDownload(t, e); };
            c.ContextMenuRequested += delegate(object s, CoreWebView2ContextMenuRequestedEventArgs e) { OnMenu(t, e); };
            // 網頁要什麼權限都不給；「連續下載」放行，因為每個下載本來就會檢查
            c.PermissionRequested += delegate(object s, CoreWebView2PermissionRequestedEventArgs e) { e.State = e.PermissionKind == CoreWebView2PermissionKind.MultipleAutomaticDownloads ? CoreWebView2PermissionState.Allow : CoreWebView2PermissionState.Deny; };
            c.LaunchingExternalUriScheme += delegate(object s, CoreWebView2LaunchingExternalUriSchemeEventArgs e) { e.Cancel = true; };
            c.ProcessFailed += delegate(object s, CoreWebView2ProcessFailedEventArgs e)
            {
                Log("processfailed " + e.ProcessFailedKind);
                ShowNotice(t, "這一頁壞掉了。按「再試一次」。");
            };
        }

        static bool IsGoogle(string host)
        {
            return host == "www.google.com" || host == "google.com" || host == "www.google.com.tw";
        }

        static string Query(Uri u, string name)
        {
            foreach (string part in u.Query.TrimStart('?').Split('&'))
            {
                int i = part.IndexOf('=');
                if (i > 0 && part.Substring(0, i) == name)
                {
                    try { return Uri.UnescapeDataString(part.Substring(i + 1).Replace('+', ' ')); }
                    catch (Exception) { return ""; }
                }
            }
            return null;
        }

        void OnNavigating(Tab t, CoreWebView2NavigationStartingEventArgs e)
        {
            Log("nav " + t.Id + (e.IsRedirected ? " redirect " : " ") + e.Uri);
            if (e.Uri == "about:blank") return;
            Uri u;
            if (!Uri.TryCreate(e.Uri, UriKind.Absolute, out u) || (u.Scheme != "http" && u.Scheme != "https"))
            {
                e.Cancel = true;
                Say("bad", "這個打不開。");
                return;
            }
            if (!config.Allowed(u.Host))
            {
                e.Cancel = true;
                Log("blocked " + u.Host);
                Uri from;
                bool school = e.IsRedirected && Uri.TryCreate(t.Requested, UriKind.Absolute, out from) && IsGoogle(from.Host) && (from.AbsolutePath == "/" || from.AbsolutePath == "/search" || from.AbsolutePath == "/webhp" || from.AbsolutePath == "/imghp");
                Say("bad", school ? "網路把網頁帶到別的地方，可能被學校擋住了。請舉手找老師。" : "這一關不用去這個網站。");
                // 為了被擋的網站開出來的空白分頁，直接收掉
                if (t.Url == "" || t.Url == "about:blank") BeginInvoke(new Action(delegate { CloseTab(t); }));
                return;
            }
            if (!e.IsRedirected) t.Requested = e.Uri;
            if (IsGoogle(u.Host) && Query(u, "udm") == "50")
            {
                e.Cancel = true;
                Say("bad", "這一關不用 AI 模式。");
                return;
            }
            if (IsGoogle(u.Host))
            {
                string p = u.AbsolutePath;
                if ((p == "/" || p == "/search" || p == "/imghp" || p == "/webhp") && Query(u, "safe") != "active")
                {
                    e.Cancel = true;
                    var keep = new List<string>();
                    foreach (string part in u.Query.TrimStart('?').Split('&'))
                        if (part.Length > 0 && !part.StartsWith("safe=", StringComparison.OrdinalIgnoreCase)) keep.Add(part);
                    keep.Add("safe=active");
                    string safe = u.GetLeftPart(UriPartial.Path) + "?" + string.Join("&", keep.ToArray()) + u.Fragment;
                    BeginInvoke(new Action(delegate { if (tabs.Contains(t)) t.Core.Navigate(safe); }));
                }
            }
        }

        void OnNavigated(Tab t, CoreWebView2NavigationCompletedEventArgs e)
        {
            Log("done " + t.Id + " ok=" + e.IsSuccess + " status=" + e.HttpStatusCode + " err=" + e.WebErrorStatus);
            if (t != active) return;
            if (e.IsSuccess && e.HttpStatusCode < 400)
            {
                if (noticeText != null) { noticeText = null; notice.Visible = false; }
                Evaluate();
                Push();
                return;
            }
            var w = e.WebErrorStatus;
            if (!e.IsSuccess && (w == CoreWebView2WebErrorStatus.OperationCanceled || w == CoreWebView2WebErrorStatus.ConnectionAborted)) return;
            if (e.HttpStatusCode == 429) return;   // 交給下面的機器人驗證提示
            string text;
            if (e.HttpStatusCode >= 400)
                text = "網站說不能看（" + e.HttpStatusCode + "）。可能是學校把它擋住了。";
            else if (w.ToString().StartsWith("Certificate", StringComparison.Ordinal))
                text = "網站的安全憑證不對，可能是學校網路的設定。";
            else
                text = "打不開網頁。可能是沒有網路，或學校把這個網站擋住了。";
            ShowNotice(t, text + "|" + (e.HttpStatusCode >= 400 ? "HTTP " + e.HttpStatusCode : w.ToString()));
        }

        void ShowNotice(Tab t, string text)
        {
            if (t != active) return;
            noticeText = text;
            notice.Visible = true;
            notice.BringToFront();
            Push();
        }

        async void OnNewWindow(CoreWebView2NewWindowRequestedEventArgs e)
        {
            e.Handled = true;
            Uri u;
            if (e.Uri != "about:blank" && e.Uri != "" && (!Uri.TryCreate(e.Uri, UriKind.Absolute, out u) || (u.Scheme != "http" && u.Scheme != "https") || !config.Allowed(u.Host)))
            {
                Log("blocked popup " + e.Uri);
                Say("bad", "這一關不用去這個網站。");
                return;
            }
            var deferral = e.GetDeferral();
            try
            {
                Tab t = await CreateTab();
                e.NewWindow = t.Core;
                Select(t);
            }
            catch (Exception x) { Log("ERR " + x.Message); }
            finally { deferral.Complete(); }
        }

        // ---------------- 右鍵選單 ----------------
        static readonly string[] Keep = { "back", "forward", "reload", "saveImageAs", "copyImage", "copyImageLocation", "openLinkInNewWindow", "copyLinkLocation", "cut", "copy", "paste", "undo", "redo", "selectAll", "emoji" };

        void OnMenu(Tab t, CoreWebView2ContextMenuRequestedEventArgs e)
        {
            IList<CoreWebView2ContextMenuItem> items = e.MenuItems;
            bool hasSave = false, lastSep = true;
            for (int i = 0; i < items.Count; i++)
            {
                CoreWebView2ContextMenuItem it = items[i];
                bool sep = it.Kind == CoreWebView2ContextMenuItemKind.Separator;
                if (sep ? lastSep : Array.IndexOf(Keep, it.Name) < 0) { items.RemoveAt(i--); continue; }
                lastSep = sep;
                if (it.Name == "saveImageAs") hasSave = true;
            }
            while (items.Count > 0 && items[items.Count - 1].Kind == CoreWebView2ContextMenuItemKind.Separator) items.RemoveAt(items.Count - 1);

            CoreWebView2ContextMenuTarget target = e.ContextMenuTarget;
            bool image = target.Kind == CoreWebView2ContextMenuTargetKind.Image;
            if (image && !hasSave && target.HasSourceUri)
            {
                // 瀏覽器沒給「另存圖片」時，自己補一個
                string src = target.SourceUri;
                CoreWebView2ContextMenuItem mine = env.CreateContextMenuItem("另存圖片", null, CoreWebView2ContextMenuItemKind.Command);
                mine.CustomItemSelected += delegate { BeginInvoke(new Action(delegate { SaveMyself(t, src); })); };
                items.Insert(0, mine);
            }
            var names = new StringBuilder();
            foreach (CoreWebView2ContextMenuItem it in items) names.Append(it.Name).Append('=').Append(it.Label).Append("; ");
            Log("menu kind=" + target.Kind + " src=" + target.HasSourceUri + " page=" + HasWord(t.Url) + IsImages(t.Url) + " " + names);
            menuImage = image;
            if (image && !done) { rightClicked = true; Push(); }
            bool taken = false;
            TestContextMenu(e, ref taken);
        }
        bool rightClicked;

        // 備用：用瀏覽器自己下載同一張圖（會走 DownloadStarting）
        async void SaveMyself(Tab t, string src)
        {
            string s = json.Serialize(src);
            await t.Core.ExecuteScriptAsync("(function(){var a=document.createElement('a');a.href=" + s + ";a.download='圖片';fetch(a.href).then(function(r){return r.blob()}).then(function(b){a.href=URL.createObjectURL(b);var x={'image/jpeg':'.jpg','image/png':'.png','image/gif':'.gif','image/webp':'.webp','image/avif':'.avif','image/svg+xml':'.svg'};a.download='圖片'+(x[b.type]||'');a.click()}).catch(function(){a.click()})})()");
        }

        // ---------------- 下載 ----------------
        static readonly string[] ImageExt = { ".jpg", ".jpeg", ".jfif", ".png", ".gif", ".webp", ".avif", ".svg", ".bmp" };

        void OnDownload(Tab t, CoreWebView2DownloadStartingEventArgs e)
        {
            CoreWebView2DownloadOperation op = e.DownloadOperation;
            string mime = (op.MimeType ?? "").ToLowerInvariant();
            string suggested = e.ResultFilePath;
            string ext = Path.GetExtension(suggested).ToLowerInvariant();
            bool imageExt = Array.IndexOf(ImageExt, ext) >= 0;
            bool imageMime = mime.StartsWith("image/", StringComparison.Ordinal);
            Log("download mime=" + mime + " file=" + suggested);
            e.Handled = true;

            if (mime == "text/html" || ext == ".htm" || ext == ".html" || ext == ".mhtml")
            {
                e.Cancel = true;
                Say("bad", "那是網頁，不是圖片。請在大圖上按右鍵，選「另存影像」。");
                return;
            }
            // 副檔名和內容類型都要像圖片（沒有類型時看副檔名）
            bool ok = imageMime ? (imageExt || ext == "") : (imageExt && (mime == "" || mime == "application/octet-stream"));
            if (!ok)
            {
                e.Cancel = true;
                Log("blocked download " + ext + " " + mime);
                Say("bad", "不能下載這種檔案。這一關只要存圖片。");
                return;
            }

            string pageUrl = t.Url;
            saving = true;
            Push();

            // 瀏覽器的「另存影像」自己已經開過存檔視窗，不可以再問第二次
            if (menuImage)
            {
                menuImage = false;
                string chosen = e.ResultFilePath;
                TestRedirect(ref chosen);
                e.ResultFilePath = chosen;
                Watch(op, chosen, pageUrl);
                return;
            }
            var deferral = e.GetDeferral();
            BeginInvoke(new Action(delegate
            {
                try
                {
                    string folder = Downloads();
                    TestDownloadFolder(ref folder);
                    using (SaveFileDialog d = new SaveFileDialog())
                    {
                        d.Title = "另存新檔";
                        d.InitialDirectory = folder;
                        d.FileName = Path.GetFileName(suggested);
                        string x = ext == "" ? ".jpg" : ext;
                        if (ext == "") d.FileName += x;
                        d.Filter = "圖片|*" + x + "|所有圖片|*.jpg;*.jpeg;*.png;*.gif;*.webp;*.avif;*.svg;*.bmp;*.jfif";
                        d.DefaultExt = x.TrimStart('.');
                        d.RestoreDirectory = true;
                        if (d.ShowDialog(this) != DialogResult.OK)
                        {
                            e.Cancel = true;
                            saving = false;
                            Say("bad", "你按了取消。再按一次右鍵，存一次。");
                            return;
                        }
                        string path = d.FileName;
                        if (Array.IndexOf(ImageExt, Path.GetExtension(path).ToLowerInvariant()) < 0) path += x;
                        e.ResultFilePath = path;
                        Watch(op, path, pageUrl);
                    }
                }
                catch (Exception ex)
                {
                    Log("ERR " + ex);
                    e.Cancel = true;
                    saving = false;
                    Say("bad", "存不起來。請舉手找老師。");
                }
                finally { deferral.Complete(); }
            }));
        }

        void Watch(CoreWebView2DownloadOperation op, string path, string pageUrl)
        {
            op.StateChanged += delegate { BeginInvoke(new Action(delegate { OnDownloadState(op, path, pageUrl); })); };
        }

        static string Downloads()
        {
            string d = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile), "Downloads");
            return Directory.Exists(d) ? d : Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments);
        }

        void OnDownloadState(CoreWebView2DownloadOperation op, string path, string pageUrl)
        {
            if (op.State == CoreWebView2DownloadState.InProgress) return;
            saving = false;
            if (op.State != CoreWebView2DownloadState.Completed)
            {
                Log("download failed " + op.InterruptReason);
                Say("bad", "下載到一半停掉了。再存一次。");
                return;
            }
            string kind = null;
            try { kind = ImageCheck.Kind(path); }
            catch (Exception ex) { Log("ERR " + ex.Message); }
            Log("saved " + path + " kind=" + kind);
            if (kind == null)
            {
                try { File.Delete(path); } catch (Exception) { }   // 剛剛存的假圖片，不留在電腦裡
                Say("bad", "存到的檔案打開不是圖片。請在大圖上按右鍵，選「另存影像」。");
                return;
            }
            if (done) { Say("ok", "又存好一張了。"); return; }
            if (!IsImagesFor(pageUrl))
            {
                Say("bad", "圖存下來了，但不是在「" + word.Word + "」的圖片頁存的。先搜尋「" + word.Word + "」，點「圖片」，再存一次。");
                return;
            }
            if (TooSmall(path, kind))
            {
                Say("bad", "你存到的是很小的圖示，不是照片。點一張照片，在大圖上按右鍵。");
                return;
            }
            done = true;
            savedName = Path.GetFileName(path);
            savedDir = Path.GetDirectoryName(path);
            savedKind = kind;
            Say("", "");
        }

        static bool TooSmall(string path, string kind)
        {
            if (kind == "SVG") return true;
            if (kind != "JPEG" && kind != "PNG" && kind != "GIF") return new FileInfo(path).Length < 1500;
            try
            {
                using (FileStream f = File.OpenRead(path))
                using (Image img = Image.FromStream(f, false, false)) return img.Width < 80 || img.Height < 80;
            }
            catch (Exception) { return false; }
        }

        // ---------------- 過關判斷 ----------------
        bool HasWord(string url)
        {
            Uri u;
            if (!Uri.TryCreate(url, UriKind.Absolute, out u) || !IsGoogle(u.Host) || u.AbsolutePath != "/search") return false;
            string q = Query(u, "q");
            return q != null && q.Replace(" ", "").Replace("　", "").Contains(word.Word);
        }
        static bool IsImages(string url)
        {
            Uri u;
            if (!Uri.TryCreate(url, UriKind.Absolute, out u) || !IsGoogle(u.Host)) return false;
            return Query(u, "udm") == "2" || Query(u, "tbm") == "isch";
        }
        bool IsImagesFor(string url) { return HasWord(url) && IsImages(url); }

        // 目前做到第幾步（0～6）。只看事件和目前網頁，不看學生點了哪個結果。
        int Step()
        {
            if (done) return 6;
            if (saving || (dialogOpen && menuImage)) return 5;
            string url = active == null ? "" : active.Url;
            if (IsImagesFor(url))
            {
                Uri u = new Uri(url);
                bool big = bigSeen || u.Fragment.Contains("sv=") || u.Fragment.Contains("vhid=") || Query(u, "imgrc") != null;
                return big || rightClicked ? 4 : 3;
            }
            if (HasWord(url)) return 2;
            return clicked || addrFocus ? 1 : 0;
        }

        void Evaluate()
        {
            if (active == null) return;
            string url = active.Url;
            Uri u;
            if (!Uri.TryCreate(url, UriKind.Absolute, out u)) return;
            if (!IsImagesFor(url)) { rightClicked = false; bigSeen = false; }
            if (IsGoogle(u.Host) && u.AbsolutePath.StartsWith("/sorry", StringComparison.Ordinal))
            {
                Say("bad", "網站問你是不是機器人。不要自己按，請舉手找老師。");
                return;
            }
            if (IsGoogle(u.Host) && u.AbsolutePath == "/search")
            {
                string q = Query(u, "q");
                if (!string.IsNullOrEmpty(q) && !HasWord(url)) Say("bad", "你搜尋的字不一樣。這次要找「" + word.Word + "」。");
                else if (msgType == "bad") Say("", "");
            }
        }

        // 每半秒問一下網頁：有沒有點在打字框（由程式去問，網頁不能傳訊息給程式）
        async void PollPage()
        {
            if (polling || active == null || active.Core == null || WindowState == FormWindowState.Minimized) return;
            polling = true;
            try
            {
                Tab t = active;
                string r = await t.Core.ExecuteScriptAsync(
                    "(function(){if(/(^|\\.)google\\.com(\\.tw)?$/.test(location.hostname)){var p=Array.prototype.find.call(document.querySelectorAll('button,a,[role=button]'),function(x){return x.textContent.trim()==='不使用 Chrome'});if(p)p.click()}" +
                    "if(!window.__kqw){window.__kqw=1;addEventListener('mousedown',function(e){var x=e.target;if(e.isTrusted&&x&&(x.tagName==='TEXTAREA'||x.tagName==='INPUT'))window.__kqc=1},true)}" +
                    "return window.__kqc?1:0})()");
                if (t == active && r == "1" && !clicked)
                {
                    clicked = true;
                    Push();
                }
            }
            catch (Exception) { }
            polling = false;
        }

        // 「另存影像」的視窗有沒有開著（第 5 步做完、輪到按「存檔」）
        void PollDialog()
        {
            bool open = Native.Dialogs(Handle).Count > 0;
            if (open == dialogOpen) return;
            dialogOpen = open;
            // 存檔視窗放到網頁那一邊，左邊的步驟和範例圖才看得到
            if (open && Left > -2000) MoveDialogRight(Native.Dialogs(Handle)[0]);
            Log("dialog " + open);
            Push();
        }

        void MoveDialogRight(IntPtr h)
        {
            Native.RECT r;
            if (!Native.GetWindowRect(h, out r)) return;
            Rectangle screen = Screen.FromControl(this).WorkingArea;
            int left = PointToScreen(new Point(S(344), 0)).X + S(4);
            int x = Math.Min(left, screen.Right - (r.R - r.L));
            if (x > r.L) Native.SetWindowPos(h, IntPtr.Zero, x, r.T, 0, 0, 0x0001 | 0x0004 | 0x0010);
        }

        // ---------------- 送狀態給介面 ----------------
        void Say(string type, string text)
        {
            msgType = type;
            msgText = text;
            Log("say " + type + " " + text);
            Push();
        }

        static void Post(WebView2 v, string s)
        {
            if (v != null && v.CoreWebView2 != null) v.CoreWebView2.PostWebMessageAsJson(s);
        }

        int lastStep = -1;
        void Push()
        {
            if (panel == null || active == null) return;
            int step = Step();
            if (step != lastStep) { Log("step " + step); lastStep = step; }

            var p = new Dictionary<string, object>();
            p["mode"] = mode;
            p["word"] = word.Word;
            p["step"] = step;
            p["done"] = done;
            p["type"] = msgType;
            p["msg"] = msgText;
            p["file"] = savedName;
            p["dir"] = string.Equals(savedDir, Downloads(), StringComparison.OrdinalIgnoreCase) ? "下載" : Path.GetFileName(savedDir);
            p["kind"] = savedKind;
            p["images"] = IsImages(active.Url);
            p["config"] = config.Broken ? "設定檔有錯，先用內建的題目。請告訴老師。" : "";
            Post(panel, json.Serialize(p));

            var c = new Dictionary<string, object>();
            var list = new List<object>();
            foreach (Tab t in tabs)
            {
                var x = new Dictionary<string, object>();
                x["id"] = t.Id;
                x["title"] = string.IsNullOrEmpty(t.Title) ? "新分頁" : t.Title;
                x["active"] = t == active;
                list.Add(x);
            }
            c["tabs"] = list;
            c["url"] = active.Url == "about:blank" ? "" : active.Url;
            c["back"] = active.Core != null && active.Core.CanGoBack;
            c["forward"] = active.Core != null && active.Core.CanGoForward;
            c["zoom"] = active.View.IsDisposed ? 100 : (int)Math.Round(active.View.ZoomFactor * 100);
            Post(chrome, json.Serialize(c));

            if (noticeText != null)
            {
                var n = new Dictionary<string, object>();
                n["text"] = noticeText;
                Post(notice, json.Serialize(n));
            }
        }

        // ---------------- 介面傳來的指令 ----------------
        void OnUi(string m)
        {
            string cmd = m, arg = "";
            int i = m.IndexOf('|');
            if (i >= 0) { cmd = m.Substring(0, i); arg = m.Substring(i + 1); }
            int n;
            switch (cmd)
            {
                case "ready": Push(); break;
                case "go": Go(arg); break;
                case "back": if (active.Core.CanGoBack) active.Core.GoBack(); break;
                case "forward": if (active.Core.CanGoForward) active.Core.GoForward(); break;
                case "reload": Reload(); break;
                case "tab": if (int.TryParse(arg, out n)) foreach (Tab t in tabs.ToArray()) if (t.Id == n) Select(t); break;
                case "close": if (int.TryParse(arg, out n)) foreach (Tab t in tabs.ToArray()) if (t.Id == n) CloseTab(t); break;
                case "newtab": NewTabAndFocus(); break;
                case "zoomreset": Zoom(0); break;
                case "addrfocus": addrFocus = true; clicked = true; Push(); break;
                case "addrblur": addrFocus = false; Push(); break;
                case "practice": Restart("practice"); break;
                case "pass": Restart("pass"); break;
                case "restart": Restart(mode); break;
            }
        }

        async void NewTabAndFocus()
        {
            await NewTab(config.Home);
        }

        void Reload()
        {
            noticeText = null;
            notice.Visible = false;
            // 一開始就沒打開成功的分頁，Reload 不會再連一次，要重新導覽
            string url = active.Url.StartsWith("http", StringComparison.Ordinal) ? null : (active.Requested != "" ? active.Requested : config.Home);
            if (url == null) active.Core.Reload();
            else active.Core.Navigate(url);
        }

        void Go(string text)
        {
            text = (text ?? "").Trim();
            if (text.Length == 0) return;
            string url;
            bool ascii = true;
            foreach (char ch in text) if (ch > 127 || ch == ' ') ascii = false;
            if (text.StartsWith("http://", StringComparison.OrdinalIgnoreCase) || text.StartsWith("https://", StringComparison.OrdinalIgnoreCase)) url = text;
            else if (ascii && text.IndexOf('.') > 0) url = "https://" + text;
            else url = "https://www.google.com/search?q=" + Uri.EscapeDataString(text) + "&safe=active&hl=zh-TW";
            Uri u;
            if (!Uri.TryCreate(url, UriKind.Absolute, out u)) { Say("bad", "網址打錯了。"); return; }
            addrFocus = false;
            clicked = true;
            active.View.Focus();
            active.Core.Navigate(u.AbsoluteUri);
        }

        async void Restart(string to)
        {
            if (to == "pass" && mode != "pass")
            {
                // 闖關換一個關鍵字
                var pool = config.Challenge.FindAll(delegate(Keyword k) { return k.Word != word.Word; });
                if (pool.Count == 0) pool = config.Challenge;
                challengeAt = challengeAt < 0 ? new Random().Next(pool.Count) : (challengeAt + 1) % pool.Count;
                word = pool[challengeAt % pool.Count];
            }
            else if (to == "practice" && mode != "practice")
                word = config.Practice[new Random().Next(config.Practice.Count)];
            mode = to;
            done = false; saving = false; menuImage = false; clicked = false; rightClicked = false; bigSeen = false; addrFocus = false;
            msgType = ""; msgText = ""; savedName = ""; savedDir = ""; savedKind = "";
            closed.Clear();
            var old = tabs.ToArray();
            await NewTab(config.Home);
            foreach (Tab t in old)
            {
                tabs.Remove(t);
                Controls.Remove(t.View);
                t.View.Dispose();
            }
            Push();
        }

        // ---------------- 快捷鍵：都作用在裡面的瀏覽器 ----------------
        void OnShortcut(object sender, KeyEventArgs e)
        {
            Keys k = e.KeyCode;
            bool handled = true;
            if (e.Control && !e.Alt)
            {
                if (k == Keys.T && e.Shift) Later(delegate { if (closed.Count > 0) Reopen(closed.Pop()); });
                else if (k == Keys.T || k == Keys.N) Later(delegate { NewTabAndFocus(); });
                else if (k == Keys.W || k == Keys.F4) Later(delegate { CloseTab(active); });
                else if (k == Keys.Tab) { int d = e.Shift ? -1 : 1; Later(delegate { Select(tabs[(tabs.IndexOf(active) + d + tabs.Count) % tabs.Count]); }); }
                else if (k >= Keys.D1 && k <= Keys.D9) { int i = k == Keys.D9 ? 99 : k - Keys.D1; Later(delegate { Select(tabs[Math.Min(i, tabs.Count - 1)]); }); }
                else if (k == Keys.Oemplus || k == Keys.Add) Later(delegate { Zoom(1); });
                else if (k == Keys.OemMinus || k == Keys.Subtract) Later(delegate { Zoom(-1); });
                else if (k == Keys.D0 || k == Keys.NumPad0) Later(delegate { Zoom(0); });
                else if (k == Keys.L || k == Keys.E || k == Keys.K) Later(delegate { FocusAddress(); });
                else if (k == Keys.R) Later(delegate { Reload(); });
                else if (k == Keys.F)
                {
                    // 游標在網頁裡：用瀏覽器自己的尋找列；在別處：先回到網頁再送一次
                    if (active != null && sender == active.View) handled = false;
                    else Later(delegate { active.View.Focus(); SendKeys.Send("^f"); });
                }
                else if (k == Keys.P || k == Keys.S || k == Keys.O || k == Keys.J || k == Keys.H || k == Keys.U || k == Keys.D) { }
                else handled = false;
            }
            else if (k == Keys.F5) Later(delegate { Reload(); });
            else if (k == Keys.F6 || (e.Alt && k == Keys.D)) Later(delegate { FocusAddress(); });
            else if (e.Alt && k == Keys.Left) Later(delegate { if (active.Core.CanGoBack) active.Core.GoBack(); });
            else if (e.Alt && k == Keys.Right) Later(delegate { if (active.Core.CanGoForward) active.Core.GoForward(); });
            else if (k == Keys.F12 || k == Keys.F7 || (k == Keys.F3 && (active == null || sender != active.View))) { }
            else handled = false;
            if (handled) { Log("shortcut " + e.KeyData); e.Handled = true; e.SuppressKeyPress = true; }
        }

        void Later(Action a) { BeginInvoke(a); }

        async void Reopen(string url) { await NewTab(url); }

        void FocusAddress()
        {
            chrome.Focus();
            Post(chrome, "{\"focus\":true}");
        }

        void Zoom(int dir)
        {
            double z = active.View.ZoomFactor;
            z = dir == 0 ? 1.0 : Math.Max(0.5, Math.Min(3.0, z * (dir > 0 ? 1.1 : 1 / 1.1)));
            if (Math.Abs(z - 1) < 0.04) z = 1;
            active.View.ZoomFactor = z;
            Push();
        }

        // ---------------- 關閉：清掉暫存 ----------------
        void RemoveOldData()
        {
            // 上次當掉沒清到的（超過一天、沒人在用）
            try
            {
                if (!Directory.Exists(dataRoot)) return;
                foreach (string d in Directory.GetDirectories(dataRoot))
                    if (Directory.GetLastWriteTime(d) < DateTime.Now.AddDays(-1)) TryDelete(d);
            }
            catch (Exception) { }
        }

        static bool TryDelete(string d)
        {
            try { if (Directory.Exists(d)) Directory.Delete(d, true); return true; }
            catch (Exception) { return false; }
        }

        void Cleanup()
        {
            pollTimer.Stop();
            if (dataDir == null) return;
            Process browser = null;
            try
            {
                if (panel != null && panel.CoreWebView2 != null) browser = Process.GetProcessById((int)panel.CoreWebView2.BrowserProcessId);
            }
            catch (Exception) { }
            var all = new List<WebView2>();
            foreach (Control c in Controls) if (c is WebView2) all.Add((WebView2)c);
            foreach (WebView2 v in all) v.Dispose();
            try { if (browser != null) browser.WaitForExit(8000); }
            catch (Exception) { }
            bool ok = false;
            for (int i = 0; i < 25 && !ok; i++)
            {
                ok = TryDelete(dataDir);
                if (!ok) System.Threading.Thread.Sleep(200);
            }
            Log("cleanup " + ok + " " + dataDir);
        }
    }
}
