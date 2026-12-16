// 날짜 도우미. 날짜는 "2026-12-22" 같은 문자열(YYYY-MM-DD)로 주고받아요.
// (<input type="date">와 백엔드 DATE 컬럼이 이 모양이라 그대로 쓰기 좋아요)

function pad(n) {
  return String(n).padStart(2, "0");
}

/** Date → "YYYY-MM-DD" (내 컴퓨터 시간 기준) */
export function toDateString(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** 오늘에서 days일 뒤 (음수면 전) */
export function addDays(days, from = new Date()) {
  const date = new Date(from);
  date.setDate(date.getDate() + days);
  return toDateString(date);
}

export function today() {
  return addDays(0);
}

/** "YYYY-MM-DD" → 자정 기준 Date */
function parse(dateString) {
  const [y, m, d] = dateString.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/** 오늘부터 그 날짜까지 남은 날 (오늘 0, 내일 1, 지났으면 음수) */
export function daysUntil(dateString) {
  const start = parse(today());
  return Math.round((parse(dateString) - start) / 86_400_000);
}

/** "2026-12-13" → "12월 13일" */
export function formatMonthDay(dateString) {
  const date = parse(dateString);
  return `${date.getMonth() + 1}월 ${date.getDate()}일`;
}

/** "2026-12-10" → "2026. 12. 10" (피그마 입력칸 모양) */
export function formatDotDate(dateString) {
  const [y, m, d] = dateString.split("-");
  return `${y}. ${m}. ${d}`;
}
