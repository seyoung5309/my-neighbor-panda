import lettuce from "../assets/foods/lettuce.svg";
import egg from "../assets/foods/egg.svg";
import apple from "../assets/foods/apple.svg";

// 식자재 종류별 그림과 카드 배경색 (피그마 "내 매대" 카드 기준)
// 새 식자재 그림이 생기면 여기에 한 줄씩 추가해요.
export const FOODS = {
  lettuce: { name: "상추", icon: lettuce, background: "#C0EBAC" },
  egg: { name: "계란", icon: egg, background: "#FFF5E3" },
  apple: { name: "사과", icon: apple, background: "#FF9D93" },
};

export function findFood(key) {
  return FOODS[key] ?? { name: key, icon: null, background: "var(--color-gray-100)" };
}
