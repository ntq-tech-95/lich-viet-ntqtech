import { getYearCanChi } from '../lunar/astrology';
import {
  getBatTrachKua,
  getChiRelation,
  getNguHanhRelation,
  getYearNapAm,
  type Gender,
} from '../lunar/horoscope';

export interface CompatibilityCriterion {
  name: string;
  score: number;
  maxScore: number;
  status: 'good' | 'neutral' | 'bad';
  detail: string;
}

export interface AgeCompatibilityResult {
  personA: {
    birthYear: number;
    gender: Gender;
    canChi: string;
    napAm: string;
    element: string;
    cung: string;
  };
  personB: {
    birthYear: number;
    gender: Gender;
    canChi: string;
    napAm: string;
    element: string;
    cung: string;
  };
  totalScore: number; // 0..10
  verdict: string;
  criteria: CompatibilityCriterion[];
}

// Thiên Can Hóa Hợp: Giáp-Kỷ (0-5), Ất-Canh (1-6), Bính-Tân (2-7), Đinh-Nhâm (3-8), Mậu-Quý (4-9)
function evaluateCanRelation(canA: number, canB: number): {
  score: number;
  status: 'good' | 'neutral' | 'bad';
  label: string;
} {
  const diff = Math.abs(canA - canB);
  if (diff === 5) {
    return { score: 2, status: 'good', label: 'Thiên Can Hóa Hợp (Tương sinh, bổ trợ rất tốt)' };
  }
  // Tương phá / xung nhẹ giữa Can cùng dấu cách nhau 4 hoặc 6 (vd: Giáp-Canh, Ất-Tân, Bính-Nhâm, Đinh-Quý)
  if ((canA % 2 === canB % 2) && (diff === 4 || diff === 6)) {
    return { score: 0, status: 'bad', label: 'Thiên Can Tương Phá (Dễ bất đồng quan điểm, cần nhường nhịn)' };
  }
  return { score: 1, status: 'neutral', label: 'Thiên Can Bình Hòa (Ổn định)' };
}

// Bát Trạch Cung Phi phối hợp (Cung A + Cung B -> 1 trong 8 cung: Sinh Khí, Thiên Y, Diên Niên, Phục Vị, Tuyệt Mệnh, Ngũ Quỷ, Lục Sát, Họa Hại)
const KUA_PAIR_MAP: Record<string, { name: string; isGood: boolean }> = {
  '1-1': { name: 'Phục Vị', isGood: true },
  '1-2': { name: 'Tuyệt Mệnh', isGood: false },
  '1-3': { name: 'Thiên Y', isGood: true },
  '1-4': { name: 'Sinh Khí', isGood: true },
  '1-6': { name: 'Lục Sát', isGood: false },
  '1-7': { name: 'Họa Hại', isGood: false },
  '1-8': { name: 'Ngũ Quỷ', isGood: false },
  '1-9': { name: 'Diên Niên', isGood: true },

  '2-2': { name: 'Phục Vị', isGood: true },
  '2-3': { name: 'Họa Hại', isGood: false },
  '2-4': { name: 'Ngũ Quỷ', isGood: false },
  '2-6': { name: 'Diên Niên', isGood: true },
  '2-7': { name: 'Thiên Y', isGood: true },
  '2-8': { name: 'Sinh Khí', isGood: true },
  '2-9': { name: 'Lục Sát', isGood: false },

  '3-3': { name: 'Phục Vị', isGood: true },
  '3-4': { name: 'Diên Niên', isGood: true },
  '3-6': { name: 'Ngũ Quỷ', isGood: false },
  '3-7': { name: 'Tuyệt Mệnh', isGood: false },
  '3-8': { name: 'Lục Sát', isGood: false },
  '3-9': { name: 'Sinh Khí', isGood: true },

  '4-4': { name: 'Phục Vị', isGood: true },
  '4-6': { name: 'Họa Hại', isGood: false },
  '4-7': { name: 'Lục Sát', isGood: false },
  '4-8': { name: 'Tuyệt Mệnh', isGood: false },
  '4-9': { name: 'Thiên Y', isGood: true },

  '6-6': { name: 'Phục Vị', isGood: true },
  '6-7': { name: 'Sinh Khí', isGood: true },
  '6-8': { name: 'Thiên Y', isGood: true },
  '6-9': { name: 'Tuyệt Mệnh', isGood: false },

  '7-7': { name: 'Phục Vị', isGood: true },
  '7-8': { name: 'Diên Niên', isGood: true },
  '7-9': { name: 'Ngũ Quỷ', isGood: false },

  '8-8': { name: 'Phục Vị', isGood: true },
  '8-9': { name: 'Họa Hại', isGood: false },

  '9-9': { name: 'Phục Vị', isGood: true },
};

function getKuaPairResult(kuaA: number, kuaB: number): { name: string; isGood: boolean } {
  const min = Math.min(kuaA, kuaB);
  const max = Math.max(kuaA, kuaB);
  return KUA_PAIR_MAP[`${min}-${max}`] ?? { name: 'Bình hòa', isGood: true };
}

/**
 * Xem độ hợp tuổi giữa 2 người (vợ chồng hoặc đối tác làm ăn) chuẩn theo 5 tiêu chí:
 * 1. Ngũ Hành Nạp Âm  2. Thiên Can  3. Địa Chi  4. Cung Phi Bát Trạch  5. Ngũ Hành Cung Phi
 */
export function evaluateAgeCompatibility(
  birthYearA: number,
  genderA: Gender,
  birthYearB: number,
  genderB: Gender,
): AgeCompatibilityResult {
  const canChiA = getYearCanChi(birthYearA);
  const canChiB = getYearCanChi(birthYearB);
  const napAmA = getYearNapAm(birthYearA);
  const napAmB = getYearNapAm(birthYearB);
  const kuaA = getBatTrachKua(birthYearA, genderA);
  const kuaB = getBatTrachKua(birthYearB, genderB);

  // 1. Ngũ Hành Nạp Âm (0..2đ)
  const elemRel = getNguHanhRelation(napAmA.element, napAmB.element);
  const elemScore =
    elemRel.kind === 'sinh-menh' || elemRel.kind === 'menh-sinh'
      ? 2
      : elemRel.kind === 'binh-hoa'
        ? 1.5
        : 0;
  const elemStatus: 'good' | 'neutral' | 'bad' =
    elemScore >= 2 ? 'good' : elemScore > 0 ? 'neutral' : 'bad';

  // 2. Thiên Can (0..2đ)
  const canRes = evaluateCanRelation(canChiA.canIndex, canChiB.canIndex);

  // 3. Địa Chi (0..2đ)
  const chiRel = getChiRelation(canChiA.chiIndex, canChiB.chiIndex);
  const chiScore = chiRel.isGood ? 2 : chiRel.isBad ? 0 : 1;
  const chiStatus: 'good' | 'neutral' | 'bad' = chiRel.isGood
    ? 'good'
    : chiRel.isBad
      ? 'bad'
      : 'neutral';

  // 4. Cung Phi Bát Trạch (0..2đ)
  const kuaPair = getKuaPairResult(kuaA.kuaNumber, kuaB.kuaNumber);
  const kuaScore = kuaPair.isGood ? 2 : 0;

  // 5. Ngũ Hành Cung Phi (0..2đ)
  const kuaElemRel = getNguHanhRelation(kuaA.element, kuaB.element);
  const kuaElemScore =
    kuaElemRel.kind === 'sinh-menh' || kuaElemRel.kind === 'menh-sinh'
      ? 2
      : kuaElemRel.kind === 'binh-hoa'
        ? 1.5
        : 0;
  const kuaElemStatus: 'good' | 'neutral' | 'bad' =
    kuaElemScore >= 2 ? 'good' : kuaElemScore > 0 ? 'neutral' : 'bad';

  const criteria: CompatibilityCriterion[] = [
    {
      name: 'Ngũ Hành Nạp Âm',
      score: elemScore,
      maxScore: 2,
      status: elemStatus,
      detail: `${napAmA.name} (${napAmA.element}) & ${napAmB.name} (${napAmB.element}) — ${
        elemScore >= 2 ? 'Tương sinh (Rất tốt)' : elemScore > 0 ? 'Bình hòa' : 'Tương khắc'
      }`,
    },
    {
      name: 'Thiên Can',
      score: canRes.score,
      maxScore: 2,
      status: canRes.status,
      detail: `${canChiA.can} & ${canChiB.can} — ${canRes.label}`,
    },
    {
      name: 'Địa Chi',
      score: chiScore,
      maxScore: 2,
      status: chiStatus,
      detail: `${canChiA.chi} & ${canChiB.chi} — ${chiRel.label}`,
    },
    {
      name: 'Cung Phi Bát Trạch',
      score: kuaScore,
      maxScore: 2,
      status: kuaPair.isGood ? 'good' : 'bad',
      detail: `Cung ${kuaA.cung} + Cung ${kuaB.cung} → ${kuaPair.name} (${
        kuaPair.isGood ? 'Cát' : 'Hung'
      })`,
    },
    {
      name: 'Ngũ Hành Cung Phi',
      score: kuaElemScore,
      maxScore: 2,
      status: kuaElemStatus,
      detail: `${kuaA.element} & ${kuaB.element} — ${
        kuaElemScore >= 2 ? 'Tương sinh' : kuaElemScore > 0 ? 'Bình hòa' : 'Tương khắc'
      }`,
    },
  ];

  const totalScore = Math.round(
    criteria.reduce((sum, c) => sum + c.score, 0) * 10,
  ) / 10;

  let verdict: string;
  if (totalScore >= 8) {
    verdict = 'Đại Cát — Rất hợp tuổi, đồng hành bền vững và hỗ trợ nhau phát triển mạnh.';
  } else if (totalScore >= 6) {
    verdict = 'Khá Hợp — Nhiều điểm tương đồng thuận lợi, dễ hòa hợp trong cuộc sống và công việc.';
  } else if (totalScore >= 4) {
    verdict = 'Trung Bình — Có cả điểm hợp lẫn điểm xung, cần thấu hiểu và tôn trọng lẫn nhau.';
  } else {
    verdict = 'Nhiều điểm xung khắc — Nên cân nhắc kỹ, chọn ngày giờ tốt và giữ sự nhường nhịn khi đồng hành.';
  }

  return {
    personA: {
      birthYear: birthYearA,
      gender: genderA,
      canChi: canChiA.label,
      napAm: napAmA.name,
      element: napAmA.element,
      cung: kuaA.cung,
    },
    personB: {
      birthYear: birthYearB,
      gender: genderB,
      canChi: canChiB.label,
      napAm: napAmB.name,
      element: napAmB.element,
      cung: kuaB.cung,
    },
    totalScore,
    verdict,
    criteria,
  };
}
