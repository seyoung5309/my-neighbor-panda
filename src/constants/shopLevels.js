import shop1 from "../assets/shops/shop1.svg";
import shop2 from "../assets/shops/shop2.svg";
import shop3 from "../assets/shops/shop3.svg";
import shop4 from "../assets/shops/shop4.svg";
import shop5 from "../assets/shops/shop5.svg";

// 상점 성장 단계 (피그마 S-07).
// minPoint: 이 단계가 되는 누적 포인트. 피그마에 "포인트 숫자는 모두 예시예요 (결정 필요)"라고 되어 있어서
// 정해지면 숫자만 바꿔 주세요. 백엔드와 같은 값을 써야 해요.
// icon이 null인 단계는 아직 그림이 없어서 자물쇠로 보여요.
export const SHOP_LEVELS = [
  { level: 1, name: "땅바닥", minPoint: 0, icon: shop1 },
  { level: 2, name: "바구니", minPoint: 60, icon: shop2 },
  { level: 3, name: "돗자리", minPoint: 150, icon: shop3 },
  { level: 4, name: "손수레", minPoint: 300, icon: shop4 },
  { level: 5, name: "작은 상점", minPoint: 500, icon: shop5 },
  { level: 6, name: "상점", minPoint: 800, icon: null },
  { level: 7, name: "마켓", minPoint: 1200, icon: null },
];

export function findLevel(level) {
  return SHOP_LEVELS.find((l) => l.level === level) ?? SHOP_LEVELS[0];
}

/** 누적 포인트 → 지금 단계 */
export function levelForPoint(point) {
  return [...SHOP_LEVELS].reverse().find((l) => point >= l.minPoint) ?? SHOP_LEVELS[0];
}

/**
 * 게이지 정보: 지금 단계에서 다음 단계까지 얼마나 왔는지
 * @returns {{ current, next, percent: number, remain: number }} next가 없으면 마지막 단계
 */
export function levelProgress(point) {
  const current = levelForPoint(point);
  const next = SHOP_LEVELS.find((l) => l.level === current.level + 1) ?? null;
  if (!next) return { current, next, percent: 100, remain: 0 };
  const percent = ((point - current.minPoint) / (next.minPoint - current.minPoint)) * 100;
  return { current, next, percent: Math.min(100, Math.max(0, percent)), remain: next.minPoint - point };
}

/** 레벨업 팝업 제목: "바구니" → "바구니 상점" (이미 상점·마켓이면 그대로) */
export function levelTitle(level) {
  const { name } = findLevel(level);
  return /상점|마켓/.test(name) ? name : `${name} 상점`;
}
