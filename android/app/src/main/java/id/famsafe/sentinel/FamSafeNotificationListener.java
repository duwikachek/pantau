package id.famsafe.sentinel;

import android.app.Notification;
import android.content.Intent;
import android.os.Bundle;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;

import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

public class FamSafeNotificationListener extends NotificationListenerService {
    private static final Set<String> MONITORED_PACKAGES = new HashSet<>(Arrays.asList(
        "com.whatsapp",
        "com.instagram.android",
        "com.zhiliaoapp.musically",
        "com.ss.android.ugc.trill",
        "com.facebook.orca",
        "com.facebook.katana",
        "org.telegram.messenger"
    ));

    @Override
    public void onNotificationPosted(StatusBarNotification sbn) {
        if (sbn == null) return;
        String pkg = sbn.getPackageName();
        if (!MONITORED_PACKAGES.contains(pkg)) return;

        Bundle extras = sbn.getNotification().extras;
        if (extras == null) return;

        CharSequence titleCs = extras.getCharSequence(Notification.EXTRA_TITLE);
        CharSequence textCs = extras.getCharSequence(Notification.EXTRA_TEXT);
        String title = titleCs != null ? titleCs.toString() : "";
        String text = textCs != null ? textCs.toString() : "";

        if (text.isEmpty()) return;

        Intent intent = new Intent(FamSafeNativePlugin.ACTION_NOTIFICATION_CAPTURED);
        intent.setPackage(getPackageName());
        intent.putExtra("packageName", pkg);
        intent.putExtra("appName", resolveAppLabel(pkg));
        intent.putExtra("title", title);
        intent.putExtra("text", text);
        intent.putExtra("timestamp", sbn.getPostTime());
        sendBroadcast(intent);
    }

    private String resolveAppLabel(String pkg) {
        if (pkg.contains("whatsapp")) return "WhatsApp";
        if (pkg.contains("instagram")) return "Instagram DM";
        if (pkg.contains("musically") || pkg.contains("trill")) return "TikTok";
        if (pkg.contains("orca")) return "Messenger";
        if (pkg.contains("katana")) return "Facebook";
        if (pkg.contains("telegram")) return "Telegram";
        return pkg;
    }
}
