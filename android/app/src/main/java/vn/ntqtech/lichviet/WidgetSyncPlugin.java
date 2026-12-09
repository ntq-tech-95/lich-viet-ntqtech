package vn.ntqtech.lichviet;

import android.content.Context;
import android.content.SharedPreferences;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Cầu nối đồng bộ tỉnh/thành phố & thời tiết hiện tại từ WebView sang Android Home Screen Widget.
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
}
