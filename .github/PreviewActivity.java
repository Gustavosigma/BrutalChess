package app.brutalchess.game;
import android.app.Activity; import android.content.Intent; import android.os.Bundle; import java.util.ArrayList;
public class PreviewActivity extends Activity {
  @Override protected void onCreate(Bundle b) { super.onCreate(b);
    if (android.os.Build.VERSION.SDK_INT >= 26) { android.app.NotificationChannel c = new android.app.NotificationChannel("bc_bg", "Atividade", 2); getSystemService(android.app.NotificationManager.class).createNotificationChannel(c); }
    Bundle n = new Bundle(); n.putInt("id", 4207); n.putInt("icon", R.drawable.ic_stat_bc); n.putString("title", "Raio-X · 42%"); n.putString("body", "21 de 49 partidas analisadas"); n.putBoolean("silent", true); n.putParcelableArrayList("buttons", new ArrayList<Bundle>());
    Intent i = new Intent(this, io.capawesome.capacitorjs.plugins.foregroundservice.AndroidForegroundService.class); i.putExtra("channelId", "bc_bg"); i.putExtra("notification", n); i.putExtra("serviceType", 1); startForegroundService(i);
    new android.os.Handler().postDelayed(this::finish, 1500); } }
