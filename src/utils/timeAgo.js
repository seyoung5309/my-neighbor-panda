/** 몇 분 전인지 → "방금" / "10분 전" / "3시간 전" / "2일 전" */
export function timeAgo(minutes) {
  if (minutes < 1) return "방금";
  if (minutes < 60) return `${minutes}분 전`;
  if (minutes < 60 * 24) return `${Math.floor(minutes / 60)}시간 전`;
  return `${Math.floor(minutes / (60 * 24))}일 전`;
}

/**
 * 채팅·알림 시간 표시. 오래될수록 덜 자세하게 보여줘요.
 * "방금" / "12분 전" / "1시간 전" / "어제" / "3일 전" / "12월 1일" (7일 넘으면 날짜)
 *
 * @param {number} minutes 몇 분 전인지
 * @param {Date} [now] 기준 시각 (테스트할 때만 넘겨요)
 */
export function timeLabel(minutes, now = new Date()) {
  if (minutes < 60) return timeAgo(minutes);
  const at = new Date(now.getTime() - minutes * 60 * 1000);
  const days = calendarDaysBetween(at, now);
  if (days === 0) return `${Math.floor(minutes / 60)}시간 전`;
  if (days === 1) return "어제";
  if (days < 7) return `${days}일 전`;
  return `${at.getMonth() + 1}월 ${at.getDate()}일`;
}

/** 달력 날짜로 며칠 차이인지 (밤 11시 → 다음 날 새벽 1시도 1일) */
function calendarDaysBetween(from, to) {
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const end = new Date(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((end - start) / (24 * 60 * 60 * 1000));
}
