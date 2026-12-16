import lettuce from "../assets/foods/lettuce.svg";
import egg from "../assets/foods/egg.svg";
import apple from "../assets/foods/apple.svg";
import milk from "../assets/foods/milk.svg";
import tomato from "../assets/foods/tomato.svg";
import carrot from "../assets/foods/carrot.svg";
import mushroom from "../assets/foods/mushroom.svg";
import cheese from "../assets/foods/cheese.svg";
import pork from "../assets/foods/pork.svg";
import fish from "../assets/foods/fish.svg";

// 식자재 종류별 이름, 그림, 내 매대 카드 배경색 (피그마 "내 매대" 카드 기준)
// 새 식자재 그림이 생기면 여기에 한 줄씩 추가해요.
// 배경색이 피그마에 아직 없는 식자재는 아이보리(#FBF8F5)로 둬요.
export const FOODS = {
  lettuce: { name: "상추", icon: lettuce, background: "#C0EBAC" },
  egg: { name: "계란", icon: egg, background: "#FFF5E3" },
  apple: { name: "사과", icon: apple, background: "#FF9D93" },
  milk: { name: "우유", icon: milk, background: "#FBF8F5" },
  tomato: { name: "토마토", icon: tomato, background: "#FBF8F5" },
  carrot: { name: "당근", icon: carrot, background: "#FBF8F5" },
  mushroom: { name: "버섯", icon: mushroom, background: "#FBF8F5" },
  cheese: { name: "치즈", icon: cheese, background: "#FBF8F5" },
  pork: { name: "돼지고기", icon: pork, background: "#FBF8F5" },
  fish: { name: "고등어", icon: fish, background: "#FBF8F5" },
};

export function findFood(key) {
  return FOODS[key] ?? { name: key, icon: null, background: "var(--color-gray-100)" };
}

/** 소비기한 남은 날 → "D-1", 오늘이면 "D-DAY" */
export function formatDDay(dDay) {
  return dDay === 0 ? "D-DAY" : `D-${dDay}`;
}

/** 소비기한 배지 색: 2일 이하 코랄, 3일 노랑, 그 이상 회색 (피그마 S-02 기준) */
export function dDayTone(dDay) {
  if (dDay <= 2) return "urgent";
  if (dDay === 3) return "soon";
  return "normal";
}
