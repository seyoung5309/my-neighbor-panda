// 내 상점(메인) 화면용 가짜 API.
// TODO(API 연결): 백엔드 API가 나오면 이 함수 안만 fetch 호출로 바꿔요.
// 화면은 아래 반환 모양만 알고 있어요.

const wait = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * 내 상점 정보
 * @returns {Promise<{
 *   shopName: string,
 *   exp: number, expMax: number,        // 상점 성장 경험치 (36/60)
 *   coins: number,                      // 보유 코인 (120 → "120M")
 *   cheekColor: string, apronColor: string, // 내 판다 색 (pandaColors.js key)
 *   pick: { itemName: string, count: number } | null, // 받은 PICK 알림 말풍선
 *   shelfSize: number,                  // 매대 칸 수
 *   shelf: Array<{ id: string, food: string, share?: boolean, price?: number }>
 * }>}
 */
export async function getMyShop() {
  await wait();
  return {
    shopName: "서현이네 상점",
    exp: 36,
    expMax: 60,
    coins: 120,
    cheekColor: "yellow",
    apronColor: "green",
    pick: { itemName: "계란", count: 1 },
    shelfSize: 4,
    shelf: [
      { id: "item-1", food: "lettuce", share: true },
      { id: "item-2", food: "egg", price: 20 },
      { id: "item-3", food: "apple", price: 15 },
    ],
  };
}

/**
 * 진열할 수 있는 보관함 식자재 (소비기한 임박순, 지난 것은 빼고)
 * @returns {Promise<Array<{ id: string, food: string, count: number, dDay: number, storage: string }>>}
 */
export async function getDisplayableItems() {
  await wait();
  const items = [
    { id: "s-1", food: "milk", count: 2, dDay: 1, storage: "냉장" },
    { id: "s-2", food: "tomato", count: 3, dDay: 2, storage: "냉장" },
    { id: "s-3", food: "carrot", count: 2, dDay: 3, storage: "냉장" },
    { id: "s-4", food: "mushroom", count: 1, dDay: 4, storage: "냉장" },
    { id: "s-5", food: "cheese", count: 1, dDay: 6, storage: "냉장" },
    { id: "s-6", food: "pork", count: 1, dDay: 9, storage: "냉동" },
  ];
  return items.filter((item) => item.dDay >= 0).sort((a, b) => a.dDay - b.dDay);
}

/**
 * 매대에 진열하기 (price 0 = 나눔)
 * @returns {Promise<{ id: string }>}
 */
export async function displayItem({ itemId, quantity, price }) {
  await wait(400);
  console.log("[mock] 진열 요청", { itemId, quantity, price });
  return { id: `shelf-${itemId}` };
}
