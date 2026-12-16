// 컬렉션 K-01~06 (식자재 도감 · 업적)용 가짜 API.
// TODO(API 연결): 백엔드 API가 나오면 async 함수 안만 fetch 호출로 바꿔요. 화면은 아래 반환 모양만 알고 있어요.
//
// 처음 상태는 "계란 거래를 완료하기 바로 전"이에요.
// 채팅방(room-p-1)에서 계란 거래를 완료하면 피그마 그대로
//   K-05 도감 등록 "No.03 계란, 9 / 48" → K-06 업적 달성 "순환 10회 +30 P"
// 가 이어서 뜨고, K-01은 9 / 48(계란 NEW), K-03은 "달성 2 · 진행 중 3"이 돼요.

import { CATEGORIES, FOOD_CATALOG } from "../../constants/foodCatalog";
import { addDays, today } from "../../utils/date";
import { addMyPoint } from "./shopApi";

const wait = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms));

// 대분류별 도감 칸 수 (피그마 K-01: 신선 18 · 수산 6 · 축산 6 …, 모두 48)
const CATEGORY_TOTALS = { 신선: 18, 수산: 6, 축산: 6, 유제품: 6, 가공: 6, 기타: 6 };

// 도감 칸 48개: 이름을 아는 품목(foodCatalog의 no)을 먼저 두고, 나머지 번호는 대분류 칸 수에 맞춰 채워요.
// 아직 모으지 않은 칸은 화면에 "?"로만 보여서 이름이 필요 없어요 (실제 서버도 이름을 안 보내 줄 거예요).
const SLOTS = (() => {
  const known = FOOD_CATALOG.filter((item) => item.no).sort((a, b) => a.no - b.no);
  const slots = known.map((item) => ({ no: item.no, category: item.category, sub: item.sub, name: item.name, food: item.food }));
  const left = { ...CATEGORY_TOTALS };
  known.forEach((item) => (left[item.category] -= 1));
  let no = slots.length + 1;
  CATEGORIES.forEach((category) => {
    for (let i = 0; i < left[category]; i += 1) {
      slots.push({ no, category, sub: null, name: null, food: null });
      no += 1;
    }
  });
  return slots;
})();

// 서버가 기억하는 값 흉내 (새로고침하면 처음으로 돌아가요)
// 모은 품목: 도감 번호 → 처음 순환한 날 · 순환 횟수 · 함께한 이웃 · NEW(아직 안 열어 봄)
const collected = new Map([
  [1, { firstAt: addDays(-40), count: 2, partner: "김장왕", isNew: false }],
  [2, { firstAt: addDays(-30), count: 3, partner: "토마토할머니", isNew: false }],
  [4, { firstAt: addDays(-1), count: 1, partner: "동네빵집", isNew: false }],
  [5, { firstAt: addDays(-3), count: 1, partner: "김장왕", isNew: false }],
  [6, { firstAt: addDays(-25), count: 1, partner: "토마토할머니", isNew: false }],
  [7, { firstAt: addDays(-20), count: 1, partner: "버섯돌이", isNew: false }],
  [8, { firstAt: addDays(-14), count: 1, partner: "바다사나이", isNew: false }],
  [9, { firstAt: addDays(-10), count: 1, partner: "동네빵집", isNew: false }],
]);

// 순환 통계 (마이페이지 M-01 "식량 순환 · 나눔"도 여기 숫자를 써요)
const stats = { cycleCount: 9, shareCount: 4, noWasteDays: 12 };

// 업적. 보상은 모두 성장 포인트예요 (꾸미기 간판 같은 아이템 보상은 없어요, 2026-12-16 결정).
// 달성하면 바로 주지 않고, K-04 상세에서 "달성!" 버튼을 눌러야 포인트를 받아요.
// TODO(API 연결): 업적 목록·조건·보상 포인트는 백엔드가 정해서 내려줘요. 제목·조건은 피그마 K-03 예시, 포인트는 임시값이에요.
const ACHIEVEMENTS = [
  {
    id: "first-share",
    title: "첫 나눔 성공",
    condition: "식자재를 처음으로 이웃에게 나누기",
    description: "처음으로 식자재를 이웃과 나눴어요.",
    unit: "회",
    goal: 1,
    progress: () => Math.min(stats.shareCount, 1),
    rewardPoint: 10,
  },
  {
    id: "cycle-10",
    title: "순환 10회",
    condition: "식자재를 10번 순환시키기 (판매, 나눔, 받기 등)",
    description: "식자재 10개를 버리지 않고 이웃과 나눴어요.",
    unit: "회",
    goal: 10,
    progress: () => stats.cycleCount,
    rewardPoint: 30,
  },
  {
    id: "collection-20",
    title: "도감 20종 채우기",
    condition: "서로 다른 식자재 20종을 순환시켜 도감에 등록하기",
    description: "도감에 식자재 20종을 모았어요.",
    unit: "종",
    goal: 20,
    progress: () => collected.size,
    rewardPoint: 50,
  },
  {
    id: "cycle-100",
    title: "100회 식량 순환",
    condition: "식자재를 100번 순환시키기 (판매, 나눔, 받기 등)",
    description: "식자재 100개를 버리지 않고 이웃과 나눴어요.",
    unit: "회",
    goal: 100,
    progress: () => stats.cycleCount,
    rewardPoint: 100,
  },
  {
    id: "no-waste-month",
    title: "폐기 없는 한 달",
    condition: "30일 동안 소비기한이 지나 지운 식자재 0개",
    description: "한 달 동안 버린 식자재가 하나도 없었어요.",
    unit: "일",
    goal: 30,
    progress: () => stats.noWasteDays,
    rewardPoint: 50,
    // 피그마 K-03: 잠긴 업적(회색 배지 + 자물쇠). 폐기율 기준이 아직 제안안이라 잠가 뒀어요
    locked: true,
  },
];
// 달성한 날 (업적 id → "YYYY-MM-DD")
const achievedAt = { "first-share": addDays(-44) };
// 보상을 받은 업적 (K-04에서 "달성!"을 눌렀는지)
const claimed = new Set(["first-share"]);

/** 보상 모양: { point: 30, label: "+30 P" } */
function rewardOf(item) {
  return { point: item.rewardPoint, label: `+${item.rewardPoint} P` };
}

/** 업적 하나를 화면용 모양으로 */
function toAchievement(item) {
  const current = Math.min(item.progress(), item.goal);
  const done = Boolean(achievedAt[item.id]);
  return {
    id: item.id,
    title: item.title,
    condition: item.condition,
    description: item.description,
    status: done ? "done" : item.locked ? "locked" : "progress",
    current: done ? item.goal : current,
    goal: item.goal,
    unit: item.unit,
    achievedAt: achievedAt[item.id] ?? null,
    reward: rewardOf(item),
    claimed: claimed.has(item.id), // 달성했고 보상까지 받았으면 true
  };
}

/** 도감 칸 하나를 화면용 모양으로 (모르는 칸은 이름 · 그림이 없어요) */
function toEntry(slot) {
  const record = collected.get(slot.no);
  if (!record) return { no: slot.no, category: slot.category, collected: false };
  return {
    no: slot.no,
    category: slot.category,
    sub: slot.sub,
    name: slot.name,
    food: slot.food,
    collected: true,
    isNew: record.isNew,
    firstAt: record.firstAt,
    count: record.count,
    partner: record.partner,
  };
}

/**
 * K-01 식자재 도감
 * @returns {Promise<{
 *   registered: number, total: number,
 *   categories: Array<{ name: string, registered: number, total: number }>,   // 칩 "신선 5/18"
 *   entries: Array<{ no: number, category: string, collected: boolean,
 *                    name?: string, food?: string, sub?: string, isNew?: boolean,
 *                    firstAt?: string, count?: number, partner?: string }>   // 번호 순, 48칸
 * }>}
 */
export async function getCollection() {
  await wait();
  const entries = SLOTS.map(toEntry);
  return {
    registered: collected.size,
    total: SLOTS.length,
    categories: CATEGORIES.map((name) => ({
      name,
      registered: entries.filter((e) => e.category === name && e.collected).length,
      total: CATEGORY_TOTALS[name],
    })),
    entries,
  };
}

/** K-02 상세를 열면 NEW 표시를 지워요 (POST /collection/:no/seen 같은 API) */
export async function markCollectionSeen(no) {
  await wait(100);
  const record = collected.get(no);
  if (record) record.isNew = false;
  return { ok: true };
}

/**
 * K-03 업적 목록 (피그마 순서: 달성 → 진행 중 → 잠김)
 * 업적 하나: { id, title, condition, description, status, current, goal, unit, achievedAt, reward: { point, label }, claimed }
 * @returns {Promise<{ done: number, inProgress: number, achievements: ReturnType<typeof toAchievement>[] }>}
 */
export async function getAchievements() {
  await wait();
  const order = { done: 0, progress: 1, locked: 2 };
  const achievements = ACHIEVEMENTS.map(toAchievement).sort((a, b) => order[a.status] - order[b.status]);
  const done = achievements.filter((a) => a.status === "done").length;
  return { done, inProgress: achievements.length - done, achievements };
}

/**
 * 가짜 API끼리: 마이페이지 M-01 · 탈퇴 M-08이 읽는 숫자
 * @returns {{ cycleCount: number, shareCount: number, collection: { registered: number, total: number }, achievements: { done: number, total: number } }}
 */
export function getCollectionSummary() {
  return {
    cycleCount: stats.cycleCount,
    shareCount: stats.shareCount,
    collection: { registered: collected.size, total: SLOTS.length },
    achievements: { done: Object.keys(achievedAt).length, total: ACHIEVEMENTS.length },
  };
}

/**
 * 가짜 API끼리: 거래가 완료되면 chatApi.completeTrade가 불러요.
 * 실제 서버에서는 거래 완료 API가 이 계산을 해서 응답의 collection · achievement에 담아 줘요.
 * @param {{ food: string, price: number, partner: string }} trade
 * @returns {{
 *   collection: { no: number, name: string, food: string, registered: number, total: number, partner: string } | null,
 *   achievement: { id: string, title: string, description: string, reward: { label: string, point: number } } | null
 * }}
 */
export function recordTrade({ food, price, partner }) {
  stats.cycleCount += 1;
  if (price === 0) stats.shareCount += 1;

  // 도감: 그 그림(food)의 도감 품목을 처음 순환했으면 새로 등록
  const slot = SLOTS.find((s) => s.food === food);
  let collection = null;
  if (slot) {
    const record = collected.get(slot.no);
    if (record) {
      record.count += 1;
    } else {
      collected.set(slot.no, { firstAt: today(), count: 1, partner, isNew: true });
      collection = { no: slot.no, name: slot.name, food: slot.food, registered: collected.size, total: SLOTS.length, partner };
    }
  }

  // 업적: 이번 거래로 조건을 넘은 것 중 첫 번째 (한 번에 하나만 팝업으로 보여줘요)
  let achievement = null;
  ACHIEVEMENTS.forEach((item) => {
    if (achievedAt[item.id] || item.locked || item.progress() < item.goal) return;
    achievedAt[item.id] = today();
    if (!achievement) {
      achievement = { id: item.id, title: item.title, description: item.description, reward: rewardOf(item) };
    }
  });

  return { collection, achievement };
}

/**
 * K-04 "달성!" 버튼: 달성한 업적의 보상 포인트를 받아요 (POST /achievements/:id/claim 같은 API).
 * 아직 달성 전이거나 이미 받았으면 서버가 400으로 거절해요.
 * @returns {Promise<{ id: string, point: number, totalPoint: number }>} 받은 포인트와 받은 뒤 내 누적 포인트
 */
export async function claimAchievementReward(id) {
  await wait(300);
  const item = ACHIEVEMENTS.find((a) => a.id === id);
  if (!item || !achievedAt[id]) throw new Error("아직 달성하지 않은 업적이에요");
  if (claimed.has(id)) throw new Error("이미 보상을 받은 업적이에요");
  claimed.add(id);
  const totalPoint = addMyPoint(item.rewardPoint);
  return { id, point: item.rewardPoint, totalPoint };
}
