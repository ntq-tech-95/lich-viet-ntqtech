package vn.ntqtech.lichviet;

import android.content.Context;
import android.content.SharedPreferences;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Cầu nối đồng bộ tỉnh/thành phố, thời tiết và cấu hình tùy chỉnh giao diện Widget
 * (màu nền, độ trong suốt, bố cục & thành phần hiển thị) từ WebView sang Android Home Screen Widget.
 */
@CapacitorPlugin(name = "WidgetSync")
public class WidgetSyncPlugin extends Plugin {

    @PluginMethod
    public void syncWeather(PluginCall call) {
        String cityName = call.getString("cityName", "Hà Nội");
        String cityIcon = call.getString("cityIcon", "🏡");
        Double lat = call.getDouble("lat", 21.0285);
        Double lon = call.getDouble("lon", 105.8542);
        String weatherText = call.getString("weatherText", "");

        Context context = getContext();
        SharedPreferences prefs = context.getSharedPreferences(
            LichVietWidgetProvider.PREFS_NAME,
            Context.MODE_PRIVATE
        );
        SharedPreferences.Editor editor = prefs.edit()
            .putString(LichVietWidgetProvider.KEY_CITY_NAME, cityName)
            .putString(LichVietWidgetProvider.KEY_CITY_ICON, cityIcon)
            .putString(LichVietWidgetProvider.KEY_LAT, String.valueOf(lat))
            .putString(LichVietWidgetProvider.KEY_LON, String.valueOf(lon));

        if (weatherText != null && !weatherText.isEmpty()) {
            editor.putString(LichVietWidgetProvider.KEY_WEATHER_TEXT, weatherText);
        }
        editor.apply();

        LichVietWidgetProvider.updateAllWidgetsImmediate(context);
        call.resolve();
    }

    @PluginMethod
    public void syncConfig(PluginCall call) {
        String theme = call.getString("theme", "lacquer");
        Integer opacityObj = call.getInt("opacity", 90);
        int opacity = opacityObj != null ? Math.max(0, Math.min(100, opacityObj)) : 90;
        Boolean compactMode = call.getBoolean("compactMode", false);
        Boolean showHeader = call.getBoolean("showHeader", true);
        Boolean showHoangDaoHours = call.getBoolean("showHoangDaoHours", true);
        Boolean showCountdown = call.getBoolean("showCountdown", true);
        Boolean showWeather = call.getBoolean("showWeather", true);
        Boolean showProverb = call.getBoolean("showProverb", true);

        Context context = getContext();
        SharedPreferences prefs = context.getSharedPreferences(
            LichVietWidgetProvider.PREFS_NAME,
            Context.MODE_PRIVATE
        );
        prefs.edit()
            .putString(LichVietWidgetProvider.KEY_THEME, theme)
            .putInt(LichVietWidgetProvider.KEY_OPACITY, opacity)
            .putBoolean(LichVietWidgetProvider.KEY_COMPACT_MODE, Boolean.TRUE.equals(compactMode))
            .putBoolean(LichVietWidgetProvider.KEY_SHOW_HEADER, !Boolean.FALSE.equals(showHeader))
            .putBoolean(LichVietWidgetProvider.KEY_SHOW_HOANG_DAO_HOURS, !Boolean.FALSE.equals(showHoangDaoHours))
            .putBoolean(LichVietWidgetProvider.KEY_SHOW_COUNTDOWN, !Boolean.FALSE.equals(showCountdown))
            .putBoolean(LichVietWidgetProvider.KEY_SHOW_WEATHER, !Boolean.FALSE.equals(showWeather))
            .putBoolean(LichVietWidgetProvider.KEY_SHOW_PROVERB, !Boolean.FALSE.equals(showProverb))
            .apply();

        LichVietWidgetProvider.updateAllWidgetsImmediate(context);
        call.resolve();
    }
}
