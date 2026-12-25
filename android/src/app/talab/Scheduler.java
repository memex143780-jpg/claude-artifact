package app.talab;

import android.app.*;
import android.appwidget.AppWidgetManager;
import android.content.*;
import android.os.Build;
import org.json.*;

/** يحفظ قائمة التنبيهات كاملة، ويضبط منبه واحد فقط للتالي؛ كل منبه يضبط اللي بعده. */
final class Scheduler {
  static final String ACTION = "app.talab.ALARM";
  private static final long STALE = 30 * 60000L;

  static SharedPreferences prefs(Context c) { return c.getSharedPreferences("sched", Context.MODE_PRIVATE); }

  static JSONArray list(Context c) {
    try { return new JSONArray(prefs(c).getString("list", "[]")); } catch (JSONException e) { return new JSONArray(); }
  }

  static synchronized void schedule(Context c, String json) {
    try { new JSONArray(json); } catch (JSONException e) { return; }
    SharedPreferences p = prefs(c);
    SharedPreferences.Editor ed = p.edit().putString("list", json);
    if (!p.contains("last")) ed.putLong("last", System.currentTimeMillis());
    ed.commit();
    run(c);
  }

  /** يعرض المستحق ثم يضبط التالي. */
  static synchronized void run(Context c) {
    long now = System.currentTimeMillis();
    SharedPreferences p = prefs(c);
    long last = p.getLong("last", now);
    if (last > now) last = now; // الساعة رجعت للخلف
    JSONArray a = list(c);
    long next = Long.MAX_VALUE;
    for (int i = 0; i < a.length(); i++) {
      JSONObject o = a.optJSONObject(i);
      if (o == null) continue;
      long at = o.optLong("at");
      if (at > now) { next = Math.min(next, at); continue; }
      if (at > last && at > now - STALE && o.optInt("s") == 0) notify(c, o, (int) (at / 60000) * 31 + i % 31);
    }
    p.edit().putLong("last", now).commit();
    AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
    PendingIntent pi = PendingIntent.getBroadcast(c, 1, new Intent(c, AlarmReceiver.class).setAction(ACTION),
        PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    if (next == Long.MAX_VALUE) am.cancel(pi);
    else if (Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms()) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next, pi);
    else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next, pi);
    PrayerWidget.refresh(c);
  }

  static void channels(Context c) {
    if (Build.VERSION.SDK_INT < 26) return;
    NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
    String[][] ch = {{"p", "الصلوات"}, {"e", "الاختبارات"}, {"t", "المهام والجلسات"}};
    for (String[] x : ch) nm.createNotificationChannel(new NotificationChannel(x[0], x[1], NotificationManager.IMPORTANCE_HIGH));
  }

  static void notify(Context c, JSONObject o, int id) {
    channels(c);
    String k = o.optString("k", "t"), body = o.optString("body"), ch = k.equals("q") ? "p" : k;
    Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, ch) : new Notification.Builder(c)
        .setPriority(Notification.PRIORITY_HIGH).setDefaults(Notification.DEFAULT_ALL);
    b.setSmallIcon(R.drawable.ntf).setColor(0xFF1B6B4F).setContentTitle(o.optString("title")).setAutoCancel(true).setShowWhen(true)
        .setContentIntent(open(c));
    if (body.length() > 0) b.setContentText(body).setStyle(new Notification.BigTextStyle().bigText(body));
    ((NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE)).notify(id, b.build());
  }

  static PendingIntent open(Context c) {
    return PendingIntent.getActivity(c, 2, new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),
        PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
  }

  static JSONObject nextPrayer(Context c) {
    JSONArray a = list(c);
    long now = System.currentTimeMillis();
    JSONObject best = null;
    for (int i = 0; i < a.length(); i++) {
      JSONObject o = a.optJSONObject(i);
      if (o != null && "p".equals(o.optString("k")) && o.optLong("at") > now && (best == null || o.optLong("at") < best.optLong("at"))) best = o;
    }
    return best;
  }
}
