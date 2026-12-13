package vn.ntqtech.lichviet;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.util.TypedValue;
import android.view.View;
import android.widget.RemoteViews;

import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Calendar;
import java.util.Locale;
import java.util.TimeZone;

/**
 * Widget màn hình chính Android cho Lịch Việt (NTQ TECH).
 * Hỗ trợ tùy chỉnh màu nền, độ trong suốt (0% - 100%), bật/tắt từng mục,
 * tự nhảy ngày đúng 00:00, dịch ngược tọa độ sang tên tỉnh/huyện và tải thời tiết chuẩn ngày/đêm.
 */
public class LichVietWidgetProvider extends AppWidgetProvider {
    public static final String ACTION_WIDGET_REFRESH = "vn.ntqtech.lichviet.ACTION_WIDGET_REFRESH";
    public static final String ACTION_WIDGET_MIDNIGHT = "vn.ntqtech.lichviet.ACTION_WIDGET_MIDNIGHT";

    public static final String PREFS_NAME = "lich_viet_widget_prefs";
    public static final String KEY_WEATHER_TEXT = "weather_text";
    public static final String KEY_CITY_NAME = "city_name";
    public static final String KEY_CITY_ICON = "city_icon";
    public static final String KEY_LAT = "city_lat";
    public static final String KEY_LON = "city_lon";

    // Khóa tùy chỉnh giao diện & nội dung Widget
    public static final String KEY_THEME = "widget_theme";
    public static final String KEY_OPACITY = "widget_opacity";
    public static final String KEY_COMPACT_MODE = "widget_compact_mode";
    public static final String KEY_SHOW_HEADER = "widget_show_header";
    public static final String KEY_SHOW_HOANG_DAO_HOURS = "widget_show_hoang_dao_hours";
    public static final String KEY_SHOW_COUNTDOWN = "widget_show_countdown";
    public static final String KEY_SHOW_WEATHER = "widget_show_weather";
    public static final String KEY_SHOW_PROVERB = "widget_show_proverb";

    private static final String GEO_IP_URL = "https://get.geojs.io/v1/ip/geo.json";

    @Override
    public void onEnabled(Context context) {
        super.onEnabled(context);
        scheduleMidnightUpdate(context);
    }

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        scheduleMidnightUpdate(context);
        for (int appWidgetId : appWidgetIds) {
            renderWidget(context, appWidgetManager, appWidgetId);
        }
        final PendingResult pendingResult = goAsync();
        fetchWeatherInBackground(context.getApplicationContext(), pendingResult);
    }

    @Override
    public void onAppWidgetOptionsChanged(
        Context context,
        AppWidgetManager appWidgetManager,
        int appWidgetId,
        Bundle newOptions
    ) {
        super.onAppWidgetOptionsChanged(context, appWidgetManager, appWidgetId, newOptions);
        renderWidget(context, appWidgetManager, appWidgetId);
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        String action = intent != null ? intent.getAction() : null;
        if (ACTION_WIDGET_REFRESH.equals(action)
            || ACTION_WIDGET_MIDNIGHT.equals(action)
            || Intent.ACTION_DATE_CHANGED.equals(action)
            || Intent.ACTION_TIME_CHANGED.equals(action)
            || Intent.ACTION_TIMEZONE_CHANGED.equals(action)
            || Intent.ACTION_BOOT_COMPLETED.equals(action)
            || Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)) {
            scheduleMidnightUpdate(context);
            updateAllWidgetsImmediate(context);
            final PendingResult pendingResult = goAsync();
            fetchWeatherInBackground(context.getApplicationContext(), pendingResult);
            return;
        }
        super.onReceive(context, intent);
    }

    /**
     * Đặt lịch làm mới Widget tự động lúc 00:00:05 giờ Việt Nam mỗi ngày
     * để chống bị trễ ngày trên các máy bật tiết kiệm pin (Xiaomi HyperOS / MIUI).
     */
    public static void scheduleMidnightUpdate(Context context) {
        try {
            AlarmManager alarmManager = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
            if (alarmManager == null) return;

            Calendar nextMidnight = Calendar.getInstance(TimeZone.getTimeZone("Asia/Ho_Chi_Minh"));
            nextMidnight.add(Calendar.DAY_OF_YEAR, 1);
            nextMidnight.set(Calendar.HOUR_OF_DAY, 0);
            nextMidnight.set(Calendar.MINUTE, 0);
            nextMidnight.set(Calendar.SECOND, 5);
            nextMidnight.set(Calendar.MILLISECOND, 0);

            Intent intent = new Intent(context, LichVietWidgetProvider.class);
            intent.setAction(ACTION_WIDGET_MIDNIGHT);
            PendingIntent pendingIntent = PendingIntent.getBroadcast(
                context,
                1001,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
            );

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                alarmManager.setAndAllowWhileIdle(
                    AlarmManager.RTC,
                    nextMidnight.getTimeInMillis(),
                    pendingIntent
                );
            } else {
                alarmManager.set(AlarmManager.RTC, nextMidnight.getTimeInMillis(), pendingIntent);
            }
        } catch (Exception ignored) {
            // Bỏ qua nếu thiết bị hạn chế AlarmManager
        }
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
        String theme = prefs.getString(KEY_THEME, "lacquer");
        int opacity = Math.max(0, Math.min(100, prefs.getInt(KEY_OPACITY, 90)));
        boolean compactMode = prefs.getBoolean(KEY_COMPACT_MODE, false);
        boolean showHeader = prefs.getBoolean(KEY_SHOW_HEADER, true);
        boolean showHoangDaoHours = prefs.getBoolean(KEY_SHOW_HOANG_DAO_HOURS, true);
        boolean showCountdown = prefs.getBoolean(KEY_SHOW_COUNTDOWN, true);
        boolean showWeather = prefs.getBoolean(KEY_SHOW_WEATHER, true);
        boolean showProverb = prefs.getBoolean(KEY_SHOW_PROVERB, true);

        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_lich_viet);

        // 1. Áp dụng chủ đề màu nền & độ trong suốt (0..100 -> alpha 0..255)
        views.setImageViewResource(R.id.widget_bg_image, resolveThemeDrawable(theme));
        int alpha255 = (int) Math.round(opacity * 2.55);
        views.setInt(R.id.widget_bg_image, "setImageAlpha", alpha255);

        // 2. Điều chỉnh cỡ chữ số ngày Dương theo chế độ Gọn / Đầy đặn & kích thước khung kéo
        Bundle options = appWidgetManager.getAppWidgetOptions(appWidgetId);
        int minHeightDp = options != null ? options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 140) : 140;
        float solarTextSp;
        if (compactMode || minHeightDp < 130) {
            solarTextSp = 30f;
        } else if (minHeightDp >= 200) {
            solarTextSp = 46f;
        } else {
            solarTextSp = 38f;
        }
        views.setTextViewTextSize(R.id.widget_solar_day, TypedValue.COMPLEX_UNIT_SP, solarTextSp);

        // 3. Nội dung văn bản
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
        views.setTextViewText(R.id.widget_hoang_dao_hours, snap.hoangDaoHoursLabel);
        views.setTextViewText(R.id.widget_countdown, snap.countdownLabel);
        views.setTextViewText(R.id.widget_proverb, snap.proverb);

        // Nếu người dùng chỉnh nền rất trong suốt (< 30%), đổi hộp tục ngữ sang kính tối chữ sáng cho đồng bộ
        if (opacity < 30) {
            views.setInt(R.id.widget_proverb, "setBackgroundResource", R.drawable.widget_quote_bg_dark);
            views.setTextColor(R.id.widget_proverb, Color.parseColor("#FEF3C7"));
        } else {
            views.setInt(R.id.widget_proverb, "setBackgroundResource", R.drawable.widget_quote_bg);
            views.setTextColor(R.id.widget_proverb, Color.parseColor("#7F1D1D"));
        }

        // 4. Bật/tắt các thành phần theo tùy chỉnh người dùng
        views.setViewVisibility(R.id.widget_header_row, showHeader ? View.VISIBLE : View.GONE);
        views.setViewVisibility(R.id.widget_weather, showWeather ? View.VISIBLE : View.GONE);
        views.setViewVisibility(
            R.id.widget_extra_row,
            (showHoangDaoHours || showCountdown) ? View.VISIBLE : View.GONE
        );
        views.setViewVisibility(
            R.id.widget_hoang_dao_hours,
            showHoangDaoHours ? View.VISIBLE : View.GONE
        );
        views.setViewVisibility(
            R.id.widget_countdown,
            showCountdown ? View.VISIBLE : View.GONE
        );
        views.setViewVisibility(R.id.widget_proverb, showProverb ? View.VISIBLE : View.GONE);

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

    private static int resolveThemeDrawable(String theme) {
        if ("jade".equals(theme)) return R.drawable.widget_bg_jade;
        if ("midnight".equals(theme)) return R.drawable.widget_bg_midnight;
        if ("glass".equals(theme)) return R.drawable.widget_bg_glass;
        return R.drawable.widget_bg_lacquer;
    }

    private static boolean isGenericCityLabel(String name) {
        if (name == null || name.trim().isEmpty()) return true;
        String lower = name.toLowerCase(Locale.ROOT).trim();
        return lower.equals("vị trí hiện tại")
            || lower.equals("vi tri hien tai")
            || lower.equals("việt nam")
            || lower.equals("viet nam");
    }

    private static String reverseGeocodeCity(double lat, double lon) {
        try {
            String url = String.format(
                Locale.US,
                "https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=%.4f&longitude=%.4f&localityLanguage=vi",
                lat,
                lon
            );
            String body = httpGet(url);
            if (body == null) return null;
            JSONObject obj = new JSONObject(body);
            String locality = cleanAdminPrefix(obj.optString("locality", ""));
            String city = cleanAdminPrefix(obj.optString("city", ""));
            String province = cleanAdminPrefix(obj.optString("principalSubdivision", ""));

            String primary = !city.isEmpty() ? city : province;
            if (primary.isEmpty()) primary = locality;
            if (primary.isEmpty()) return null;

            if (!locality.isEmpty()
                && !locality.equalsIgnoreCase(primary)
                && !primary.toLowerCase(Locale.ROOT).contains(locality.toLowerCase(Locale.ROOT))) {
                return locality + ", " + primary;
            }
            return primary;
        } catch (Exception ignored) {
            return null;
        }
    }

    private static String cleanAdminPrefix(String raw) {
        if (raw == null) return "";
        return raw.replaceFirst("(?i)^(Thành phố|Tỉnh|Quận|Huyện|Thị xã)\\s+", "").trim();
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

                if (latStr != null && lonStr != null) {
                    lat = Double.parseDouble(latStr);
                    lon = Double.parseDouble(lonStr);
                    if (isGenericCityLabel(cityName)) {
                        String resolved = reverseGeocodeCity(lat, lon);
                        if (resolved != null && !resolved.isEmpty()) {
                            cityName = resolved;
                            cityIcon = resolveCityIcon(cityName);
                            prefs.edit()
                                .putString(KEY_CITY_NAME, cityName)
                                .putString(KEY_CITY_ICON, cityIcon)
                                .apply();
                        }
                    }
                    if (cityIcon == null || "🏡".equals(cityIcon)) {
                        cityIcon = resolveCityIcon(cityName);
                    }
                } else {
                    String geoJson = httpGet(GEO_IP_URL);
                    if (geoJson != null) {
                        JSONObject geo = new JSONObject(geoJson);
                        double dLat = geo.optDouble("latitude", Double.NaN);
                        double dLon = geo.optDouble("longitude", Double.NaN);
                        if (!Double.isNaN(dLat) && !Double.isNaN(dLon)) {
                            lat = dLat;
                            lon = dLon;
                            String rev = reverseGeocodeCity(lat, lon);
                            String detectedCity = (rev != null && !rev.isEmpty())
                                ? rev
                                : geo.optString("city", geo.optString("region", "Hà Nội"));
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
                }

                if (isGenericCityLabel(cityName)) {
                    cityName = "Hà Nội";
                    cityIcon = "🏛️";
                }

                String weatherUrl = String.format(
                    Locale.US,
                    "https://api.open-meteo.com/v1/forecast?latitude=%.4f&longitude=%.4f"
                        + "&current=temperature_2m,relative_humidity_2m,is_day,weather_code"
                        + "&models=best_match&timezone=Asia%%2FHo_Chi_Minh",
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
                    boolean isDay = current.optInt("is_day", 1) != 0;
                    String weatherText = formatWeatherLine(code, isDay, temp, humidity, cityIcon, cityName);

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
            conn.setRequestProperty("User-Agent", "LichViet-NTQTECH-AndroidWidget/2.5");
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
        if (lower.contains("ho chi minh") || lower.contains("hồ chí minh") || lower.contains("saigon") || lower.contains("sài gòn")) return "🏙️";
        if (lower.contains("da nang") || lower.contains("đà nẵng")) return "🌉";
        if (lower.contains("hai phong") || lower.contains("hải phòng")) return "⚓";
        if (lower.contains("can tho") || lower.contains("cần thơ")) return "🛶";
        if (lower.contains("hue") || lower.contains("huế")) return "🏯";
        if (lower.contains("nha trang") || lower.contains("khánh hòa") || lower.contains("vũng tàu") || lower.contains("phan thiết") || lower.contains("bình thuận")) return "🏖️";
        if (lower.contains("da lat") || lower.contains("đà lạt") || lower.contains("lâm đồng")) return "🌲";
        if (lower.contains("ha long") || lower.contains("hạ long") || lower.contains("quảng ninh") || lower.contains("ninh bình")) return "⛰️";
        if (lower.contains("buon ma thuot") || lower.contains("buôn ma thuột") || lower.contains("đắk lắk") || lower.contains("gia lai")) return "☕";
        if (lower.contains("phu quoc") || lower.contains("phú quốc") || lower.contains("kiên giang")) return "🏝️";
        if (lower.contains("vinh") || lower.contains("nghệ an") || lower.contains("nghe an") || lower.contains("đồng tháp")) return "🪷";
        if (lower.contains("lào cai") || lower.contains("sa pa") || lower.contains("hà giang") || lower.contains("sơn la") || lower.contains("điện biên")) return "🏔️";
        if (lower.contains("thanh hóa") || lower.contains("thái bình") || lower.contains("nam định") || lower.contains("hải dương") || lower.contains("long an")) return "🌾";
        if (lower.contains("bắc ninh") || lower.contains("bạc liêu")) return "🎶";
        if (lower.contains("hội an") || lower.contains("quảng nam") || lower.contains("hưng yên")) return "🏮";
        if (lower.contains("bến tre")) return "🥥";
        return "🏡";
    }

    private static String formatWeatherLine(int code, boolean isDay, int temp, int humidity, String cityIcon, String cityName) {
        String icon;
        String desc;
        if (code == 0) {
            icon = isDay ? "☀️" : "🌙";
            desc = isDay ? "Nắng đẹp" : "Trời quang";
        } else if (code == 1) {
            icon = isDay ? "🌤️" : "🌙";
            desc = "Ít mây";
        } else if (code == 2) {
            icon = isDay ? "⛅" : "☁️";
            desc = "Có mây";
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
            icon = isDay ? "🌤️" : "🌙";
            desc = "Ôn hòa";
        }
        String humPart = humidity > 0 ? (" · 💧" + humidity + "%") : "";
        return icon + " " + temp + "°C " + desc + humPart + " · " + cityIcon + " " + cityName;
    }
}
