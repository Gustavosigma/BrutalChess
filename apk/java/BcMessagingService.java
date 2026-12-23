package app.brutalchess.game;

import android.app.ActivityManager;
import android.app.KeyguardManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.BitmapShader;
import android.graphics.Canvas;
import android.graphics.Matrix;
import android.graphics.Paint;
import android.graphics.Shader;
import android.graphics.Typeface;
import android.os.Build;
import android.service.notification.StatusBarNotification;
import androidx.annotation.NonNull;
import androidx.core.app.NotificationCompat;
import androidx.core.app.Person;
import androidx.core.graphics.drawable.IconCompat;
import com.capacitorjs.plugins.pushnotifications.MessagingService;
import com.google.firebase.messaging.RemoteMessage;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.List;
import java.util.Map;

/* Avisos de amigos com o app fechado ou em segundo plano: foto, nick e mensagem, em estilo de conversa.
   O servidor manda só dados para esta versão; com o app aberto na tela, quem mostra é o próprio app. */
public class BcMessagingService extends MessagingService {

    private static final String CHANNEL = "brutalchess-social";
    private static final String PHOTO_HOST = "https://brutalchess-push.rutal-hess-repo.workers.dev/photo/";
    private static final int COLOR = 0xFFE8532F;
    private static final int MAX_PHOTO = 64 * 1024;

    @Override
    public void onMessageReceived(@NonNull RemoteMessage message) {
        Map<String, String> data = message.getData();
        if (!"1".equals(data.get("rich")) || onScreen()) {
            super.onMessageReceived(message);
            return;
        }
        show(message, data);
    }

    private void show(RemoteMessage message, Map<String, String> data) {
        String type = text(data.get("type"), "message");
        String from = text(data.get("fromUid"), "");
        String title = text(data.get("title"), "BrutalChess");
        String body = text(data.get("body"), "");
        String name = text(data.get("name"), title);
        String tag = type + "-" + from;
        long when = message.getSentTime() > 0 ? message.getSentTime() : System.currentTimeMillis();
        NotificationManager manager = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null) return;
        if (Build.VERSION.SDK_INT >= 26 && manager.getNotificationChannel(CHANNEL) == null) {
            NotificationChannel channel = new NotificationChannel(CHANNEL, "Amigos do BrutalChess", NotificationManager.IMPORTANCE_HIGH);
            channel.setDescription("Mensagens e convites de partida dos seus amigos.");
            manager.createNotificationChannel(channel);
        }

        Bitmap photo = "test".equals(type) ? null : round(download(data.get("photo")), name);
        NotificationCompat.Builder builder = new NotificationCompat.Builder(this, CHANNEL)
            .setSmallIcon(R.drawable.ic_stat_bc)
            .setColor(COLOR)
            .setContentTitle(title)
            .setContentText(body)
            .setWhen(when)
            .setShowWhen(true)
            .setAutoCancel(true)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setDefaults(NotificationCompat.DEFAULT_ALL)
            .setContentIntent(open(message, data, tag));
        if (photo != null) builder.setLargeIcon(photo);

        if ("message".equals(type)) {
            Person.Builder friend = new Person.Builder().setName(name).setKey(from);
            if (photo != null) friend.setIcon(IconCompat.createWithBitmap(photo));
            NotificationCompat.MessagingStyle style = previous(manager, tag);
            if (style == null) style = new NotificationCompat.MessagingStyle(new Person.Builder().setName("Você").build());
            style.addMessage(body, when, friend.build());
            builder.setStyle(style).setCategory(NotificationCompat.CATEGORY_MESSAGE);
            // Quem escolheu esconder conteúdo na tela de bloqueio vê só isto.
            builder.setVisibility(NotificationCompat.VISIBILITY_PRIVATE)
                .setPublicVersion(new NotificationCompat.Builder(this, CHANNEL)
                    .setSmallIcon(R.drawable.ic_stat_bc).setColor(COLOR)
                    .setContentTitle("BrutalChess").setContentText("Nova mensagem").build());
        } else {
            builder.setStyle(new NotificationCompat.BigTextStyle().bigText(body)).setCategory(NotificationCompat.CATEGORY_SOCIAL);
        }
        manager.notify(tag, 0, builder.build());
    }

    /* Mesmo formato que o plugin de push espera ao tocar: ele leva para a conversa ou o desafio. */
    private PendingIntent open(RemoteMessage message, Map<String, String> data, String tag) {
        Intent intent = new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        for (String key : new String[] { "type", "fromUid", "route", "challengeId" }) if (data.get(key) != null) intent.putExtra(key, data.get(key));
        intent.putExtra("google.message_id", text(message.getMessageId(), tag));
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
        return PendingIntent.getActivity(this, tag.hashCode(), intent, flags);
    }

    private NotificationCompat.MessagingStyle previous(NotificationManager manager, String tag) {
        if (Build.VERSION.SDK_INT < 24) return null;
        try {
            for (StatusBarNotification active : manager.getActiveNotifications())
                if (tag.equals(active.getTag())) return NotificationCompat.MessagingStyle.extractMessagingStyleFromNotification(active.getNotification());
        } catch (RuntimeException ignored) {}
        return null;
    }

    private boolean onScreen() {
        KeyguardManager lock = (KeyguardManager) getSystemService(Context.KEYGUARD_SERVICE);
        if (lock != null && lock.isKeyguardLocked()) return false;
        ActivityManager activity = (ActivityManager) getSystemService(Context.ACTIVITY_SERVICE);
        List<ActivityManager.RunningAppProcessInfo> list = activity == null ? null : activity.getRunningAppProcesses();
        if (list != null) for (ActivityManager.RunningAppProcessInfo info : list)
            if (info.pid == android.os.Process.myPid()) return info.importance == ActivityManager.RunningAppProcessInfo.IMPORTANCE_FOREGROUND;
        return false;
    }

    /* Só baixa do servidor de avisos do BrutalChess, com limite de tempo e tamanho. */
    private Bitmap download(String address) {
        if (address == null || !address.startsWith(PHOTO_HOST)) return null;
        HttpURLConnection connection = null;
        try {
            connection = (HttpURLConnection) new URL(address).openConnection();
            connection.setConnectTimeout(3000);
            connection.setReadTimeout(3000);
            connection.setInstanceFollowRedirects(false);
            if (connection.getResponseCode() != 200) return null;
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            try (InputStream in = connection.getInputStream()) {
                byte[] buffer = new byte[8192];
                for (int n; (n = in.read(buffer)) > 0; ) {
                    out.write(buffer, 0, n);
                    if (out.size() > MAX_PHOTO) return null;
                }
            }
            return BitmapFactory.decodeByteArray(out.toByteArray(), 0, out.size());
        } catch (Exception error) {
            return null;
        } finally {
            if (connection != null) connection.disconnect();
        }
    }

    /* Foto em círculo; sem foto, a inicial do nick. */
    private Bitmap round(Bitmap photo, String name) {
        int size = 192;
        Bitmap out = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888);
        Canvas canvas = new Canvas(out);
        Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
        if (photo != null) {
            float scale = size / (float) Math.min(photo.getWidth(), photo.getHeight());
            Matrix matrix = new Matrix();
            matrix.setScale(scale, scale);
            matrix.postTranslate((size - photo.getWidth() * scale) / 2f, (size - photo.getHeight() * scale) / 2f);
            BitmapShader shader = new BitmapShader(photo, Shader.TileMode.CLAMP, Shader.TileMode.CLAMP);
            shader.setLocalMatrix(matrix);
            paint.setShader(shader);
            canvas.drawCircle(size / 2f, size / 2f, size / 2f, paint);
            return out;
        }
        String clean = name.replace("@", "").trim();
        if (clean.isEmpty()) return null;
        paint.setColor(0xFF2A2F38);
        canvas.drawCircle(size / 2f, size / 2f, size / 2f, paint);
        paint.setColor(0xFFFFFFFF);
        paint.setTextSize(92);
        paint.setTypeface(Typeface.DEFAULT_BOLD);
        paint.setTextAlign(Paint.Align.CENTER);
        canvas.drawText(new String(Character.toChars(clean.codePointAt(0))).toUpperCase(), size / 2f, size / 2f - (paint.ascent() + paint.descent()) / 2f, paint);
        return out;
    }

    private static String text(String value, String fallback) {
        return value == null || value.isEmpty() ? fallback : value;
    }
}
