// 캐릭터 꾸미기(회원가입 4/4) 색상표. 피그마 "색상 1 · 볼 색", "색상 2 · 앞치마 색상" 순서 그대로예요.
export const PANDA_COLORS = [
  { key: "red", name: "빨간", hex: "#FF7E61" },
  { key: "orange", name: "주황", hex: "#FFC671" },
  { key: "yellow", name: "노란", hex: "#FFF36B" },
  { key: "green", name: "녹색", hex: "#B3E820" },
  { key: "blue", name: "파란", hex: "#7CD2FB" },
];

// 처음 들어왔을 때 골라져 있는 색 (피그마: 노란 볼, 녹색 앞치마)
export const DEFAULT_CHEEK = "yellow";
export const DEFAULT_APRON = "green";

export const findColor = (key) => PANDA_COLORS.find((c) => c.key === key);
