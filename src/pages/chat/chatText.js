// 채팅 화면들이 같이 쓰는 글자 만들기
import { findColor } from "../../constants/pandaColors";

export const TRADE_STATUS_LABEL = { trading: "거래 신청중", done: "거래 완료" };

/** "계란 4개" */
export function productTitle(product) {
  return `${product.name} ${product.quantity}${product.unit ?? "개"}`;
}

/** 0 → "나눔", 20 → "20M" (피그마 채팅방 상품 바는 띄어쓰기 없이 "20M") */
export function priceLabel(price) {
  return price === 0 ? "나눔" : `${price}M`;
}

/** 판다 아바타 동그라미 색: 볼 색 key → #값 */
export function avatarColor(partner) {
  return findColor(partner.cheekColor)?.hex ?? "#FFEE2E";
}

/** 방이 열린 때 → "오늘" / "어제" / "3일 전" (자정 기준) */
export function openedDayLabel(minutesAgo, now = new Date()) {
  const opened = new Date(now.getTime() - minutesAgo * 60 * 1000);
  const start = new Date(opened.getFullYear(), opened.getMonth(), opened.getDate());
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((today - start) / (24 * 60 * 60 * 1000));
  if (days === 0) return "오늘";
  if (days === 1) return "어제";
  return `${days}일 전`;
}
