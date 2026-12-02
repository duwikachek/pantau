package id.famsafe.sentinel;

import android.Manifest;
import android.app.AppOpsManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.BroadcastReceiver;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.location.Location;
import android.location.LocationManager;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.media.RingtoneManager;
import android.net.ConnectivityManager;
import android.net.NetworkCapabilities;
import android.net.Uri;
import android.os.BatteryManager;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.provider.Settings;
import android.app.usage.UsageStats;
import android.app.usage.UsageStatsManager;

import androidx.core.app.ActivityCompat;
import androidx.core.app.NotificationCompat;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.util.Calendar;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@CapacitorPlugin(name = "FamSafeNative")
public class FamSafeNativePlugin extends Plugin {
    public static final String PREFS_NAME = "FamSafePrefs";
    public static final String KEY_LOCKED_PACKAGES = "locked_packages";
    public static final String KEY_DEVICE_LOCKED = "device_locked";
    public static final String KEY_PARENT_NAME = "parent_name";
    public static final String ACTION_NOTIFICATION_CAPTURED = "id.famsafe.sentinel.NOTIFICATION_CAPTURED";
    private static final String CHANNEL_ID = "famsafe_sentinel_channel";
    private static final int PERSISTENT_NOTIF_ID = 1001;

    private MediaPlayer alarmPlayer;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private BroadcastReceiver notificationReceiver;

    @Override
    public void load() {
        createNotificationChannel();
        notificationReceiver = new BroadcastReceiver() {
            @Override
            public void onReceive(Context context, Intent intent) {
                if (ACTION_NOTIFICATION_CAPTURED.equals(intent.getAction())) {
                    JSObject data = new JSObject();
                    data.put("packageName", intent.getStringExtra("packageName"));
                    data.put("appName", intent.getStringExtra("appName"));
                    data.put("title", intent.getStringExtra("title"));
                    data.put("text", intent.getStringExtra("text"));
                    data.put("timestamp", intent.getLongExtra("timestamp", System.currentTimeMillis()));
                    notifyListeners("onSocialNotification", data);
                }
            }
        };
        IntentFilter filter = new IntentFilter(ACTION_NOTIFICATION_CAPTURED);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            getContext().registerReceiver(notificationReceiver, filter, Context.RECEIVER_NOT_EXPORTED);
        } else {
            getContext().registerReceiver(notificationReceiver, filter);
        }
    }

    @Override
    protected void handleOnDestroy() {
        if (notificationReceiver != null) {
            try {
                getContext().unregisterReceiver(notificationReceiver);
            } catch (Exception ignored) {}
        }
        stopAlarmInternal();
        super.handleOnDestroy();
    }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(
                CHANNEL_ID,
                "Pemantauan FamSafe Aktif",
                NotificationManager.IMPORTANCE_LOW
            );
            channel.setDescription("Menampilkan status pemantauan transparan untuk perangkat anak.");
            NotificationManager manager = getContext().getSystemService(NotificationManager.class);
            if (manager != null) {
                manager.createNotificationChannel(channel);
            }
        }
    }

    @PluginMethod
    public void getDeviceTelemetry(PluginCall call) {
        Context ctx = getContext();
        JSObject ret = new JSObject();

        // 1. Battery
        BatteryManager bm = (BatteryManager) ctx.getSystemService(Context.BATTERY_SERVICE);
        int battery = bm != null ? bm.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY) : 100;
        boolean isCharging = bm != null && bm.isCharging();
        ret.put("battery", battery);
        ret.put("isCharging", isCharging);

        // 2. Sound mode
        AudioManager am = (AudioManager) ctx.getSystemService(Context.AUDIO_SERVICE);
        String soundMode = "Suara On";
        if (am != null) {
            int mode = am.getRingerMode();
            if (mode == AudioManager.RINGER_MODE_SILENT) soundMode = "Senyap";
            else if (mode == AudioManager.RINGER_MODE_VIBRATE) soundMode = "Getar";
        }
        ret.put("soundMode", soundMode);

        // 3. Network
        String network = "Offline";
        ConnectivityManager cm = (ConnectivityManager) ctx.getSystemService(Context.CONNECTIVITY_SERVICE);
        if (cm != null && cm.getActiveNetwork() != null) {
            NetworkCapabilities nc = cm.getNetworkCapabilities(cm.getActiveNetwork());
            if (nc != null) {
                if (nc.hasTransport(NetworkCapabilities.TRANSPORT_WIFI)) network = "Wi-Fi";
                else if (nc.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR)) network = "Live 4G/5G";
            }
        }
        ret.put("network", network);

        // 4. GPS Location
        LocationManager lm = (LocationManager) ctx.getSystemService(Context.LOCATION_SERVICE);
        if (lm != null && (ActivityCompat.checkSelfPermission(ctx, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
                || ActivityCompat.checkSelfPermission(ctx, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED)) {
            Location loc = lm.getLastKnownLocation(LocationManager.GPS_PROVIDER);
            if (loc == null) loc = lm.getLastKnownLocation(LocationManager.NETWORK_PROVIDER);
            if (loc != null) {
                JSObject coords = new JSObject();
                coords.put("lat", loc.getLatitude());
                coords.put("lng", loc.getLongitude());
                ret.put("coords", coords);
                ret.put("gpsAccuracy", "±" + Math.round(loc.getAccuracy()) + "m");
            }
        }

        ret.put("deviceModel", Build.MANUFACTURER + " " + Build.MODEL);
        call.resolve(ret);
    }

    @PluginMethod
    public void getPermissionStatus(PluginCall call) {
        Context ctx = getContext();
        JSObject ret = new JSObject();
        ret.put("location", ActivityCompat.checkSelfPermission(ctx, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED);
        ret.put("usageStats", hasUsageStatsPermissionInternal(ctx));
        ret.put("overlay", Build.VERSION.SDK_INT < Build.VERSION_CODES.M || Settings.canDrawOverlays(ctx));
        ret.put("notificationListener", isNotificationServiceEnabled(ctx));
        call.resolve(ret);
    }

    @PluginMethod
    public void openPermissionSettings(PluginCall call) {
        String type = call.getString("type", "usageStats");
        Intent intent;
        if ("overlay".equals(type) && Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            intent = new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + getContext().getPackageName()));
        } else if ("notificationListener".equals(type)) {
            intent = new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS);
        } else {
            intent = new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS);
        }
        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(intent);
        call.resolve();
    }

    @PluginMethod
    public void getAppUsageStats(PluginCall call) {
        Context ctx = getContext();
        JSArray list = new JSArray();
        if (!hasUsageStatsPermissionInternal(ctx)) {
            JSObject res = new JSObject();
            res.put("granted", false);
            res.put("apps", list);
            call.resolve(res);
            return;
        }

        UsageStatsManager usm = (UsageStatsManager) ctx.getSystemService(Context.USAGE_STATS_SERVICE);
        Calendar cal = Calendar.getInstance();
        cal.set(Calendar.HOUR_OF_DAY, 0);
        cal.set(Calendar.MINUTE, 0);
        cal.set(Calendar.SECOND, 0);
        long startTime = cal.getTimeInMillis();
        long endTime = System.currentTimeMillis();

        List<UsageStats> stats = usm.queryUsageStats(UsageStatsManager.INTERVAL_DAILY, startTime, endTime);
        if (stats != null) {
            for (UsageStats u : stats) {
                long mins = u.getTotalTimeInForeground() / 60000L;
                if (mins > 0) {
                    JSObject item = new JSObject();
                    item.put("packageName", u.getPackageName());
                    item.put("usedMinutes", mins);
                    list.put(item);
                }
            }
        }

        JSObject res = new JSObject();
        res.put("granted", true);
        res.put("apps", list);
        call.resolve(res);
    }

    @PluginMethod
    public void triggerAlarm(PluginCall call) {
        int durationMs = call.getInt("durationMs", 15000);
        handler.post(() -> {
            try {
                stopAlarmInternal();
                Uri alarmUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM);
                if (alarmUri == null) alarmUri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE);

                alarmPlayer = new MediaPlayer();
                alarmPlayer.setDataSource(getContext(), alarmUri);
                alarmPlayer.setAudioAttributes(new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_ALARM)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .build());
                alarmPlayer.setLooping(true);
                alarmPlayer.prepare();
                alarmPlayer.start();

                Vibrator vibrator = (Vibrator) getContext().getSystemService(Context.VIBRATOR_SERVICE);
                if (vibrator != null) {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                        vibrator.vibrate(VibrationEffect.createOneShot(2000, VibrationEffect.DEFAULT_AMPLITUDE));
                    } else {
                        vibrator.vibrate(2000);
                    }
                }

                handler.postDelayed(this::stopAlarmInternal, durationMs);
            } catch (Exception e) {
                e.printStackTrace();
            }
        });
        call.resolve();
    }

    @PluginMethod
    public void stopAlarm(PluginCall call) {
        handler.post(this::stopAlarmInternal);
        call.resolve();
    }

    private void stopAlarmInternal() {
        if (alarmPlayer != null) {
            try {
                if (alarmPlayer.isPlaying()) alarmPlayer.stop();
                alarmPlayer.release();
            } catch (Exception ignored) {}
            alarmPlayer = null;
        }
    }

    @PluginMethod
    public void startChildSentinelService(PluginCall call) {
        String parentName = call.getString("parentName", "Orang Tua");
        SharedPreferences prefs = getContext().getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        prefs.edit().putString(KEY_PARENT_NAME, parentName).apply();

        Intent serviceIntent = new Intent(getContext(), FamSafeBlockerService.class);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            getContext().startForegroundService(serviceIntent);
        } else {
            getContext().startService(serviceIntent);
        }
        call.resolve();
    }

    @PluginMethod
    public void updateLockPolicy(PluginCall call) {
        boolean deviceLocked = Boolean.TRUE.equals(call.getBoolean("deviceLocked", false));
        JSArray packagesArray = call.getArray("lockedPackages", new JSArray());
        Set<String> packages = new HashSet<>();
        for (int i = 0; i < packagesArray.length(); i++) {
            try {
                packages.add(packagesArray.getString(i));
            } catch (Exception ignored) {}
        }

        SharedPreferences prefs = getContext().getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        prefs.edit()
            .putBoolean(KEY_DEVICE_LOCKED, deviceLocked)
            .putStringSet(KEY_LOCKED_PACKAGES, packages)
            .apply();

        call.resolve();
    }

    private boolean hasUsageStatsPermissionInternal(Context ctx) {
        AppOpsManager appOps = (AppOpsManager) ctx.getSystemService(Context.APP_OPS_SERVICE);
        if (appOps == null) return false;
        int mode = appOps.checkOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, android.os.Process.myUid(), ctx.getPackageName());
        return mode == AppOpsManager.MODE_ALLOWED;
    }

    private boolean isNotificationServiceEnabled(Context ctx) {
        String pkgName = ctx.getPackageName();
        final String flat = Settings.Secure.getString(ctx.getContentResolver(), "enabled_notification_listeners");
        if (flat != null && !flat.isEmpty()) {
            final String[] names = flat.split(":");
            for (String name : names) {
                final ComponentName cn = ComponentName.unflattenFromString(name);
                if (cn != null && pkgName.equals(cn.getPackageName())) {
                    return true;
                }
            }
        }
        return false;
    }
}
