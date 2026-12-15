import { daysUntil } from "../../utils/date";
import { EXPIRY_SOON_DAYS } from "../../constants/foodCatalog";

/**
 * 소비기한 상태 한 번에 계산하기 (보관함 카드 · 상세 · 등록 폼이 같이 써요)
 * @param {string} expiresAt "YYYY-MM-DD"
 * @returns {{ dDay: number, expired: boolean, soon: boolean, label: string }}
 *   soon: 오늘~3일 남음 (임박) / label: "D-3", "D-DAY", "지남"
 */
export function expiryOf(expiresAt) {
  const dDay = daysUntil(expiresAt);
  const expired = dDay < 0;
  const soon = !expired && dDay <= EXPIRY_SOON_DAYS;
  const label = expired ? "지남" : dDay === 0 ? "D-DAY" : `D-${dDay}`;
  return { dDay, expired, soon, label };
}
