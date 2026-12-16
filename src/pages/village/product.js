import { daysUntil } from "../../utils/date";
import { formatDDay } from "../../constants/foods";

// 이웃 상품 상태 → 배지 글자 · 색 (피그마 V-02: 대기중 라임, 거래 신청중 코랄)
export const STATUS_LABEL = { waiting: "대기중", trading: "거래 신청중", done: "거래 완료" };

/** "계란 4개" */
export function productTitle(product) {
  return `${product.name} ${product.quantity}${product.unit ?? "개"}`;
}

/** 0 → "나눔", 20 → "20 M" */
export function formatPrice(price) {
  return price === 0 ? "나눔" : `${price} M`;
}

/** 소비기한까지 남은 날 → "D-3" (지났으면 "지남") */
export function productDDay(product) {
  const dDay = daysUntil(product.expiresAt);
  return dDay < 0 ? "지남" : formatDDay(dDay);
}

/**
 * PICK 버튼 상태
 * - pick: 보낼 수 있어요
 * - sent: 내가 이미 보냈어요 (응답 대기)
 * - blocked: 거래 신청중·완료라 못 보내요
 */
export function pickState(product) {
  if (product.myPick) return "sent";
  return product.status === "waiting" ? "pick" : "blocked";
}
