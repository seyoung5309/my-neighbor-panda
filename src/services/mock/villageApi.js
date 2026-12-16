// 마을(V-01~06) 화면용 가짜 API.
// TODO(API 연결): 백엔드 API가 나오면 이 함수들 안만 api.get/post 호출로 바꿔요.
// 화면은 아래 반환 모양만 알고 있어요. 상점 단계 이름·그림은 프론트(constants/shopLevels.js)가 level로 찾아요.

import { addDays } from "../../utils/date";
import { getBalance } from "./walletStore";
import { getMyVillageName } from "./mypageApi";

const wait = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * @typedef {{
 *   id: string,
 *   name: string,          // 상점 이름 ("토마토할머니네")
 *   level: number,         // 상점 단계 1~7
 *   items: string[],       // 매대에 있는 상품 이름 (목록 줄에 "계란, 토마토, 버섯"으로 보여요)
 *   newCount: number,      // 내가 아직 안 본 새 상품 수 (0이면 NEW 배지 없음, 상점을 열면 0이 돼요)
 *   recentCount: number,   // 최근에 새로 올라온 상품 수 (내가 봤는지와 상관없음. 0보다 크면 "새 상품이 올라온 상점"에 나와요)
 *   productCount: number,  // 매대 상품 수
 *   newAt: string | null,  // 마지막으로 새 상품이 올라온 때 (새 상품순 정렬)
 * }} VillageShop
 */

/** @type {VillageShop[]} */
const SHOPS = [
  { id: "s-1", name: "토마토할머니네", level: 4, items: ["계란", "토마토", "우유", "버섯"], newCount: 3, recentCount: 3, productCount: 4, newAt: "2026-12-16T09:10:00" },
  { id: "s-2", name: "동네빵집", level: 5, items: ["식빵", "우유"], newCount: 1, recentCount: 1, productCount: 2, newAt: "2026-12-16T08:40:00" },
  { id: "s-3", name: "초록이네", level: 3, items: ["사과"], newCount: 1, recentCount: 1, productCount: 1, newAt: "2026-12-16T07:05:00" },
  { id: "s-4", name: "고양이네", level: 2, items: ["귤", "감자"], newCount: 0, recentCount: 0, productCount: 2, newAt: "2026-12-15T18:20:00" },
  { id: "s-5", name: "새싹이네", level: 1, items: ["상추"], newCount: 0, recentCount: 0, productCount: 1, newAt: "2026-12-15T12:00:00" },
  { id: "s-6", name: "햇살반찬", level: 3, items: ["김치", "나물"], newCount: 0, recentCount: 0, productCount: 3, newAt: "2026-12-14T19:30:00" },
  { id: "s-7", name: "별이네", level: 2, items: ["당근"], newCount: 0, recentCount: 0, productCount: 1, newAt: "2026-12-14T10:00:00" },
];

/**
 * V-01 마을 홈
 * @returns {Promise<{
 *   name: string,                 // "망원동 마을"
 *   neighborCount: number, storeCount: number,
 *   coins: number,                // 내 마일리지
 *   myLevel: number,              // 내 상점 단계 (지도 가운데 "내 상점" 그림)
 *   mapShops: VillageShop[],      // 지도에 보여줄 이웃 상점 (앞에서 4곳만 그려요)
 *   newShops: VillageShop[],      // 최근 새 상품이 올라온 상점 (recentCount > 0, 새 상품순, 최대 3곳)
 * }>}
 */
export async function getMyVillage() {
  await wait();
  const byNew = [...SHOPS].sort((a, b) => (b.newAt ?? "").localeCompare(a.newAt ?? ""));
  return structuredClone({
    // 가짜 API는 회원가입 때 고른 마을과 상관없이 망원동이에요 (실제 서버는 내 마을을 줘요)
    name: getMyVillageName(), // M-05에서 옮기면 바뀌어요
    neighborCount: 23,
    storeCount: 18,
    coins: getBalance(), // 내 상점 · 채팅과 같은 지갑
    myLevel: 1,
    mapShops: byNew.slice(0, 4),
    // 내가 열어 본 상점도 빼지 않아요 (NEW 배지만 사라지고 "상품 n개"로 보여요)
    newShops: byNew.filter((s) => s.recentCount > 0).slice(0, 3),
  });
}

const SORTS = {
  new: (a, b) => (b.newAt ?? "").localeCompare(a.newAt ?? ""),
  level: (a, b) => b.level - a.level || a.name.localeCompare(b.name, "ko"),
  name: (a, b) => a.name.localeCompare(b.name, "ko"),
};

/**
 * V-06 이웃 상점 전체 보기
 * @param {"new" | "level" | "name"} sort 새 상품순 / 레벨 높은 순 / 이름순
 * @returns {Promise<{ villageName: string, storeCount: number, shops: VillageShop[] }>}
 */
export async function getVillageShops(sort = "new") {
  await wait();
  return structuredClone({
    villageName: getMyVillageName(),
    storeCount: 18,
    shops: [...SHOPS].sort(SORTS[sort] ?? SORTS.new),
  });
}

/**
 * @typedef {{
 *   id: string,
 *   food: string | null,      // 그림 key (constants/foods.js)
 *   name: string,             // "계란"
 *   quantity: number, unit: string, // 4 + "개" → "계란 4개"
 *   price: number,            // 0 = 나눔
 *   status: "waiting" | "trading" | "done", // 대기중 / 거래 신청중 / 거래 완료
 *   myPick: boolean,          // 내가 이미 PICK을 보냈는지 (응답 기다리는 중)
 *   purchasedAt: string, expiresAt: string, // "YYYY-MM-DD"
 *   storage: string,
 *   photoUrl: string | null,  // 판매자가 올린 실제 사진
 * }} NeighborProduct
 */

// 상점별 매대 상품 (가짜 데이터: 날짜는 오늘 기준)
const PRODUCTS = {
  "s-1": [
    { id: "p-11", food: "egg", name: "계란", quantity: 4, unit: "개", price: 20, status: "waiting", myPick: false, purchasedAt: addDays(-15), expiresAt: addDays(3), storage: "냉장", photoUrl: null },
    { id: "p-12", food: "tomato", name: "토마토", quantity: 3, unit: "개", price: 0, status: "waiting", myPick: false, purchasedAt: addDays(-5), expiresAt: addDays(2), storage: "냉장", photoUrl: null },
    { id: "p-13", food: "milk", name: "우유", quantity: 1, unit: "개", price: 10, status: "trading", myPick: false, purchasedAt: addDays(-9), expiresAt: addDays(1), storage: "냉장", photoUrl: null },
    { id: "p-14", food: "mushroom", name: "버섯", quantity: 1, unit: "팩", price: 15, status: "waiting", myPick: false, purchasedAt: addDays(-2), expiresAt: addDays(4), storage: "냉장", photoUrl: null },
  ],
  "s-3": [
    { id: "p-31", food: "apple", name: "사과", quantity: 2, unit: "개", price: 15, status: "waiting", myPick: false, purchasedAt: addDays(-3), expiresAt: addDays(7), storage: "실온", photoUrl: null },
  ],
};

// 상점 주인 정보 (가짜 데이터)
const OWNERS = {
  "s-1": { ownerNickname: "토마토할머니", cheekColor: "red", apronColor: "orange", shareCount: 18, tradeCount: 24 },
  "s-2": { ownerNickname: "빵집사장", cheekColor: "orange", apronColor: "yellow", shareCount: 30, tradeCount: 41 },
  "s-3": { ownerNickname: "초록이", cheekColor: "green", apronColor: "blue", shareCount: 6, tradeCount: 9 },
};

/**
 * V-02 이웃 상점
 * @returns {Promise<{
 *   id: string, name: string, level: number,
 *   ownerNickname: string, cheekColor: string, apronColor: string, // 주인 판다 색 (pandaColors.js key)
 *   shareCount: number, tradeCount: number,                        // 나눔 n회 · 거래 n회
 *   products: NeighborProduct[],                                   // 매대 상품 (소비기한 임박순)
 * }>}
 */
export async function getNeighborShop(shopId) {
  await wait();
  const shop = SHOPS.find((s) => s.id === shopId);
  if (!shop) throw new Error("이 상점을 찾을 수 없어요");
  const owner = OWNERS[shopId] ?? {
    ownerNickname: shop.name.replace(/네$/, ""),
    cheekColor: "yellow",
    apronColor: "green",
    shareCount: 0,
    tradeCount: 0,
  };
  const products = [...(PRODUCTS[shopId] ?? [])].sort((a, b) => a.expiresAt.localeCompare(b.expiresAt));
  return structuredClone({ id: shop.id, name: shop.name, level: shop.level, ...owner, products });
}

/**
 * V-02 이웃 상점을 열었다고 알려요. 그 상점의 새 상품을 다 본 것으로 쳐서 newCount가 0이 돼요.
 * 그래서 마을 지도 · 새 상품 목록 · 전체 보기에서 그 상점의 NEW 배지가 사라져요 (목록에서 빠지지는 않아요).
 * 지도 자리(newAt 최근 순)는 그대로예요. 그 상점에 새 상품이 또 올라오면 NEW가 다시 붙어요.
 * @returns {Promise<{ shopId: string }>}
 */
export async function markShopSeen(shopId) {
  await wait(100);
  const shop = SHOPS.find((s) => s.id === shopId);
  if (shop) shop.newCount = 0;
  return { shopId };
}

/** V-04 내 마일리지 (PICK 보내기 전 잔액 확인) */
export async function getMyCoins() {
  await wait(150);
  return { coins: getBalance() };
}

/**
 * V-04 PICK 보내기. 마일리지는 거래가 완료될 때 빠져요 (지금은 잔액만 확인).
 * @returns {Promise<{ pickId: string }>}
 * @throws {Error} 대기중이 아닌 상품, 이미 PICK한 상품, 마일리지 부족
 */
export async function sendPick(productId) {
  await wait(400);
  const product = Object.values(PRODUCTS).flat().find((p) => p.id === productId);
  if (!product || product.status !== "waiting") throw new Error("지금은 PICK할 수 없는 상품이에요.");
  if (product.myPick) throw new Error("이미 PICK을 보낸 상품이에요.");
  if (product.price > getBalance()) throw new Error("마일리지가 부족해요.");
  product.myPick = true;
  console.log("[mock] PICK 보내기", { productId });
  return { pickId: `pick-${productId}` };
}
