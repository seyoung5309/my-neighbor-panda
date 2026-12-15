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
