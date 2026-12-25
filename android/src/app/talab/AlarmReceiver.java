package app.talab;

import android.content.*;

public class AlarmReceiver extends BroadcastReceiver {
  @Override public void onReceive(Context c, Intent i) { Scheduler.run(c); }
}
