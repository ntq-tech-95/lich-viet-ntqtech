package vn.ntqtech.lichviet;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;

import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;

/**
 * Widget màn hình chính Android cho Lịch Việt (NTQ TECH).
 * Hiển thị Dương lịch, Âm lịch, Con giáp, Pha trăng, Hoàng Đạo, Thời tiết và Tục ngữ Việt Nam.
 */
public class LichVietWidgetProvider extends AppWidgetProvider {
    private static final String PREFS_NAME = "lich_viet_widget_prefs";
    private static final String KEY_WEATHER_TEXT = "weather_text";
    private static final String WEATHER_API_URL =
        "https://api.open-meteo.com/v1/forecast?latitude=21.0285&longitude=105.8542"
            + "&current=temperature_2m,weather_code&timezone=Asia%2FHo_Chi_Minh";

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            updateWidget(context, appWidgetManager, appWidgetId);
        }
        fetchWeatherAsync(context.getApplicationContext());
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
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        String cachedWeather = prefs.getString(KEY_WEATHER_TEXT, "🌤️ Việt Nam · Bấm mở xem thời tiết");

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
        views.setTextViewText(R.id.widget_weather, cachedWeather);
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

    private static void fetchWeatherAsync(final Context appContext) {
        new Thread(() -> {
            HttpURLConnection conn = null;
            try {
                conn = (HttpURLConnection) new URL(WEATHER_API_URL).openConnection();
                conn.setConnectTimeout(4000);
                conn.setReadTimeout(4000);
                conn.setRequestMethod("GET");
                if (conn.getResponseCode() != 200) return;

                BufferedReader reader = new BufferedReader(new InputStreamReader(conn.getInputStream()));
                StringBuilder sb = new StringBuilder();
                String line;
                while ((line = reader.readLine()) != null) {
                    sb.append(line);
                }
                reader.close();

                JSONObject root = new JSONObject(sb.toString());
                JSONObject current = root.getJSONObject("current");
                int temp = (int) Math.round(current.getDouble("temperature_2m"));
                int code = current.getInt("weather_code");
                String weatherText = mapWeatherLabel(code, temp);

                appContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
                    .edit()
                    .putString(KEY_WEATHER_TEXT, weatherText)
                    .apply();

                AppWidgetManager manager = AppWidgetManager.getInstance(appContext);
                ComponentName cn = new ComponentName(appContext, LichVietWidgetProvider.class);
                int[] ids = manager.getAppWidgetIds(cn);
                if (ids != null) {
                    for (int id : ids) {
                        updateWidget(appContext, manager, id);
                    }
                }
            } catch (Exception ignored) {
                // Giữ dữ liệu cache khi không có mạng
            } finally {
                if (conn != null) conn.disconnect();
            }
        }).start();
    }

    private static String mapWeatherLabel(int code, int temp) {
        String icon;
        String desc;
        if (code == 0) {
            icon = "☀️";
            desc = "Nắng đẹp";
        } else if (code <= 2) {
            icon = "🌤️";
            desc = "Ít mây";
        } else if (code == 3) {
            icon = "☁️";
            desc = "Nhiều mây";
        } else if (code == 45 || code == 48) {
            icon = "🌫️";
            desc = "Sương mù";
        } else if (code >= 51 && code <= 67) {
            icon = "🌧️";
            desc = "Có mưa";
        } else if (code >= 80 && code <= 82) {
            icon = "🌦️";
            desc = "Mưa rào";
        } else if (code >= 95) {
            icon = "⛈️";
            desc = "Mưa dông";
        } else {
            icon = "🌤️";
            desc = "Ôn hòa";
        }
        return icon + " " + temp + "°C · " + desc + " · Hà Nội";
    }
}
