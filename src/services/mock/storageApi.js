// 보관함(P-01~07) 화면용 가짜 API.
// TODO(API 연결): 백엔드 API가 나오면 이 함수들 안만 api.get/post/... 호출로 바꿔요.
// 화면은 아래 반환 모양만 알고 있어요. 진열하기(S-02)도 여기 목록을 같이 써요.

import { addDays, daysUntil, today } from "../../utils/date";
import { FOOD_CATALOG } from "../../constants/foodCatalog";

const wait = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * @typedef {{
 *   id: string,
 *   name: string,               // 식자재 이름 (사용자가 입력)
 *   food: string | null,        // 그림 key (constants/foods.js). 도감에 없는 품목이면 null
 *   collectionNo: number | null,// 연결된 도감 번호
 *   category: string, sub: string, // 대분류 · 소분류
 *   quantity: number,
 *   storage: "냉장" | "냉동" | "실온",
 *   purchasedAt: string,        // "YYYY-MM-DD"
 *   expiresAt: string,          // "YYYY-MM-DD" 소비기한
 *   photoUrl: string | null,    // 등록할 때 찍은 사진
 * }} StorageItem
 * 진열한 식자재는 보관함에서 빠져서 이 목록에 없어요 (내 상점 매대에만 있어요)
 */

// 가짜 데이터: 날짜는 오늘 기준으로 만들어서 언제 열어도 D-n이 비슷하게 보여요
// 새로고침하면 처음으로 돌아가요
let items = [
  { id: "f-2", name: "계란", food: "egg", collectionNo: 3, category: "기타", sub: "달걀", quantity: 4, storage: "냉장", purchasedAt: addDays(-12), expiresAt: addDays(2), photoUrl: null },
  { id: "f-3", name: "사과", food: "apple", collectionNo: 2, category: "신선", sub: "과일", quantity: 4, storage: "냉장", purchasedAt: addDays(-5), expiresAt: addDays(8), photoUrl: null },
  { id: "f-4", name: "우유", food: "milk", collectionNo: 4, category: "유제품", sub: "우유", quantity: 2, storage: "냉장", purchasedAt: addDays(-10), expiresAt: addDays(1), photoUrl: null },
  { id: "f-5", name: "토마토", food: "tomato", collectionNo: 5, category: "신선", sub: "채소", quantity: 3, storage: "냉장", purchasedAt: addDays(-4), expiresAt: addDays(2), photoUrl: null },
  { id: "f-6", name: "당근", food: "carrot", collectionNo: 6, category: "신선", sub: "채소", quantity: 2, storage: "냉장", purchasedAt: addDays(-6), expiresAt: addDays(3), photoUrl: null },
  { id: "f-7", name: "버섯", food: "mushroom", collectionNo: 7, category: "신선", sub: "버섯", quantity: 1, storage: "냉장", purchasedAt: addDays(-2), expiresAt: addDays(4), photoUrl: null },
  { id: "f-8", name: "치즈", food: "cheese", collectionNo: 8, category: "유제품", sub: "치즈", quantity: 1, storage: "냉장", purchasedAt: addDays(-7), expiresAt: addDays(6), photoUrl: null },
  { id: "f-9", name: "돼지고기", food: "pork", collectionNo: 9, category: "축산", sub: "돼지고기", quantity: 1, storage: "냉동", purchasedAt: addDays(-1), expiresAt: addDays(9), photoUrl: null },
];
let nextId = 10;

const byExpiry = (a, b) => a.expiresAt.localeCompare(b.expiresAt);

/** 가짜 API끼리: 보관함 식자재 종류 수 (마이페이지 "내 보관함 13개"). 실제 서버는 마이페이지 응답에 숫자로 줘요 */
export function countStorageItems() {
  return items.length;
}

/**
 * P-01 보관함 목록 (소비기한 빠른 순)
 * @returns {Promise<StorageItem[]>}
 */
export async function getStorageItems() {
  await wait();
  return structuredClone([...items].sort(byExpiry)); // 화면이 가짜 데이터를 직접 바꾸지 않게 복사해요
}

/** P-05 식자재 상세 · P-06 수정 화면 처음 값 */
export async function getStorageItem(id) {
  await wait(200);
  const item = items.find((it) => it.id === id);
  if (!item) throw new Error("보관함에 없는 식자재예요");
  return structuredClone(item);
}

/**
 * P-02 사진 → AI 추천 품목 · 소비기한 추측
 * TODO(API 연결): POST /storage/recognize 에 사진(FormData "photo")을 올리고 결과를 받아요.
 * 백엔드가 AI에게 "도감 품목 목록 안에서만 골라 줘"라고 물어보고, 후보를 확신도 순으로 돌려줘요.
 * 화면 쪽 규칙(몇 개 보여줄지, 언제 이름을 미리 넣을지)은 pages/storage/suggestions.js에 있어요.
 * 가짜 API는 계란 사진이라고 추측해요. 못 알아보면 candidates를 빈 배열로 줘서 직접 입력하게 해요.
 * @param {File} photo
 * @returns {Promise<{ candidates: { name: string, confidence: number }[], expiresAt: string | null }>}
 *   confidence: 0~1 (AI 확신도), expiresAt: 추천 소비기한 "YYYY-MM-DD" (모르면 null)
 */
export async function recognizePhoto(photo) {
  await wait(800);
  console.log("[mock] 사진 인식 요청", photo?.name);
  return {
    candidates: [
      { name: "계란", confidence: 0.92 },
      { name: "메추리알", confidence: 0.41 },
      { name: "오리알", confidence: 0.12 },
    ],
    expiresAt: addDays(12),
  };
}

/**
 * P-03 보관함에 넣기
 * @param {Omit<StorageItem, "id">} form
 * @returns {Promise<StorageItem>}
 */
export async function createStorageItem(form) {
  await wait(400);
  // TODO(API 연결): 사진 파일은 multipart(FormData)로 올리고, 서버가 준 사진 주소를 써요
  const item = { ...form, id: `f-${nextId++}` };
  items.push(item);
  console.log("[mock] 보관함 등록", item);
  return structuredClone(item);
}

/** P-06 저장하기 */
export async function updateStorageItem(id, form) {
  await wait(400);
  const index = items.findIndex((it) => it.id === id);
  if (index < 0) throw new Error("보관함에 없는 식자재예요");
  items[index] = { ...items[index], ...form, id };
  console.log("[mock] 보관함 수정", items[index]);
  return structuredClone(items[index]);
}

/** P-07 삭제하기 (소비기한이 지난 식자재는 서버가 폐기 기록에 남겨요) */
export async function deleteStorageItem(id) {
  await wait(400);
  items = items.filter((it) => it.id !== id);
  console.log("[mock] 보관함 삭제", { id });
  return { id };
}

/**
 * S-02 진열할 수 있는 식자재: 소비기한이 지나지 않은 것 (임박순)
 * @returns {Promise<Array<{ id: string, name: string, food: string | null, count: number, dDay: number, storage: string }>>}
 */
export async function getDisplayableStorageItems() {
  await wait();
  return items
    .filter((it) => daysUntil(it.expiresAt) >= 0)
    .sort(byExpiry)
    .map((it) => ({
      id: it.id,
      name: it.name,
      food: it.food,
      count: it.quantity,
      dDay: daysUntil(it.expiresAt),
      storage: it.storage,
    }));
}

/**
 * S-03에서 진열하면 진열한 수량만큼 보관함에서 빠져요. 전부 진열하면 카드가 없어져요.
 * 예) 계란 4개 중 2개 진열 → 보관함에는 계란 x2만 남아요
 * TODO(API 연결): 실제로는 진열 API가 보관함 수량을 같이 줄여 줘요. 이 함수는 가짜 API에서만 써요.
 */
export function takeOutForDisplay(id, quantity) {
  const item = items.find((it) => it.id === id);
  if (!item) return;
  item.quantity -= quantity;
  if (item.quantity <= 0) items = items.filter((it) => it.id !== id);
}

/**
 * S-06 진열 취소 → 매대에서 내린 식자재를 보관함에 다시 넣어요.
 * TODO(API 연결): 실제로는 진열 취소 API가 보관함으로 되돌려 줘요. 이 함수는 가짜 API에서만 써요.
 * @param {{ food: string, quantity: number, storage: string, dDay: number }} shelfItem
 */
export function returnFromDisplay({ food, quantity, storage, dDay }) {
  const catalog = FOOD_CATALOG.find((it) => it.food === food && it.no);
  items.push({
    id: `f-${nextId++}`,
    name: catalog?.name ?? food,
    food,
    collectionNo: catalog?.no ?? null,
    category: catalog?.category ?? "기타",
    sub: catalog?.sub ?? "기타",
    quantity,
    storage,
    purchasedAt: today(),
    expiresAt: addDays(dDay),
    photoUrl: null,
  });
}
