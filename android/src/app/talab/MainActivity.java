package app.talab;

import android.Manifest;
import android.app.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.net.Uri;
import android.os.*;
import android.provider.Settings;
import android.view.View;
import android.webkit.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import org.json.JSONObject;

public class MainActivity extends Activity {
  WebView web;
  private boolean ready;
  private String pendingExport;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    Scheduler.channels(this);
    web = new WebView(this);
    web.setBackgroundColor(getColor(R.color.bg));
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setAllowContentAccess(false);
    web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    web.setWebChromeClient(new WebChromeClient());
    web.setWebViewClient(new WebViewClient() {
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !r.getUrl().toString().startsWith("file:///android_asset/"); }
      @Override public void onPageFinished(WebView v, String u) { ready = true; }
    });
    web.addJavascriptInterface(new Bridge(), "Native");
    setContentView(web);
    web.loadUrl("file:///android_asset/index.html");
  }

  private void js(String code) { if (ready) web.evaluateJavascript(code, null); }
  private void msg(String m) { js("appMsg(" + JSONObject.quote(m) + ")"); }

  @Override protected void onResume() { super.onResume(); web.onResume(); js("appResume()"); }
  @Override protected void onPause() { web.onPause(); super.onPause(); }
  @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
  @Override public void onConfigurationChanged(Configuration c) { super.onConfigurationChanged(c); js("appResume()"); }
  @Override public void onRequestPermissionsResult(int r, String[] p, int[] g) {
    js("appResume()");
    if (r == 1 && !granted()) msg("ما انسمح بالتنبيهات. تقدر تفعّلها من إعدادات التطبيق.");
  }

  @Override public void onBackPressed() {
    if (!ready) { super.onBackPressed(); return; }
    web.evaluateJavascript("appBack()", new ValueCallback<String>() {
      @Override public void onReceiveValue(String v) { if (!"true".equals(v)) finish(); }
    });
  }

  private boolean granted() { return ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).areNotificationsEnabled(); }

  @Override protected void onActivityResult(int req, int res, Intent d) {
    if (res != RESULT_OK || d == null || d.getData() == null) return;
    Uri u = d.getData();
    try {
      if (req == 10 && pendingExport != null) {
        try (OutputStream o = getContentResolver().openOutputStream(u, "wt")) { o.write(pendingExport.getBytes(StandardCharsets.UTF_8)); }
        pendingExport = null;
        msg("انحفظت النسخة");
      } else if (req == 11) {
        try (InputStream i = getContentResolver().openInputStream(u)) { js("appImport(" + JSONObject.quote(read(i)) + ")"); }
      }
    } catch (IOException | RuntimeException e) { msg("ما قدرت أوصل للملف. جرّب مكان ثاني."); }
  }

  static String read(InputStream i) throws IOException {
    ByteArrayOutputStream o = new ByteArrayOutputStream();
    byte[] buf = new byte[8192];
    int n;
    while ((n = i.read(buf)) > 0) o.write(buf, 0, n);
    return new String(o.toByteArray(), StandardCharsets.UTF_8);
  }

  private void pick(Intent i, int req) {
    try { startActivityForResult(i, req); } catch (ActivityNotFoundException e) { msg("ما فيه مدير ملفات في الجهاز. استخدم النسخ كنص."); }
  }

  final class Bridge {
    private File file() { return new File(getFilesDir(), "state.json"); }

    @JavascriptInterface public String loadState() {
      try (InputStream i = new FileInputStream(file())) { return read(i); } catch (IOException e) { return ""; }
    }
    @JavascriptInterface public void saveState(String s) {
      File tmp = new File(getFilesDir(), "state.tmp");
      try {
        try (FileOutputStream o = new FileOutputStream(tmp)) { o.write(s.getBytes(StandardCharsets.UTF_8)); o.getFD().sync(); }
        if (!tmp.renameTo(file())) throw new IOException("rename");
      } catch (IOException e) { ui(new Runnable() { @Override public void run() { msg("ما انحفظت التعديلات — تأكد من مساحة الجهاز."); } }); }
    }
    @JavascriptInterface public void schedule(String json) { Scheduler.schedule(getApplicationContext(), json); }
    @JavascriptInterface public boolean notifGranted() { return granted(); }
    @JavascriptInterface public boolean isDark() {
      return (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
    }
    @JavascriptInterface public void askNotif() { ui(new Runnable() { @Override public void run() {
      if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
          && (!Scheduler.prefs(MainActivity.this).getBoolean("asked", false) || shouldShowRequestPermissionRationale(Manifest.permission.POST_NOTIFICATIONS))) {
        Scheduler.prefs(MainActivity.this).edit().putBoolean("asked", true).apply();
        requestPermissions(new String[] {Manifest.permission.POST_NOTIFICATIONS}, 1);
      } else openSettings();
    } }); }
    @JavascriptInterface public void testNotif() {
      try { Scheduler.notify(MainActivity.this, new JSONObject().put("k", "t").put("title", "التنبيهات شغّالة").put("body", "كذا بيوصلك التذكير."), 7); } catch (org.json.JSONException e) { throw new RuntimeException(e); }
    }
    @JavascriptInterface public void openSettings() {
      startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName())));
    }
    @JavascriptInterface public void setBars(final boolean dark) { ui(new Runnable() { @Override public void run() {
      web.setBackgroundColor(dark ? 0xFF0F1E18 : 0xFFF5F1E8);
      if (Build.VERSION.SDK_INT < 26) return;
      getWindow().setNavigationBarColor(dark ? 0xFF183128 : 0xFFFFFDF8);
      View d = getWindow().getDecorView();
      int f = View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
      d.setSystemUiVisibility(dark ? d.getSystemUiVisibility() & ~f : d.getSystemUiVisibility() | f);
    } }); }
    @JavascriptInterface public void copy(final String s) { ui(new Runnable() { @Override public void run() {
      ((ClipboardManager) getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("jadwal", s));
    } }); }
    @JavascriptInterface public void exportFile(final String name, final String text) { ui(new Runnable() { @Override public void run() {
      pendingExport = text;
      pick(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, name), 10);
    } }); }
    @JavascriptInterface public void importFile() { ui(new Runnable() { @Override public void run() {
      pick(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), 11);
    } }); }
    private void ui(Runnable r) { runOnUiThread(r); }
  }
}
