export interface DailyProverb {
  icon: string;
  text: string;
  source: string;
}

export const VIETNAMESE_PROVERBS: DailyProverb[] = [
  { icon: '🪷', text: 'Có công mài sắt, có ngày nên kim.', source: 'Tục ngữ Việt Nam' },
  { icon: '🏮', text: 'Uống nước nhớ nguồn, ăn quả nhớ kẻ trồng cây.', source: 'Tục ngữ Việt Nam' },
  { icon: '🌾', text: 'Một cây làm chẳng nên non, ba cây chụm lại nên hòn núi cao.', source: 'Ca dao Việt Nam' },
  { icon: '🌸', text: 'Lá lành đùm lá rách, lá rách ít đùm lá rách nhiều.', source: 'Tục ngữ Việt Nam' },
  { icon: '☀️', text: 'Lời nói chẳng mất tiền mua, lựa lời mà nói cho vừa lòng nhau.', source: 'Ca dao Việt Nam' },
  { icon: '🎋', text: 'Chớ thấy sóng cả mà ngã tay chèo.', source: 'Tục ngữ Việt Nam' },
  { icon: '⭐', text: 'Đi một ngày đàng, học một sàng khôn.', source: 'Tục ngữ Việt Nam' },
  { icon: '🌊', text: 'Nước chảy đá mòn, kiến tha lâu cũng đầy tổ.', source: 'Tục ngữ Việt Nam' },
  { icon: '🌺', text: 'Bầu ơi thương lấy bí cùng, tuy rằng khác giống nhưng chung một giàn.', source: 'Ca dao Việt Nam' },
  { icon: '🧭', text: 'Thất bại là mẹ thành công.', source: 'Tục ngữ Việt Nam' },
  { icon: '🌿', text: 'Gần mực thì đen, gần đèn thì sáng.', source: 'Tục ngữ Việt Nam' },
  { icon: '🕊️', text: 'Một điều nhịn, chín điều lành.', source: 'Tục ngữ Việt Nam' },
  { icon: '🌳', text: 'Cây ngay không sợ chết đứng.', source: 'Tục ngữ Việt Nam' },
  { icon: '🔥', text: 'Lửa thử vàng, gian nan thử sức.', source: 'Tục ngữ Việt Nam' },
  { icon: '💎', text: 'Tốt gỗ hơn tốt nước sơn.', source: 'Tục ngữ Việt Nam' },
  { icon: '🏡', text: 'Thuận vợ thuận chồng, tát biển Đông cũng cạn.', source: 'Tục ngữ Việt Nam' },
  { icon: '🌻', text: 'Ở hiền gặp lành, gieo nhân nào gặt quả nấy.', source: 'Tục ngữ Việt Nam' },
  { icon: '📖', text: 'Học ăn, học nói, học gói, học mở.', source: 'Tục ngữ Việt Nam' },
  { icon: '🌅', text: 'Đêm dài lắm mộng, sớm dậy thành công.', source: 'Thành ngữ Việt Nam' },
  { icon: '🦚', text: 'Đói cho sạch, rách cho thơm.', source: 'Tục ngữ Việt Nam' },
  { icon: '🍀', text: 'Tích tiểu thành đại, năng nhặt chặt bị.', source: 'Tục ngữ Việt Nam' },
  { icon: '⛰️', text: 'Có chí thì nên, không thầy đố mày làm nên.', source: 'Tục ngữ Việt Nam' },
  { icon: '🌙', text: 'Đoàn kết là sức mạnh, chia rẽ là suy vong.', source: 'Tục ngữ Việt Nam' },
  { icon: '🪴', text: 'Trăm nghe không bằng một thấy, trăm thấy không bằng một làm.', source: 'Tục ngữ Việt Nam' },
  { icon: '🎐', text: 'Thương người như thể thương thân.', source: 'Tục ngữ Việt Nam' },
  { icon: '🌟', text: 'Một nụ cười bằng mười thang thuốc bổ.', source: 'Tục ngữ Việt Nam' },
  { icon: '🕊️', text: 'Dĩ hòa vi quý — Lấy hòa thuận làm điều quý nhất.', source: 'Thành ngữ Đông Phương' },
  { icon: '🪷', text: 'Gần bùn mà chẳng hôi tanh mùi bùn.', source: 'Ca dao Việt Nam' },
  { icon: '🌾', text: 'Tay làm hàm nhai, tay quai miệng trễ.', source: 'Tục ngữ Việt Nam' },
  { icon: '🏮', text: 'Tâm an vạn sự an, gia hòa vạn sự hưng.', source: 'Thành ngữ Việt Nam' },
  { icon: '🌈', text: 'Sau cơn mưa trời lại sáng.', source: 'Thành ngữ Việt Nam' },
  { icon: '🦋', text: 'Mỗi ngày chọn một niềm vui, chọn tới chọn lui lại cười suốt ngày.', source: 'Danh ngôn Việt Nam' },
  { icon: '🎯', text: 'Chậm mà chắc, đi từng bước vững vàng sẽ tới đích.', source: 'Tục ngữ Việt Nam' },
  { icon: '🌿', text: 'Sức khỏe là vàng, bình an là phúc.', source: 'Thành ngữ Việt Nam' },
  { icon: '🔥', text: 'Việc hôm nay chớ để ngày mai.', source: 'Tục ngữ Việt Nam' },
  { icon: '🌸', text: 'Khéo ăn thì no, khéo co thì ấm.', source: 'Tục ngữ Việt Nam' },
];

export function getProverbForJd(jd: number): DailyProverb {
  const idx = ((jd % VIETNAMESE_PROVERBS.length) + VIETNAMESE_PROVERBS.length) % VIETNAMESE_PROVERBS.length;
  return VIETNAMESE_PROVERBS[idx];
}
