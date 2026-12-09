package vn.ntqtech.lichviet;

import java.util.Calendar;
import java.util.TimeZone;

/**
 * Bộ tính Âm lịch Việt Nam chuẩn UTC+7, Can Chi, Hoàng Đạo, Biểu tượng Con giáp & Tục ngữ
 * dùng trực tiếp cho Android Home Screen Widget (100% offline, không cần mở WebView).
 */
public final class LunarWidgetEngine {
    private static final double PI = Math.PI;
    private static final double SYNODIC_MONTH = 29.530588861;
    private static final double J2000_NEW_MOON_JD = 2451550.09766;
    private static final double VIETNAM_TZ = 7.0;

    private static final String[] CAN = {
        "Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"
    };
    private static final String[] CHI = {
        "Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"
    };
    private static final String[] ZODIAC_ICONS = {
        "🐭", "🐮", "🐯", "🐱", "🐲", "🐍", "🐴", "🐐", "🐵", "🐔", "🐶", "🐷"
    };
    private static final String[] WEEKDAYS = {
        "Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"
    };
    private static final String[] LUNAR_MONTH_NAMES = {
        "", "Tháng Giêng", "Tháng Hai", "Tháng Ba", "Tháng Tư", "Tháng Năm", "Tháng Sáu",
        "Tháng Bảy", "Tháng Tám", "Tháng Chín", "Tháng Mười", "Tháng Một", "Tháng Chạp"
    };
    private static final boolean[] STAR_IS_HOANG_DAO = {
        true, true, false, false, true, true, false, true, false, false, true, false
    };

    private static final String[] PROVERBS = {
        "🪷 Có công mài sắt, có ngày nên kim.",
        "🏮 Uống nước nhớ nguồn, ăn quả nhớ kẻ trồng cây.",
        "🌾 Một cây làm chẳng nên non, ba cây chụm lại nên hòn núi cao.",
        "🌸 Lá lành đùm lá rách, lá rách ít đùm lá rách nhiều.",
        "☀️ Lời nói chẳng mất tiền mua, lựa lời mà nói cho vừa lòng nhau.",
        "🎋 Chớ thấy sóng cả mà ngã tay chèo.",
        "⭐ Đi một ngày đàng, học một sàng khôn.",
        "🌊 Nước chảy đá mòn, kiến tha lâu cũng đầy tổ.",
        "🌺 Bầu ơi thương lấy bí cùng, tuy rằng khác giống nhưng chung một giàn.",
        "🧭 Thất bại là mẹ thành công.",
        "🌿 Gần mực thì đen, gần đèn thì sáng.",
        "🕊️ Một điều nhịn, chín điều lành.",
        "🌳 Cây ngay không sợ chết đứng.",
        "🔥 Lửa thử vàng, gian nan thử sức.",
        "💎 Tốt gỗ hơn tốt nước sơn.",
        "🏡 Thuận vợ thuận chồng, tát biển Đông cũng cạn.",
        "🌻 Ở hiền gặp lành, gieo nhân nào gặt quả nấy.",
        "📖 Học ăn, học nói, học gói, học mở.",
        "🌅 Đêm dài lắm mộng, sớm dậy thành công.",
        "🦚 Đói cho sạch, rách cho thơm.",
        "🍀 Tích tiểu thành đại, năng nhặt chặt bị.",
        "⛰️ Có chí thì nên, không thầy đố mày làm nên.",
        "🌙 Đoàn kết là sức mạnh, chia rẽ là suy vong.",
        "🪴 Trăm nghe không bằng một thấy, trăm thấy không bằng một làm.",
        "🎐 Thương người như thể thương thân.",
        "🌟 Một nụ cười bằng mười thang thuốc bổ.",
        "🕊️ Dĩ hòa vi quý — Lấy hòa thuận làm điều quý nhất.",
        "🪷 Gần bùn mà chẳng hôi tanh mùi bùn.",
        "🌾 Tay làm hàm nhai, tay quai miệng trễ.",
        "🏮 Tâm an vạn sự an, gia hòa vạn sự hưng.",
        "🌈 Sau cơn mưa trời lại sáng.",
        "🦋 Mỗi ngày chọn một niềm vui, chọn tới chọn lui lại cười suốt ngày.",
        "🎯 Chậm mà chắc, đi từng bước vững vàng sẽ tới đích.",
        "🌿 Sức khỏe là vàng, bình an là phúc.",
        "🔥 Việc hôm nay chớ để ngày mai.",
        "🌸 Khéo ăn thì no, khéo co thì ấm."
    };

    public static final class WidgetDaySnapshot {
        public final int solarDay;
        public final int solarMonth;
        public final int solarYear;
        public final String weekday;
        public final int lunarDay;
        public final String lunarMonthLabel;
        public final String yearCanChi;
        public final String dayCanChi;
        public final String zodiacIcon;
        public final String moonIcon;
        public final boolean isHoangDao;
        public final String proverb;

        WidgetDaySnapshot(
            int solarDay, int solarMonth, int solarYear, String weekday,
            int lunarDay, String lunarMonthLabel, String yearCanChi, String dayCanChi,
            String zodiacIcon, String moonIcon, boolean isHoangDao, String proverb
        ) {
            this.solarDay = solarDay;
            this.solarMonth = solarMonth;
            this.solarYear = solarYear;
            this.weekday = weekday;
            this.lunarDay = lunarDay;
            this.lunarMonthLabel = lunarMonthLabel;
            this.yearCanChi = yearCanChi;
            this.dayCanChi = dayCanChi;
            this.zodiacIcon = zodiacIcon;
            this.moonIcon = moonIcon;
            this.isHoangDao = isHoangDao;
            this.proverb = proverb;
        }
    }

    private LunarWidgetEngine() {}

    public static WidgetDaySnapshot getTodaySnapshot() {
        Calendar cal = Calendar.getInstance(TimeZone.getTimeZone("Asia/Ho_Chi_Minh"));
        int dd = cal.get(Calendar.DAY_OF_MONTH);
        int mm = cal.get(Calendar.MONTH) + 1;
        int yy = cal.get(Calendar.YEAR);

        int jd = jdFromDate(dd, mm, yy);
        int[] lunar = convertSolar2Lunar(dd, mm, yy);
        int lDay = lunar[0];
        int lMonth = lunar[1];
        int lYear = lunar[2];
        boolean isLeap = lunar[3] == 1;

        int weekdayIdx = (jd + 1) % 7;
        int yearCan = ((lYear + 6) % 10 + 10) % 10;
        int yearChi = ((lYear + 8) % 12 + 12) % 12;
        int dayCan = ((jd + 9) % 10 + 10) % 10;
        int dayChi = ((jd + 1) % 12 + 12) % 12;

        int thanhLongStart = ((lMonth - 1) % 6) * 2;
        int starIdx = (dayChi - thanhLongStart + 12) % 12;
        boolean isHoangDao = STAR_IS_HOANG_DAO[starIdx];

        String monthBase = (lMonth >= 1 && lMonth <= 12) ? LUNAR_MONTH_NAMES[lMonth] : ("Tháng " + lMonth);
        String monthLabel = isLeap ? (monthBase + " (Nhuận)") : monthBase;

        String moonIcon = getMoonPhaseEmoji(lDay);
        int proverbIdx = ((jd % PROVERBS.length) + PROVERBS.length) % PROVERBS.length;

        return new WidgetDaySnapshot(
            dd,
            mm,
            yy,
            WEEKDAYS[weekdayIdx],
            lDay,
            monthLabel,
            CAN[yearCan] + " " + CHI[yearChi],
            CAN[dayCan] + " " + CHI[dayChi],
            ZODIAC_ICONS[yearChi],
            moonIcon,
            isHoangDao,
            PROVERBS[proverbIdx]
        );
    }

    private static String getMoonPhaseEmoji(int lunarDay) {
        if (lunarDay == 1 || lunarDay >= 29) return "🌑";
        if (lunarDay <= 6) return "🌒";
        if (lunarDay <= 9) return "🌓";
        if (lunarDay <= 13) return "🌔";
        if (lunarDay <= 16) return "🌕";
        if (lunarDay <= 20) return "🌖";
        if (lunarDay <= 24) return "🌗";
        return "🌘";
    }

    private static int jdFromDate(int dd, int mm, int yy) {
        int a = (14 - mm) / 12;
        int y = yy + 4800 - a;
        int m = mm + 12 * a - 3;
        int jd = dd + (153 * m + 2) / 5 + 365 * y + y / 4 - y / 100 + y / 400 - 32045;
        if (jd < 2299161) {
            jd = dd + (153 * m + 2) / 5 + 365 * y + y / 4 - 32083;
        }
        return jd;
    }

    private static double deltaTSeconds(double year) {
        if (year >= 2005 && year < 2050) {
            double t = year - 2000;
            return 62.92 + 0.32217 * t + 0.005589 * t * t;
        }
        double u = (year - 1820) / 100.0;
        return -20 + 32 * u * u;
    }

    private static double newMoon(int k) {
        double T = k / 1236.85;
        double T2 = T * T;
        double T3 = T2 * T;
        double dr = PI / 180.0;

        double jde = J2000_NEW_MOON_JD + SYNODIC_MONTH * k + 0.00015437 * T2 - 0.000000150 * T3;
        double E = 1 - 0.002516 * T - 0.0000074 * T2;
        double M = (2.5534 + 29.10535670 * k - 0.0000014 * T2 - 0.00000011 * T3) * dr;
        double Mpr = (201.5643 + 385.81693528 * k + 0.0107582 * T2 + 0.00001238 * T3) * dr;
        double F = (160.7108 + 390.67050284 * k - 0.0016118 * T2 - 0.00000227 * T3) * dr;
        double Omega = (124.7746 - 1.56375588 * k + 0.0020672 * T2) * dr;

        double corr =
            -0.40720 * Math.sin(Mpr)
            + 0.17241 * E * Math.sin(M)
            + 0.01608 * Math.sin(2 * Mpr)
            + 0.01039 * Math.sin(2 * F)
            + 0.00739 * E * Math.sin(Mpr - M)
            - 0.00514 * E * Math.sin(Mpr + M)
            + 0.00208 * E * E * Math.sin(2 * M)
            - 0.00111 * Math.sin(Mpr - 2 * F)
            - 0.00057 * Math.sin(Mpr + 2 * F)
            + 0.00056 * E * Math.sin(2 * Mpr + M)
            - 0.00042 * Math.sin(3 * Mpr)
            + 0.00042 * E * Math.sin(M + 2 * F)
            + 0.00038 * E * Math.sin(M - 2 * F)
            - 0.00024 * E * Math.sin(2 * Mpr - M)
            - 0.00017 * Math.sin(Omega);

        double approxYear = 2000.0 + k / 12.3685;
        return jde + corr - deltaTSeconds(approxYear) / 86400.0;
    }

    private static int getNewMoonDay(int k) {
        return (int) Math.floor(newMoon(k) + 0.5 + VIETNAM_TZ / 24.0);
    }

    private static int getSunLongitude(int dayNumber) {
        double jdn = dayNumber - 0.5 - VIETNAM_TZ / 24.0;
        double approxYear = 2000.0 + (jdn - 2451545.0) / 365.25;
        double jde = jdn + deltaTSeconds(approxYear) / 86400.0;
        double T = (jde - 2451545.0) / 36525.0;
        double T2 = T * T;
        double dr = PI / 180.0;
        double M = 357.52911 + 35999.05029 * T - 0.0001537 * T2;
        double L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T2;
        double DL = (1.914602 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M)
            + (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M)
            + 0.000289 * Math.sin(dr * 3 * M);
        double omega = 125.04 - 1934.136 * T;
        double lambda = L0 + DL - 0.00569 - 0.00478 * Math.sin(omega * dr);
        lambda = lambda - 360.0 * Math.floor(lambda / 360.0);
        if (lambda < 0) lambda += 360.0;
        return (int) Math.floor(lambda / 30.0);
    }

    private static int getLunarMonth11(int yy) {
        int dec31 = jdFromDate(31, 12, yy);
        int k = (int) Math.floor((dec31 - J2000_NEW_MOON_JD) / SYNODIC_MONTH);
        int nm = getNewMoonDay(k);
        while (nm > dec31) {
            k -= 1;
            nm = getNewMoonDay(k);
        }
        while (getNewMoonDay(k + 1) <= dec31) {
            k += 1;
            nm = getNewMoonDay(k);
        }
        if (getSunLongitude(nm) >= 9) {
            nm = getNewMoonDay(k - 1);
        }
        return nm;
    }

    private static int getLeapMonthOffset(int a11) {
        int k = (int) Math.round((a11 - J2000_NEW_MOON_JD) / SYNODIC_MONTH);
        int last;
        int i = 1;
        int arc = getSunLongitude(getNewMoonDay(k + i));
        do {
            last = arc;
            i++;
            arc = getSunLongitude(getNewMoonDay(k + i));
        } while (arc != last && i < 14);
        return i - 1;
    }

    private static int[] convertSolar2Lunar(int dd, int mm, int yy) {
        int dayNumber = jdFromDate(dd, mm, yy);
        int k = (int) Math.floor((dayNumber - J2000_NEW_MOON_JD) / SYNODIC_MONTH);
        while (getNewMoonDay(k + 1) <= dayNumber) k++;
        int monthStart = getNewMoonDay(k);
        while (monthStart > dayNumber) {
            k--;
            monthStart = getNewMoonDay(k);
        }

        int a11 = getLunarMonth11(yy);
        int b11 = a11;
        int lunarYear;
        if (a11 >= monthStart) {
            lunarYear = yy;
            a11 = getLunarMonth11(yy - 1);
        } else {
            lunarYear = yy + 1;
            b11 = getLunarMonth11(yy + 1);
        }

        int lunarDay = dayNumber - monthStart + 1;
        int diff = (monthStart - a11) / 29;
        int lunarLeap = 0;
        int lunarMonth = diff + 11;

        if (b11 - a11 > 365) {
            int leapDiff = getLeapMonthOffset(a11);
            if (diff >= leapDiff) {
                lunarMonth = diff + 10;
                if (diff == leapDiff) lunarLeap = 1;
            }
        }
        if (lunarMonth > 12) lunarMonth -= 12;
        if (lunarMonth >= 11 && diff < 4) lunarYear -= 1;

        return new int[]{lunarDay, lunarMonth, lunarYear, lunarLeap};
    }
}
