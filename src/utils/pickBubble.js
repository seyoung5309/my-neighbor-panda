import { findFood } from "../constants/foods";

/**
 * 내 상점 말풍선에 띄울 PICK 하나 고르기.
 * 기준: 아직 확인 안 한 PICK 중 "먼저 온 것"부터 (오래 기다린 이웃부터 답하게)
 * 확인하면 다음 PICK이 말풍선에 떠요.
 * 최근 것부터 보여주려면 sort의 b, a 순서만 바꾸면 돼요.
 *
 * @param {Array<{ pickId: string, itemId: string, food: string, minutesAgo: number }>} unreadPicks
 * @returns {{ pickId: string, itemId: string, itemName: string, count: number } | null}
 *   count: 그 상품에 확인 안 한 PICK 수 ("계란에 PICK 2건!")
 */
export function choosePickBubble(unreadPicks = []) {
  if (unreadPicks.length === 0) return null;
  const [first] = [...unreadPicks].sort((a, b) => b.minutesAgo - a.minutesAgo);
  return {
    pickId: first.pickId,
    itemId: first.itemId,
    itemName: findFood(first.food).name,
    count: unreadPicks.filter((pick) => pick.itemId === first.itemId).length,
  };
}
