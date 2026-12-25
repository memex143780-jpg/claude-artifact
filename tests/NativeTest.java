package app.talab;
import static org.junit.Assert.*;
import android.app.*; import android.content.*; import org.json.*; import org.junit.*; import org.junit.runner.RunWith;
import org.robolectric.*; import org.robolectric.annotation.Config; import org.robolectric.shadows.*;
@RunWith(RobolectricTestRunner.class) @Config(sdk = 34)
public class NativeTest {
  Context c; ShadowAlarmManager al; ShadowNotificationManager nm;
  @Before public void up() { c = RuntimeEnvironment.getApplication(); al = Shadows.shadowOf((AlarmManager) c.getSystemService("alarm")); nm = Shadows.shadowOf((NotificationManager) c.getSystemService("notification")); ShadowAlarmManager.setCanScheduleExactAlarms(true); }
  static JSONObject o(long at, String k, String t, int s) throws Exception { return new JSONObject().put("at", at).put("k", k).put("title", t).put("body", "").put("s", s); }
  void last(long t) { Scheduler.prefs(c).edit().putLong("last", t).commit(); }
  @Test public void chain() throws Exception {
    long n = System.currentTimeMillis();
    Scheduler.schedule(c, new JSONArray().put(o(n + 60000, "p", "العصر", 0)).put(o(n + 120000, "t", "x", 0)).toString());
    assertEquals(1, al.getScheduledAlarms().size()); assertEquals(n + 60000, al.peekNextScheduledAlarm().getTriggerAtMs()); assertEquals(0, nm.size());
    assertEquals("العصر", Scheduler.nextPrayer(c).getString("title"));
  }
  @Test public void fireOnceSkipSilentAndStale() throws Exception {
    long n = System.currentTimeMillis(); last(n - 7200000);
    Scheduler.schedule(c, new JSONArray().put(o(n - 3600000, "t", "old", 0)).put(o(n - 1000, "p", "a", 0)).put(o(n - 1000, "p", "silent", 1)).put(o(n + 9000, "t", "z", 0)).toString());
    assertEquals(1, nm.size()); assertEquals("a", nm.getAllNotifications().get(0).extras.getString("android.title"));
    ((NotificationManager) c.getSystemService("notification")).cancelAll(); new AlarmReceiver().onReceive(c, new Intent(Intent.ACTION_BOOT_COMPLETED)); assertEquals(0, nm.size());
    assertEquals(n + 9000, al.peekNextScheduledAlarm().getTriggerAtMs());
  }
  @Test public void badJsonKeepsList() throws Exception { long n = System.currentTimeMillis(); Scheduler.schedule(c, new JSONArray().put(o(n + 5000, "t", "k", 0)).toString()); Scheduler.schedule(c, "{oops"); assertEquals(1, Scheduler.list(c).length()); }
  @Test public void noExactPermission() throws Exception { ShadowAlarmManager.setCanScheduleExactAlarms(false); Scheduler.schedule(c, new JSONArray().put(o(System.currentTimeMillis() + 5000, "t", "k", 0)).toString()); assertEquals(1, al.getScheduledAlarms().size()); }
  @Test public void widget() throws Exception { assertNotNull(PrayerWidget.views(c).apply(c, null)); Scheduler.schedule(c, new JSONArray().put(o(System.currentTimeMillis() + 5000, "p", "العشاء", 1)).toString());
    android.view.View v = PrayerWidget.views(c).apply(c, null); assertTrue(((android.widget.TextView) v.findViewById(R.id.name)).getText().toString().startsWith("العشاء")); }
  @Test public void activityAndState() {
    MainActivity a = Robolectric.buildActivity(MainActivity.class).setup().get();
    assertEquals("file:///android_asset/index.html", Shadows.shadowOf(a.web).getLastLoadedUrl());
    MainActivity.Bridge b = a.new Bridge(); assertEquals("", b.loadState()); b.saveState("{\"x\":\"عربي\"}"); assertEquals("{\"x\":\"عربي\"}", b.loadState());
    b.setBars(true); b.setBars(false); b.copy("s"); b.testNotif(); assertEquals(1, nm.size());
    b.askNotif(); b.exportFile("n.json", "{}"); assertEquals(Intent.ACTION_CREATE_DOCUMENT, Shadows.shadowOf(a).getNextStartedActivityForResult().intent.getAction()); b.importFile(); }
}
