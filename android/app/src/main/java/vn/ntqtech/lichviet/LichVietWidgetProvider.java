package vn.ntqtech.lichviet;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;

/**
 * Widget màn hình chính Android cho Lịch Việt (NTQ TECH).
 * Hiển thị Dương lịch, Âm lịch, Con giáp, Pha trăng, Hoàng Đạo và Tục ngữ Việt Nam mỗi ngày.
 */
public class LichVietWidgetProvider extends AppWidgetProvider {

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            updateWidget(context, appWidgetManager, appWidgetId);
        }
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        String action = intent != null ? intent.getAction() : null;
        if (Intent.ACTION_DATE_CHANGED.equals(action)
            || Intent.ACTION_TIME_CHANGED.equals(action)
            || Intent.ACTION_TIMEZONE_CHANGED.equals(action)
            || Intent.ACTION_BOOT_COMPLETED.equals(action)) {
            AppWidgetManager manager = AppWidgetManager.getInstance(context);
            ComponentName cn = new ComponentName(context, LichVietWidgetProvider.class);
            int[] ids = manager.getAppWidgetIds(cn);
            if (ids != null && ids.length > 0) {
                onUpdate(context, manager, ids);
            }
        }
    }

    static void updateWidget(Context context, AppWidgetManager appWidgetManager, int appWidgetId) {
        LunarWidgetEngine.WidgetDaySnapshot snap = LunarWidgetEngine.getTodaySnapshot();
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_lich_viet);

        views.setTextViewText(
            R.id.widget_header_month,
            "🏮 LỊCH VIỆT · THÁNG " + snap.solarMonth + " / " + snap.solarYear
        );
        views.setTextViewText(
            R.id.widget_hoang_dao,
            snap.isHoangDao ? "✨ Hoàng Đạo" : "☁️ Hắc Đạo"
        );
        views.setTextViewText(R.id.widget_solar_day, String.valueOf(snap.solarDay));
        views.setTextViewText(R.id.widget_weekday, snap.weekday);
        views.setTextViewText(
            R.id.widget_lunar_day,
            snap.moonIcon + " " + snap.lunarDay + " ÂL"
        );
        views.setTextViewText(R.id.widget_lunar_month, snap.lunarMonthLabel);
        views.setTextViewText(
            R.id.widget_canchi,
            snap.zodiacIcon + " " + snap.yearCanChi + " · Ngày " + snap.dayCanChi
        );
        views.setTextViewText(R.id.widget_proverb, snap.proverb);

        Intent openAppIntent = new Intent(context, MainActivity.class);
        openAppIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pendingIntent = PendingIntent.getActivity(
            context,
            0,
            openAppIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.widget_root, pendingIntent);

        appWidgetManager.updateAppWidget(appWidgetId, views);
    }
}
