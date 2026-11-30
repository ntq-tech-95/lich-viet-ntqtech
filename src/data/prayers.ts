export interface PrayerItem {
  id: string;
  title: string;
  occasion: string;
  category: 'hang-thang' | 'gio-chap' | 'tet' | 'khai-truong';
  summary: string;
  content: string;
}

export const VIETNAMESE_PRAYERS: PrayerItem[] = [
  {
    id: 'mung1-ram',
    title: 'Văn khấn Mùng 1 & Ngày Rằm hàng tháng',
    occasion: 'Ngày Sóc (mùng 1) và Ngày Vọng (15 Âm lịch)',
    category: 'hang-thang',
    summary: 'Khấn Thần Linh, Thổ Công và Gia Tiên cầu bình an, tài lộc cho gia đạo.',
    content: `Nam mô A Di Đà Phật! (3 lần)

Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy Hoàng Thiên Hậu Thổ chư vị Tôn thần.
Con kính lạy ngài Đông Trù Tư Mệnh Táo Phủ Thần Quân.
Con kính lạy ngài Bản gia Thổ Địa Long Mạch Tôn thần.
Con kính lạy các ngài Ngũ Phương, Ngũ Thổ, Phúc Đức Chính thần.
Con kính lạy Tổ tiên nội ngoại chư vị Hương linh.

Hôm nay là ngày ... tháng ... năm ... (Âm lịch)
Tín chủ (chúng) con là: ...
Ngụ tại: ...

Nhân ngày Mùng 1 (hoặc Ngày Rằm) tháng ..., tín chủ con thành tâm sửa biện hương hoa, lễ vật, trà quả, thắp nén tâm hương dâng lên trước án.

Cúi xin Chư vị Tôn thần cùng Tổ tiên nội ngoại thương xót tín chủ, giáng lâm trước án, chứng giám lòng thành, thụ hưởng lễ vật. Phù hộ độ trì cho toàn gia chúng con sức khỏe dồi dào, vạn sự hanh thông, làm ăn phát đạt, gia đạo bình an, sở cầu tất ứng, sở nguyện tòng tâm.

Chúng con lễ bạc tâm thành, trước án kính lễ, cúi xin được phù hộ độ trì.

Nam mô A Di Đà Phật! (3 lần)`,
  },
  {
    id: 'ngay-gio',
    title: 'Văn khấn Ngày Giỗ (Giỗ thường / Cát kỵ)',
    occasion: 'Ngày giỗ Ông Bà, Cha Mẹ, Gia Tiên theo Âm lịch',
    category: 'gio-chap',
    summary: 'Tưởng nhớ công ơn sinh thành dưỡng dục và mời hương linh về thụ hưởng lễ cúng.',
    content: `Nam mô A Di Đà Phật! (3 lần)

Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy Đức Đương cảnh Thành hoàng chư vị Đại Vương.
Con kính lạy ngài Đông Trù Tư Mệnh Táo Phủ Thần Quân.
Con kính lạy các ngài Thần linh, Thổ địa cai quản trong xứ này.
Con kính lạy Tổ tiên nội ngoại, chư vị Hương linh.

Hôm nay là ngày ... tháng ... năm ... (Âm lịch)
Chính ngày giỗ của: ... (họ tên người đã khuất)
Tín chủ con là: ... cùng toàn thể gia quyến.
Ngụ tại: ...

Nhân ngày chính kỵ, nhớ công ơn sinh thành dưỡng dục (hoặc công đức tổ tiên), tín chủ con cùng con cháu thành tâm sắm sửa lễ vật, hương hoa, cơm canh, trà quả, kính dâng trước linh sàng.

Kính mời hương linh: ... (họ tên, vai vế)
Cùng các cụ Tổ khảo, Tổ tỷ, Bá thúc huynh đệ, Cô di tỷ muội nội ngoại tộc về chứng giám lòng thành, thụ hưởng lễ vật.

Cúi xin hương linh phù hộ độ trì cho con cháu trong nhà luôn khỏe mạnh, hòa thuận, công việc hanh thông, học hành tấn tới, gia đình an khang thịnh vượng.

Tín chủ lại xin kính mời các vị Tiền chủ, Hậu chủ ngụ trong đất này cùng về thụ hưởng.

Chúng con lễ bạc tâm thành, cúi xin chứng giám.

Nam mô A Di Đà Phật! (3 lần)`,
  },
  {
    id: 'ong-cong-ong-tao',
    title: 'Văn khấn Ông Công Ông Táo (23 tháng Chạp)',
    occasion: 'Ngày 23 tháng Chạp Âm lịch (trước 12 giờ trưa)',
    category: 'tet',
    summary: 'Tiễn Táo Quân chầu Trời, tâu báo việc tốt lành và cầu năm mới ấm no.',
    content: `Nam mô A Di Đà Phật! (3 lần)

Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy ngài Đông Trù Tư Mệnh Táo Phủ Thần Quân.

Tín chủ (chúng) con là: ...
Ngụ tại: ...

Hôm nay là ngày 23 tháng Chạp năm ... (Âm lịch).
Tín chủ chúng con thành tâm sắp sửa hương hoa phẩm vật, xiêm hài áo mũ, cá chép kính dâng Tôn thần. Thắp nén tâm hương tín chủ con thành tâm kính bái.

Kính mời ngài Đông Trù Tư Mệnh Táo Phủ Thần Quân hiển linh trước án, thụ hưởng lễ vật.

Cúi xin Tôn thần gia ân xá tội cho mọi lỗi lầm trong năm qua gia chủ chúng con sai phạm. Xin Tôn thần ban phước lộc, phù hộ toàn gia chúng con già trẻ lớn bé được bình an, mạnh khỏe, may mắn, vạn sự tốt lành.

Kính tiễn Tôn thần lên chầu Ngọc Hoàng Thượng Đế, tâu trình những điều hay lẽ phải, mang phúc đức về cho gia đình.

Chúng con lễ bạc tâm thành, kính lễ cầu xin, mong Tôn thần phù hộ độ trì.

Nam mô A Di Đà Phật! (3 lần)`,
  },
  {
    id: 'giao-thua',
    title: 'Văn khấn Đêm Giao Thừa (Tống cựu nghênh tân)',
    occasion: 'Đêm 29 hoặc 30 tháng Chạp (giờ Tý: 23:00 – 01:00)',
    category: 'tet',
    summary: 'Tiễn quan Hành khiển năm cũ, đón quan Hành khiển năm mới bình an.',
    content: `Nam mô A Di Đà Phật! (3 lần)

Con kính lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy Đức Đương Lai Hạ Sinh Di Lặc Tôn Phật.
Con kính lạy Hoàng Thiên Hậu Thổ chư vị Tôn thần.
Con kính lạy Ngài Cựu niên Đương cai Hành khiển, Hành binh chi thần, Phán quan.
Con kính lạy Ngài Đương niên Thiên quan Hành khiển, Hành binh chi thần, Phán quan năm mới ...
Con kính lạy ngài Bản cảnh Thành Hoàng, Bản xứ Thổ Địa, Bản gia Táo Quân cùng chư vị Tôn thần.

Nay là phút Giao thừa thiêng liêng chuyển giao giữa năm cũ ... và năm mới ...
Tín chủ (chúng) con là: ...
Ngụ tại: ...

Nhân phút giao thừa năm cũ vừa qua, năm mới vừa tới, tam dương khai thái, vạn tượng canh tân. Tín chủ chúng con thành tâm sửa biện hương hoa lễ vật, cúng dâng Phật Thánh, kính tiến Tôn thần, tiễn đưa thần cũ, nghênh đón thần mới.

Cúi xin Chư vị Tôn thần giáng lâm trước án, chứng giám lòng thành, thụ hưởng lễ vật. Nguyện cầu cho gia đình chúng con trong năm mới an khang thịnh vượng, sức khỏe dồi dào, tài lộc hanh thông, mọi sự như ý, tránh xa tai ương.

Chúng con lễ bạc tâm thành, trước án kính lễ, cúi xin được phù hộ độ trì.

Nam mô A Di Đà Phật! (3 lần)`,
  },
  {
    id: 'mung1-tet',
    title: 'Văn khấn Mùng 1 Tết Nguyên Đán (Gia Tiên)',
    occasion: 'Sáng Mùng 1 tháng Giêng Âm lịch',
    category: 'tet',
    summary: 'Kính cáo Tổ Tiên ngày đầu năm mới, cầu phúc lộc và bình an suốt cả năm.',
    content: `Nam mô A Di Đà Phật! (3 lần)

Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy Đức Đương Lai Hạ Sinh Di Lặc Tôn Phật.
Con kính lạy Phật Trời, Hoàng Thiên Hậu Thổ chư vị Tôn thần.
Con kính lạy Tổ tiên nội ngoại, chư vị Hương linh.

Hôm nay là ngày Mùng 1 tháng Giêng năm ... (Âm lịch) — Ngày Tết Nguyên Đán đầu xuân.
Tín chủ (chúng) con là: ...
Ngụ tại: ...

Nhân tiết Nguyên Đán đầu năm, đất trời giao hòa, xuân sang rạng rỡ. Tín chủ chúng con thành tâm sửa biện hương hoa, mâm cơm ngày Tết, trà quả kính dâng trước án.

Kính mời Cao Tằng Tổ Khảo, Cao Tằng Tổ Tỷ, Bá Thúc Huynh Đệ, Cô Di Tỷ Muội nội ngoại gia tiên cùng về sum vầy, chứng giám lòng thành, thụ hưởng lễ vật.

Cúi xin Tổ tiên phù hộ độ trì cho con cháu năm mới bình an vô sự, sức khỏe dồi dào, công danh sự nghiệp thăng tiến, gia đình hòa thuận, phúc lộc đầy nhà.

Chúng con lễ bạc tâm thành, cúi xin chứng giám.

Nam mô A Di Đà Phật! (3 lần)`,
  },
  {
    id: 'khai-truong',
    title: 'Văn khấn Khai trương / Mở hàng đầu năm',
    occasion: 'Ngày giờ Hoàng Đạo mở hàng, khai trương cửa hàng / công ty',
    category: 'khai-truong',
    summary: 'Cầu Thổ Địa, Thần Tài phù hộ kinh doanh thuận lợi, khách hàng tấp nập.',
    content: `Nam mô A Di Đà Phật! (3 lần)

Con lạy chín phương Trời, mười phương Chư Phật, Chư Phật mười phương.
Con kính lạy Quan Đương niên Hành khiển Thái tuế đức Tôn thần.
Con kính lạy các ngài Bản cảnh Thành hoàng chư vị Đại Vương.
Con kính lạy các ngài Ngũ Phương, Ngũ Thổ, Long Mạch, Tài Thần, Định Phúc Táo Quân, chư vị Tôn thần.

Tín chủ con là: ...
Chức vụ / Đại diện: ...
Địa chỉ kinh doanh: ...

Hôm nay là ngày ... tháng ... năm ... (Âm lịch) — Ngày lành tháng tốt.
Tín chủ con thành tâm sắm sửa lễ vật, hương hoa trà quả, thắp nén tâm hương dâng lên trước án, kính cáo chư vị Tôn thần về việc khai trương / mở hàng kinh doanh (tên cửa hàng / công ty): ...

Cúi xin các Ngài giáng lâm trước án, chứng giám lòng thành, thụ hưởng lễ vật. Phù hộ độ trì cho chúng con buôn may bán đắt, khách hàng tấp nập, ký kết hanh thông, tài lộc dồi dào, nhân sự đoàn kết, mọi việc thuận buồm xuôi gió.

Chúng con lễ bạc tâm thành, trước án kính lễ, cúi xin được phù hộ độ trì.

Nam mô A Di Đà Phật! (3 lần)`,
  },
];
