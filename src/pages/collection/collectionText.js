// 컬렉션 화면들이 같이 쓰는 글자·숫자 도우미

import { formatMonthDay } from "../../utils/date";

/** 모은 수 / 전체 → 진행 바 퍼센트 (0~100, 반올림) */
export function collectionPercent(registered, total) {
  return total ? Math.round((registered / total) * 100) : 0;
}

/** 업적 진행 바 퍼센트 (0~100) */
export function achievementPercent({ current, goal }) {
  return goal ? Math.min(100, (current / goal) * 100) : 0;
}

/** 업적 줄 아래 글: 달성했으면 "11월 2일 달성", 아니면 "9 / 20종" */
export function achievementSub({ status, achievedAt, current, goal, unit }) {
  return status === "done" && achievedAt ? `${formatMonthDay(achievedAt)} 달성` : `${current} / ${goal}${unit}`;
}
