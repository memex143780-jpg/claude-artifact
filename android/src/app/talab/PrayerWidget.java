package app.talab;

import android.appwidget.*;
import android.content.*;
import android.os.SystemClock;
import android.widget.RemoteViews;
import java.text.SimpleDateFormat;
import java.util.*;
import org.json.JSONObject;

public class PrayerWidget extends AppWidgetProvider {
  @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { for (int id : ids) m.updateAppWidget(id, views(c)); }

  static void refresh(Context c) {
    AppWidgetManager m = AppWidgetManager.getInstance(c);
    if (m == null) return;
    int[] ids = m.getAppWidgetIds(new ComponentName(c, PrayerWidget.class));
    if (ids != null) for (int id : ids) m.updateAppWidget(id, views(c));
  }

  static RemoteViews views(Context c) {
    RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget);
    JSONObject o = Scheduler.nextPrayer(c);
    v.setOnClickPendingIntent(R.id.root, Scheduler.open(c));
    if (o == null) { v.setTextViewText(R.id.name, "افتح التطبيق للتحديث"); v.setViewVisibility(R.id.cd, android.view.View.GONE); return v; }
    long at = o.optLong("at");
    v.setViewVisibility(R.id.cd, android.view.View.VISIBLE);
    v.setTextViewText(R.id.name, o.optString("title") + "  " + new SimpleDateFormat("h:mm", Locale.US).format(new Date(at)));
    v.setChronometerCountDown(R.id.cd, true);
    v.setChronometer(R.id.cd, SystemClock.elapsedRealtime() + at - System.currentTimeMillis(), null, true);
    return v;
  }
}
