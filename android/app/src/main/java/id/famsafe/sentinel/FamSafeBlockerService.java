package id.famsafe.sentinel;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.app.usage.UsageStats;
import android.app.usage.UsageStatsManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.provider.Settings;
import android.view.Gravity;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.core.app.NotificationCompat;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.SortedMap;
import java.util.TreeMap;

public class FamSafeBlockerService extends Service {
    private static final String CHANNEL_ID = "famsafe_sentinel_channel";
    private static final int NOTIF_ID = 1001;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private WindowManager windowManager;
    private LinearLayout lockOverlayView;
    private boolean isOverlayShowing = false;

    private final Runnable checkForegroundRunnable = new Runnable() {
        @Override
        public void run() {
            enforceLockPolicy();
            handler.postDelayed(this, 1500);
        }
    };

    @Override
    public void onCreate() {
        super.onCreate();
        windowManager = (WindowManager) getSystemService(WINDOW_SERVICE);
        startForegroundWithNotice();
        handler.post(checkForegroundRunnable);
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        startForegroundWithNotice();
        return START_STICKY;
    }

    @Override
    public void onDestroy() {
        handler.removeCallbacks(checkForegroundRunnable);
        removeLockOverlay();
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    private void startForegroundWithNotice() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(
                CHANNEL_ID,
                "Pemantauan FamSafe Aktif",
                NotificationManager.IMPORTANCE_LOW
            );
            NotificationManager nm = getSystemService(NotificationManager.class);
            if (nm != null) nm.createNotificationChannel(channel);
        }

        SharedPreferences prefs = getSharedPreferences(FamSafeNativePlugin.PREFS_NAME, MODE_PRIVATE);
        String parentName = prefs.getString(FamSafeNativePlugin.KEY_PARENT_NAME, "Orang Tua");

        Intent openAppIntent = new Intent(this, MainActivity.class);
        PendingIntent pendingIntent = PendingIntent.getActivity(
            this, 0, openAppIntent, PendingIntent.FLAG_IMMUTABLE
        );

        Notification notification = new NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("Perangkat Ini Dipantau Oleh " + parentName)
            .setContentText("FamSafe Sentinel aktif secara transparan untuk keamanan keluarga.")
            .setSmallIcon(android.R.drawable.ic_lock_idle_lock)
            .setOngoing(true)
            .setContentIntent(pendingIntent)
            .build();

        startForeground(NOTIF_ID, notification);
    }

    private void enforceLockPolicy() {
        SharedPreferences prefs = getSharedPreferences(FamSafeNativePlugin.PREFS_NAME, MODE_PRIVATE);
        boolean deviceLocked = prefs.getBoolean(FamSafeNativePlugin.KEY_DEVICE_LOCKED, false);
        Set<String> lockedPackages = prefs.getStringSet(FamSafeNativePlugin.KEY_LOCKED_PACKAGES, new HashSet<>());

        String topPackage = getForegroundPackage();
        String selfPackage = getPackageName();

        boolean shouldBlock = false;
        if (topPackage != null && !topPackage.equals(selfPackage) && !topPackage.contains("dialer")) {
            if (deviceLocked || lockedPackages.contains(topPackage)) {
                shouldBlock = true;
            }
        }

        if (shouldBlock && !isOverlayShowing) {
            showLockOverlay(deviceLocked ? "Perangkat Dikunci Sementara oleh Orang Tua" : "Aplikasi Ini Sedang Dibatasi");
        } else if (!shouldBlock && isOverlayShowing) {
            removeLockOverlay();
        }
    }

    private String getForegroundPackage() {
        UsageStatsManager usm = (UsageStatsManager) getSystemService(Context.USAGE_STATS_SERVICE);
        if (usm == null) return null;
        long time = System.currentTimeMillis();
        List<UsageStats> appList = usm.queryUsageStats(UsageStatsManager.INTERVAL_DAILY, time - 10000, time);
        if (appList != null && !appList.isEmpty()) {
            SortedMap<Long, UsageStats> sortedMap = new TreeMap<>();
            for (UsageStats usageStats : appList) {
                sortedMap.put(usageStats.getLastTimeUsed(), usageStats);
            }
            if (!sortedMap.isEmpty()) {
                return sortedMap.get(sortedMap.lastKey()).getPackageName();
            }
        }
        return null;
    }

    private void showLockOverlay(String message) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && !Settings.canDrawOverlays(this)) {
            return;
        }

        lockOverlayView = new LinearLayout(this);
        lockOverlayView.setOrientation(LinearLayout.VERTICAL);
        lockOverlayView.setGravity(Gravity.CENTER);
        lockOverlayView.setBackgroundColor(Color.parseColor("#F210131A"));
        lockOverlayView.setPadding(64, 64, 64, 64);

        TextView title = new TextView(this);
        title.setText("FamSafe Sentinel");
        title.setTextColor(Color.parseColor("#FF5263"));
        title.setTextSize(22);
        title.setGravity(Gravity.CENTER);

        TextView subtitle = new TextView(this);
        subtitle.setText(message);
        subtitle.setTextColor(Color.WHITE);
        subtitle.setTextSize(16);
        subtitle.setGravity(Gravity.CENTER);
        subtitle.setPadding(0, 24, 0, 48);

        Button openFamSafeBtn = new Button(this);
        openFamSafeBtn.setText("Buka FamSafe / Minta Tambahan Waktu");
        openFamSafeBtn.setBackgroundColor(Color.parseColor("#01E599"));
        openFamSafeBtn.setTextColor(Color.parseColor("#003822"));
        openFamSafeBtn.setOnClickListener(v -> {
            removeLockOverlay();
            Intent intent = new Intent(this, MainActivity.class);
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(intent);
        });

        lockOverlayView.addView(title);
        lockOverlayView.addView(subtitle);
        lockOverlayView.addView(openFamSafeBtn);

        int layoutType = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
            ? WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
            : WindowManager.LayoutParams.TYPE_PHONE;

        WindowManager.LayoutParams params = new WindowManager.LayoutParams(
            WindowManager.LayoutParams.MATCH_PARENT,
            WindowManager.LayoutParams.MATCH_PARENT,
            layoutType,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
            PixelFormat.TRANSLUCENT
        );

        try {
            windowManager.addView(lockOverlayView, params);
            isOverlayShowing = true;
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    private void removeLockOverlay() {
        if (isOverlayShowing && lockOverlayView != null && windowManager != null) {
            try {
                windowManager.removeView(lockOverlayView);
            } catch (Exception ignored) {}
            lockOverlayView = null;
            isOverlayShowing = false;
        }
    }
}
