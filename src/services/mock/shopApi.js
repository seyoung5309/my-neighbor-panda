// 내 상점(메인) 화면용 가짜 API.
// TODO(API 연결): 백엔드 API가 나오면 이 함수 안만 fetch 호출로 바꿔요.
// 화면은 아래 반환 모양만 알고 있어요.

import { loadSession } from "../authStorage";
import { DEFAULT_APRON, DEFAULT_CHEEK } from "../../constants/pandaColors";
import { getDisplayableStorageItems, returnFromDisplay, takeOutForDisplay } from "./storageApi";
import { openRoomFromPick } from "./chatApi";
import { getBalance } from "./walletStore";
import { findFood } from "../../constants/foods";

const wait = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms));

// 레벨업 팝업 미리보기: 주소 끝에 ?levelup 을 붙이면 바구니(Lv.2)가 된 직후 상태가 돼요 (예: /home?levelup)
const PREVIEW_LEVEL_UP = new URLSearchParams(window.location.search).has("levelup");
// 누적 포인트. 내 상점 경험치 바와 S-07 성장 정보가 같은 값을 써요
let myPoint = PREVIEW_LEVEL_UP ? 62 : 36;
let levelUpSeen = false; // 레벨업 팝업에서 확인을 눌렀는지 (서버가 기억하는 값 흉내)

/** 가짜 API끼리: 내 누적 포인트 (마이페이지 레벨 · 탈퇴 안내가 읽어요) */
export function getMyPoint() {
  return myPoint;
}

/** 가짜 API끼리: 업적 보상 포인트를 더해요 (collectionApi.claimAchievementReward). 더한 뒤 누적 포인트를 돌려줘요 */
export function addMyPoint(point) {
  myPoint += point;
  return myPoint;
}

/**
 * 내 상점 정보
 * @returns {Promise<{
 *   shopName: string,
 *   point: number,                      // 누적 포인트 (레벨·경험치 바는 constants/shopLevels.js로 계산해요)
 *   coins: number,                      // 보유 코인 (120 → "120M")
 *   cheekColor: string, apronColor: string, // 내 판다 색 (pandaColors.js key)
 *   unreadPicks: UnreadPick[],          // 아직 확인 안 한 PICK (말풍선은 이 중 하나만 골라 보여줘요)
 *   levelUp: { level: number } | null,  // 아직 안 본 레벨업 (S-08 팝업)
 *   shelfSize: number,                  // 매대 칸 수
 *   shelf: Array<{ id: string, food: string, share?: boolean, price?: number }>
 * }>}
 */
export async function getMyShop() {
  await wait();
  return {
    // 가짜 API는 닉네임으로 상점 이름을 만들어요 (실제 서버가 주는 이름을 그대로 보여줘요)
    shopName: `${loadSession()?.user?.nickname ?? "서현이"}네 상점`,
    point: myPoint,
    coins: getBalance(), // 마을 · 채팅과 같은 지갑 (거래 완료하면 늘어나요)
    // 내 판다 색: 실제 서버는 회원가입 때 저장한 색을 줘요. 가짜 API는 로그인 정보에서 꺼내요
    cheekColor: loadSession()?.user?.cheekColor ?? DEFAULT_CHEEK,
    apronColor: loadSession()?.user?.apronColor ?? DEFAULT_APRON,
    unreadPicks: collectUnreadPicks(),
    levelUp: PREVIEW_LEVEL_UP && !levelUpSeen ? { level: 2 } : null,
    shelfSize: 4,
    shelf: [
      { id: "item-1", food: "lettuce", share: true },
      { id: "item-2", food: "egg", price: 20 },
      { id: "item-3", food: "apple", price: 15 },
    ],
  };
}

/**
 * @typedef {{ pickId: string, itemId: string, food: string, minutesAgo: number }} UnreadPick
 */

/** 아직 확인 안 한 PICK 목록만 다시 받아요 (팝업을 본 뒤 말풍선을 바꿀 때) */
export async function getUnreadPicks() {
  await wait(150);
  return collectUnreadPicks();
}

/** PICK을 확인했다고 표시해요 (S-05 팝업을 열었을 때) */
export async function markPickSeen(pickId) {
  await wait(150);
  findPick(pickId).forEach((pick) => (pick.seen = true));
  return { pickId };
}

/**
 * 진열할 수 있는 보관함 식자재 (소비기한 임박순, 지난 것은 빼고)
 * 보관함 가짜 API(storageApi.js)와 같은 목록을 써서, 보관함에 새로 넣은 식자재도 바로 보여요.
 * @returns {Promise<Array<{ id: string, name: string, food: string | null, count: number, dDay: number, storage: string }>>}
 */
export function getDisplayableItems() {
  return getDisplayableStorageItems();
}

/**
 * 매대에 진열하기 (price 0 = 나눔)
 * @returns {Promise<{ id: string }>}
 */
export async function displayItem({ itemId, quantity, price }) {
  await wait(400);
  console.log("[mock] 진열 요청", { itemId, quantity, price });
  takeOutForDisplay(itemId, quantity); // 진열한 수량만큼 보관함에서 빠져요
  return { id: `shelf-${itemId}` };
}

// 매대 상품 상세 가짜 데이터 (getMyShop의 shelf id와 맞춰 둬요)
// 가짜 API끼리 상태를 나눠 쓰도록 여기 값을 직접 바꿔요 (새로고침하면 처음으로 돌아가요)
const SHELF_DETAILS = {
  "item-1": {
    food: "lettuce", quantity: 1, price: 0, status: "waiting", displayedDays: 1,
    category: "채소 › 잎채소", purchasedAt: "12월 10일", expiresAt: "12월 18일", dDay: 3,
    storage: "냉장", picks: [],
  },
  "item-2": {
    food: "egg", quantity: 4, price: 20, status: "waiting", displayedDays: 2,
    category: "기타 › 달걀", purchasedAt: "12월 1일", expiresAt: "12월 13일", dDay: 3,
    storage: "냉장",
    picks: [
      { id: "p-1", nickname: "토마토할머니", level: 4, levelName: "손수레", minutesAgo: 10, color: "#FF7E61", seen: false },
      { id: "p-2", nickname: "초록이네", level: 3, levelName: "돗자리", minutesAgo: 32, color: "#C0EBAC", seen: true },
    ],
  },
  "item-3": {
    food: "apple", quantity: 3, price: 15, status: "waiting", displayedDays: 0,
    category: "과일 › 사과", purchasedAt: "12월 8일", expiresAt: "12월 22일", dDay: 7,
    storage: "냉장",
    picks: [
      { id: "p-3", nickname: "옆집당근", level: 2, levelName: "바구니", minutesAgo: 5, color: "#FFEE2E", seen: false },
    ],
  },
};

function collectUnreadPicks() {
  return Object.entries(SHELF_DETAILS).flatMap(([itemId, detail]) =>
    detail.picks
      .filter((pick) => !pick.seen)
      .map((pick) => ({ pickId: pick.id, itemId, food: detail.food, minutesAgo: pick.minutesAgo }))
  );
}

function findPick(pickId) {
  return Object.values(SHELF_DETAILS).flatMap((d) => d.picks.filter((p) => p.id === pickId));
}

/**
 * S-04 내 진열 상품 상세
 * @returns {Promise<{
 *   id: string, food: string, quantity: number,
 *   price: number,                 // 0 = 나눔
 *   status: "waiting" | "trading", // 대기중 / 거래 신청중
 *   displayedDays: number,         // 진열한 지 n일
 *   category: string, purchasedAt: string, expiresAt: string, dDay: number, storage: string,
 *   picks: Array<{ id: string, nickname: string, level: number, levelName: string, minutesAgo: number, color: string, seen: boolean }>
 * }>}
 */
export async function getShelfItem(id) {
  await wait();
  const detail = SHELF_DETAILS[id];
  if (!detail) throw new Error("매대에 없는 상품이에요");
  return structuredClone({ id, ...detail }); // 화면이 가짜 데이터를 직접 바꾸지 않게 복사해요
}

/**
 * S-06 진열 취소 (보관함으로 되돌리기). 받은 PICK도 함께 취소돼요.
 * 거래 신청중인 상품은 백엔드가 거절해요.
 */
export async function cancelDisplay(id) {
  await wait(400);
  console.log("[mock] 진열 취소 요청", { id });
  if (SHELF_DETAILS[id]) returnFromDisplay(SHELF_DETAILS[id]); // 보관함으로 다시 들어가요
  delete SHELF_DETAILS[id];
  return { id };
}

/**
 * S-05 PICK 수락 → 채팅방이 열리고 상품은 거래 신청중, 다른 PICK은 자동 거절
 * @returns {Promise<{ chatRoomId: string }>}
 */
export async function acceptPick(pickId) {
  await wait(400);
  console.log("[mock] PICK 수락", { pickId });
  // 가짜 API끼리: 수락한 PICK으로 채팅방을 만들고, 상품은 거래 신청중으로 바꿔요
  const detail = Object.values(SHELF_DETAILS).find((d) => d.picks.some((p) => p.id === pickId));
  const pick = detail?.picks.find((p) => p.id === pickId);
  if (!pick) throw new Error("PICK을 찾을 수 없어요");
  detail.status = "trading";
  const chatRoomId = openRoomFromPick({
    pickId,
    nickname: pick.nickname,
    level: pick.level,
    color: pick.color,
    product: { food: detail.food, name: findFood(detail.food).name, quantity: detail.quantity, unit: "개", price: detail.price },
  });
  return { chatRoomId };
}

/** S-05 PICK 거절 */
export async function rejectPick(pickId) {
  await wait(400);
  console.log("[mock] PICK 거절", { pickId });
  Object.values(SHELF_DETAILS).forEach((d) => (d.picks = d.picks.filter((p) => p.id !== pickId)));
  return { pickId };
}

/**
 * S-07 상점 성장 정보
 * @returns {Promise<{
 *   point: number,   // 누적 포인트 (단계는 constants/shopLevels.js로 계산해요)
 *   history: Array<{ id: string, label: string, point: number, date: string }>  // 포인트 기록 (최근 순)
 * }>}
 */
export async function getShopGrowth() {
  await wait();
  return {
    point: myPoint,
    history: [
      { id: "h-1", label: "사과 나눔 완료", point: 10, date: "12월 14일" },
      { id: "h-2", label: "당근 거래 완료", point: 8, date: "12월 12일" },
      { id: "h-3", label: "첫 진열", point: 5, date: "12월 10일" },
      { id: "h-4", label: "상추 나눔 완료", point: 10, date: "12월 9일" },
      { id: "h-5", label: "마을 입주", point: 3, date: "12월 8일" },
    ],
  };
}

/** S-08 레벨업 팝업을 봤다고 알려요 (다시 뜨지 않게) */
export async function confirmLevelUp(level) {
  await wait(150);
  console.log("[mock] 레벨업 확인", { level });
  levelUpSeen = true;
  return { level };
}
