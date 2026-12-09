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
import java.util.Locale;

/**
 * Widget màn hình chính Android cho Lịch Việt (NTQ TECH).
 * Hiển thị trực tiếp Dương lịch, Âm lịch, Con giáp, Pha trăng, Hoàng Đạo,
 * Thời tiết kèm biểu tượng vùng miền nơi ở và Ca dao / Tục ngữ Việt Nam mỗi ngày.
 */
public class LichVietWidgetProvider extends AppWidgetProvider {
    public static final String ACTION_WIDGET_REFRESH = "vn.ntqtech.lichviet.ACTION_WIDGET_REFRESH";
    public static final String PREFS_NAME = "lich_viet_widget_prefs";
    public static final String KEY_WEATHER_TEXT = "weather_text";
    public static final String KEY_CITY_NAME = "city_name";
    public static final String KEY_CITY_ICON = "city_icon";
    public static final String KEY_LAT = "city_lat";
    public static final String KEY_LON = "city_lon";

    private static final String GEO_IP_URL = "https://get.geojs.io/v1/ip/geo.json";

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            renderWidget(context, appWidgetManager, appWidgetId);
        }
        // Dùng goAsync() để Android giữ tiến trình sống cho đến khi tải xong thời tiết
        final PendingResult pendingResult = goAsync();
        fetchWeatherInBackground(context.getApplicationContext(), pendingResult);
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        String action = intent != null ? intent.getAction() : null;
        if (ACTION_WIDGET_REFRESH.equals(action)
            || Intent.ACTION_DATE_CHANGED.equals(action)
            || Intent.ACTION_TIME_CHANGED.equals(action)
            || Intent.ACTION_TIMEZONE_CHANGED.equals(action)
            || Intent.ACTION_BOOT_COMPLETED.equals(action)) {
            updateAllWidgetsImmediate(context);
            final PendingResult pendingResult = goAsync();
            fetchWeatherInBackground(context.getApplicationContext(), pendingResult);
            return;
        }
        super.onReceive(context, intent);
    }

    public static void updateAllWidgetsImmediate(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        ComponentName cn = new ComponentName(context, LichVietWidgetProvider.class);
        int[] ids = manager.getAppWidgetIds(cn);
        if (ids != null) {
            for (int id : ids) {
                renderWidget(context, manager, id);
            }
        }
    }

    static void renderWidget(Context context, AppWidgetManager appWidgetManager, int appWidgetId) {
        LunarWidgetEngine.WidgetDaySnapshot snap = LunarWidgetEngine.getTodaySnapshot();
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        String cachedWeather = prefs.getString(KEY_WEATHER_TEXT, "🌤️ Đang tải thời tiết khu vực...");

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
            snap.zodiacIcon + " " + snap.yearCanChi + " · " + snap.dayCanChi
        );
        views.setTextViewText(R.id.widget_weather, cachedWeather);
        views.setTextViewText(R.id.widget_proverb, snap.proverb);

        // Chạm thân widget -> mở app
        Intent openAppIntent = new Intent(context, MainActivity.class);
        openAppIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent openPending = PendingIntent.getActivity(
            context,
            0,
            openAppIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.widget_root, openPending);

        // Chạm dòng thời tiết -> làm mới thời tiết ngay lập tức
        Intent refreshIntent = new Intent(context, LichVietWidgetProvider.class);
        refreshIntent.setAction(ACTION_WIDGET_REFRESH);
        PendingIntent refreshPending = PendingIntent.getBroadcast(
            context,
            1,
            refreshIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.widget_weather, refreshPending);

        appWidgetManager.updateAppWidget(appWidgetId, views);
    }

    private static void fetchWeatherInBackground(final Context appContext, final PendingResult pendingResult) {
        new Thread(() -> {
            try {
                SharedPreferences prefs = appContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
                String cityName = prefs.getString(KEY_CITY_NAME, null);
                String cityIcon = prefs.getString(KEY_CITY_ICON, null);
                String latStr = prefs.getString(KEY_LAT, null);
                String lonStr = prefs.getString(KEY_LON, null);

                double lat = 21.0285;
                double lon = 105.8542;

                if (latStr != null && lonStr != null && cityName != null) {
                    lat = Double.parseDouble(latStr);
                    lon = Double.parseDouble(lonStr);
                    if (cityIcon == null) cityIcon = resolveCityIcon(cityName);
                } else {
                    // Tự động nhận diện tỉnh/thành phố theo IP để hiện ngay đúng nơi ở + biểu tượng
                    String geoJson = httpGet(GEO_IP_URL);
                    if (geoJson != null) {
                        JSONObject geo = new JSONObject(geoJson);
                        String detectedCity = geo.optString("city", "");
                        if (detectedCity.isEmpty()) detectedCity = geo.optString("region", "Hà Nội");
                        double dLat = geo.optDouble("latitude", Double.NaN);
                        double dLon = geo.optDouble("longitude", Double.NaN);
                        if (!Double.isNaN(dLat) && !Double.isNaN(dLon)) {
                            lat = dLat;
                            lon = dLon;
                            cityName = detectedCity;
                            cityIcon = resolveCityIcon(detectedCity);
                            prefs.edit()
                                .putString(KEY_CITY_NAME, cityName)
                                .putString(KEY_CITY_ICON, cityIcon)
                                .putString(KEY_LAT, String.valueOf(lat))
                                .putString(KEY_LON, String.valueOf(lon))
                                .apply();
                        }
                    }
                    if (cityName == null) {
                        cityName = "Hà Nội";
                        cityIcon = "🏛️";
                    }
                }

                String weatherUrl = String.format(
                    Locale.US,
                    "https://api.open-meteo.com/v1/forecast?latitude=%.4f&longitude=%.4f"
                        + "&current=temperature_2m,relative_humidity_2m,weather_code&timezone=Asia%%2FHo_Chi_Minh",
                    lat,
                    lon
                );

                String body = httpGet(weatherUrl);
                if (body != null) {
                    JSONObject root = new JSONObject(body);
                    JSONObject current = root.getJSONObject("current");
                    int temp = (int) Math.round(current.getDouble("temperature_2m"));
                    int humidity = (int) Math.round(current.optDouble("relative_humidity_2m", 0));
                    int code = current.getInt("weather_code");
                    String weatherText = formatWeatherLine(code, temp, humidity, cityIcon, cityName);

                    prefs.edit()
                        .putString(KEY_WEATHER_TEXT, weatherText)
                        .apply();

                    updateAllWidgetsImmediate(appContext);
                }
            } catch (Exception ignored) {
                // Giữ dữ liệu cache khi không có kết nối mạng
            } finally {
                if (pendingResult != null) {
                    pendingResult.finish();
                }
            }
        }).start();
    }

    private static String httpGet(String urlStr) {
        HttpURLConnection conn = null;
        try {
            conn = (HttpURLConnection) new URL(urlStr).openConnection();
            conn.setConnectTimeout(6000);
            conn.setReadTimeout(6000);
            conn.setRequestMethod("GET");
            conn.setRequestProperty("User-Agent", "LichViet-NTQTECH-AndroidWidget/2.4");
            if (conn.getResponseCode() != 200) return null;

            BufferedReader reader = new BufferedReader(new InputStreamReader(conn.getInputStream()));
            StringBuilder sb = new StringBuilder();
            String line;
            while ((line = reader.readLine()) != null) {
                sb.append(line);
            }
            reader.close();
            return sb.toString();
        } catch (Exception e) {
            return null;
        } finally {
            if (conn != null) conn.disconnect();
        }
    }

    private static String resolveCityIcon(String cityName) {
        if (cityName == null) return "🏡";
        String lower = cityName.toLowerCase(Locale.ROOT);
        if (lower.contains("ha noi") || lower.contains("hanoi") || lower.contains("hà nội")) return "🏛️";
        if (lower.contains("ho chi minh") || lower.contains("hồ chí minh") || lower.contains("saigon")) return "🏙️";
        if (lower.contains("da nang") || lower.contains("đà nẵng")) return "🌉";
        if (lower.contains("hai phong") || lower.contains("hải phòng")) return "⚓";
        if (lower.contains("can tho") || lower.contains("cần thơ")) return "🛶";
        if (lower.contains("hue") || lower.contains("huế")) return "🏯";
        if (lower.contains("nha trang") || lower.contains("vung tau") || lower.contains("vũng tàu")) return "🏖️";
        if (lower.contains("da lat") || lower.contains("đà lạt")) return "🌲";
        if (lower.contains("ha long") || lower.contains("hạ long")) return "⛰️";
        if (lower.contains("buon ma thuot") || lower.contains("buôn ma thuột")) return "☕";
        if (lower.contains("phu quoc") || lower.contains("phú quốc")) return "🏝️";
        if (lower.contains("vinh") || lower.contains("nghe an")) return "🪷";
        return "🏡";
    }

    private static String formatWeatherLine(int code, int temp, int humidity, String cityIcon, String cityName) {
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
        String humPart = humidity > 0 ? (" · 💧" + humidity + "%") : "";
        return icon + " " + temp + "°C " + desc + humPart + " · " + cityIcon + " " + cityName;
    }
}
