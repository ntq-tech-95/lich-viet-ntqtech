import { getYearCanChi } from '../lunar/astrology';
import {
  getChiRelation,
  getHoangOc,
  getKimLau,
  getNguHanhRelation,
  getTamTai,
  getYearNapAm,
} from '../lunar/horoscope';

export interface XongDatCandidate {
  birthYear: number;
  canChi: string;
  napAm: string;
  score: number; // 0..10
  highlights: string[];
}

export interface ChildBirthResult {
  fatherCanChi: string;
  motherCanChi: string;
  childCanChi: string;
  childNapAm: string;
  totalScore: number; // 0..10
  verdict: string;
  fatherDetails: string[];
  motherDetails: string[];
}

export interface HouseBuildingResult {
  ownerYear: number;
  ownerCanChi: string;
  targetYear: number;
  lunarAge: number;
  canBuild: boolean;
  tamTai: { isBad: boolean; label: string };
  kimLau: { isBad: boolean; label: string };
  hoangOc: { isBad: boolean; label: string };
  verdict: string;
  suggestedBorrowAges: Array<{ birthYear: number; canChi: string; lunarAge: number }>;
}

function canHarmonyScore(canA: number, canB: number): number {
  const diff = Math.abs(canA - canB);
  if (diff === 5) return 1.5; // Thiên Can Hóa Hợp
  if (canA % 2 === canB % 2 && (diff === 4 || diff === 6)) return -1; // Tương phá
  return 0.5;
}

/**
 * Tìm Top 10 tuổi xông đất đẹp nhất cho gia chủ sinh năm `ownerBirthYear` vào năm `targetYear`.
 */
export function findBestXongDatAges(
  ownerBirthYear: number,
  targetYear: number,
): XongDatCandidate[] {
  const ownerCC = getYearCanChi(ownerBirthYear);
  const ownerNA = getYearNapAm(ownerBirthYear);
  const targetCC = getYearCanChi(targetYear);
  const targetNA = getYearNapAm(targetYear);

  const candidates: XongDatCandidate[] = [];
  const startY = Math.max(1955, targetYear - 68);
  const endY = targetYear - 18;

  for (let y = startY; y <= endY; y++) {
    if (y === ownerBirthYear) continue;
    const cc = getYearCanChi(y);
    const na = getYearNapAm(y);

    // Loại tuổi phạm Tam Tai năm xông đất
    if (getTamTai(cc.chiIndex, targetCC.chiIndex).isTamTai) continue;

    // Loại tuổi Lục Xung hoặc Lục Hại với gia chủ hoặc với năm mới
    const relOwner = getChiRelation(ownerCC.chiIndex, cc.chiIndex);
    const relTarget = getChiRelation(targetCC.chiIndex, cc.chiIndex);
    if (relOwner.isBad || relTarget.isBad) continue;

    // Loại Ngũ Hành khắc gia chủ hoặc khắc năm mới
    const elemOwner = getNguHanhRelation(na.element, ownerNA.element);
    const elemTarget = getNguHanhRelation(na.element, targetNA.element);
    if (elemOwner.kind === 'khac-menh' || elemTarget.kind === 'khac-menh') continue;

    let score = 4;
    const highlights: string[] = [];

    if (relOwner.isGood) {
      score += 2;
      highlights.push(`${relOwner.label} gia chủ`);
    }
    if (relTarget.isGood) {
      score += 1.5;
      highlights.push(`${relTarget.label} năm ${targetCC.chi}`);
    }
    if (elemOwner.kind === 'sinh-menh') {
      score += 1.5;
      highlights.push(`Tương sinh mệnh gia chủ`);
    } else if (elemOwner.kind === 'binh-hoa') {
      score += 0.5;
      highlights.push(`Bình hòa mệnh gia chủ`);
    }
    if (elemTarget.kind === 'sinh-menh' || elemTarget.kind === 'binh-hoa') {
      score += 0.5;
    }

    const canOwnerScore = canHarmonyScore(ownerCC.canIndex, cc.canIndex);
    if (canOwnerScore > 1) {
      score += 1;
      highlights.push('Thiên Can Hóa Hợp gia chủ');
    } else if (canOwnerScore < 0) {
      score -= 1;
    }

    if (highlights.length === 0) {
      highlights.push('Không phạm Tam Tai, bình hòa cát lành');
    }

    candidates.push({
      birthYear: y,
      canChi: cc.label,
      napAm: `${na.name} (${na.element})`,
      score: Math.min(10, Math.round(score * 10) / 10),
      highlights,
    });
  }

  return candidates
    .sort((a, b) => b.score - a.score || b.birthYear - a.birthYear)
    .slice(0, 10);
}

/**
 * Xem tuổi sinh con năm `childYear` có hợp với Bố (`fatherYear`) và Mẹ (`motherYear`) hay không.
 */
export function evaluateChildBirthYear(
  fatherYear: number,
  motherYear: number,
  childYear: number,
): ChildBirthResult {
  const fCC = getYearCanChi(fatherYear);
  const fNA = getYearNapAm(fatherYear);
  const mCC = getYearCanChi(motherYear);
  const mNA = getYearNapAm(motherYear);
  const cCC = getYearCanChi(childYear);
  const cNA = getYearNapAm(childYear);

  const scoreParent = (
    pCC: ReturnType<typeof getYearCanChi>,
    pNA: ReturnType<typeof getYearNapAm>,
    label: string,
  ): { score: number; details: string[] } => {
    let s = 0;
    const details: string[] = [];

    // 1. Ngũ Hành (0..2đ)
    const eRel = getNguHanhRelation(cNA.element, pNA.element);
    if (eRel.kind === 'sinh-menh' || eRel.kind === 'menh-sinh') {
      s += 2;
      details.push(`Ngũ Hành: Tương sinh với ${label} (Rất tốt)`);
    } else if (eRel.kind === 'binh-hoa') {
      s += 1.5;
      details.push(`Ngũ Hành: Bình hòa với ${label} (Tốt)`);
    } else {
      details.push(`Ngũ Hành: Tương khắc với ${label}`);
    }

    // 2. Địa Chi (0..2đ)
    const cRel = getChiRelation(pCC.chiIndex, cCC.chiIndex);
    if (cRel.isGood) {
      s += 2;
      details.push(`Địa Chi: ${cRel.label} với ${label}`);
    } else if (cRel.isBad) {
      details.push(`Địa Chi: ${cRel.label} với ${label}`);
    } else {
      s += 1;
      details.push(`Địa Chi: Bình hòa với ${label}`);
    }

    // 3. Thiên Can (0..1đ)
    const canScore = canHarmonyScore(pCC.canIndex, cCC.canIndex);
    if (canScore > 1) {
      s += 1;
      details.push(`Thiên Can: Hóa hợp với ${label}`);
    } else if (canScore > 0) {
      s += 0.5;
      details.push(`Thiên Can: Bình hòa với ${label}`);
    } else {
      details.push(`Thiên Can: Tương phá nhẹ với ${label}`);
    }

    return { score: s, details };
  };

  const fatherEval = scoreParent(fCC, fNA, 'Bố');
  const motherEval = scoreParent(mCC, mNA, 'Mẹ');
  const totalScore = Math.round((fatherEval.score + motherEval.score) * 10) / 10;

  let verdict: string;
  if (totalScore >= 8) {
    verdict = `Năm ${childYear} (${cCC.label}) rất đẹp để sinh con — hài hòa cát lợi với cả Bố và Mẹ.`;
  } else if (totalScore >= 6) {
    verdict = `Năm ${childYear} (${cCC.label}) khá thuận lợi để sinh con, mang lại sinh khí tốt cho gia đình.`;
  } else if (totalScore >= 4) {
    verdict = `Năm ${childYear} (${cCC.label}) ở mức trung bình — vẫn có thể sinh con bình thường, ưu tiên chọn tháng sinh tốt.`;
  } else {
    verdict = `Năm ${childYear} (${cCC.label}) có nhiều điểm xung nhẹ với tuổi Bố/Mẹ — có thể tham khảo thêm năm kế tiếp.`;
  }

  return {
    fatherCanChi: `${fCC.label} (${fNA.element})`,
    motherCanChi: `${mCC.label} (${mNA.element})`,
    childCanChi: cCC.label,
    childNapAm: `${cNA.name} (${cNA.element})`,
    totalScore,
    verdict,
    fatherDetails: fatherEval.details,
    motherDetails: motherEval.details,
  };
}

/**
 * Xem tuổi làm nhà năm `targetYear` (Tam Tai, Kim Lâu, Hoang Ốc) + gợi ý tuổi mượn làm nhà nếu phạm.
 */
export function evaluateHouseBuildingAge(
  ownerYear: number,
  targetYear: number,
): HouseBuildingResult {
  const ownerCC = getYearCanChi(ownerYear);
  const targetCC = getYearCanChi(targetYear);
  const lunarAge = Math.max(1, targetYear - ownerYear + 1);

  const tt = getTamTai(ownerCC.chiIndex, targetCC.chiIndex);
  const kl = getKimLau(lunarAge);
  const ho = getHoangOc(lunarAge);

  const canBuild = !tt.isTamTai && !kl.isKimLau && ho.isGood;

  const suggestedBorrowAges: Array<{ birthYear: number; canChi: string; lunarAge: number }> = [];
  if (!canBuild) {
    for (let y = targetYear - 22; y >= Math.max(1955, targetYear - 68); y--) {
      if (y === ownerYear) continue;
      const cc = getYearCanChi(y);
      const age = targetYear - y + 1;
      if (getTamTai(cc.chiIndex, targetCC.chiIndex).isTamTai) continue;
      if (getKimLau(age).isKimLau) continue;
      if (!getHoangOc(age).isGood) continue;
      if (getChiRelation(ownerCC.chiIndex, cc.chiIndex).isBad) continue;
      suggestedBorrowAges.push({ birthYear: y, canChi: cc.label, lunarAge: age });
      if (suggestedBorrowAges.length >= 8) break;
    }
  }

  return {
    ownerYear,
    ownerCanChi: ownerCC.label,
    targetYear,
    lunarAge,
    canBuild,
    tamTai: {
      isBad: tt.isTamTai,
      label: tt.isTamTai ? `Phạm Tam Tai (${tt.stage})` : 'Không phạm Tam Tai',
    },
    kimLau: {
      isBad: kl.isKimLau,
      label: kl.isKimLau ? `Phạm ${kl.kind}` : 'Không phạm Kim Lâu',
    },
    hoangOc: {
      isBad: !ho.isGood,
      label: ho.isGood ? `${ho.name} (Tốt)` : `Phạm ${ho.name}`,
    },
    verdict: canBuild
      ? `Năm ${targetYear} tuổi ${ownerCC.label} (${lunarAge} tuổi mụ) ĐẠI CÁT để tự đứng tên động thổ, xây nhà — không phạm cả 3 hạn Tam Tai, Kim Lâu, Hoang Ốc!`
      : `Năm ${targetYear} tuổi ${ownerCC.label} (${lunarAge} tuổi mụ) chưa thuận tự đứng tên làm nhà. Nên mượn tuổi người thân trong danh sách đẹp gợi ý bên dưới.`,
    suggestedBorrowAges,
  };
}
