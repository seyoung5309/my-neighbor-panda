// 식자재 등록(P-03)·수정(P-06)에서 쓰는 분류와 품목 목록.
// TODO(API 연결): 대분류·소분류·품목(도감 번호)은 나중에 백엔드 도감 API에서 받아요.
//                 지금은 피그마에 나온 값으로 채워 뒀어요.

// 대분류 (피그마 P-03 순서) — 보관함 필터 칩도 이 순서를 써요
export const CATEGORIES = ["신선", "수산", "축산", "유제품", "가공", "기타"];

// 대분류별 소분류
export const SUB_CATEGORIES = {
  신선: ["채소", "과일", "버섯", "기타"],
  수산: ["생선", "조개", "해조류", "기타"],
  축산: ["돼지고기", "소고기", "닭고기", "기타"],
  유제품: ["우유", "치즈", "버터"],
  가공: ["통조림", "소스", "면", "기타"],
  기타: ["달걀", "기타"],
};

export const STORAGE_METHODS = ["냉장", "냉동", "실온"];

// 도감 품목 (번호는 피그마 K-01 식자재 도감 순서). 이름이 이 목록과 같으면 "도감 No.03 연결" 배지가 붙고 그림·분류가 자동으로 채워져요.
// group이 같은 품목끼리 "품목 고르기" 칩으로 보여줘요 (계란 · 메추리알 · 오리알)
// food: constants/foods.js 그림 key
export const FOOD_CATALOG = [
  { no: 1, name: "상추", food: "lettuce", group: "lettuce", category: "신선", sub: "채소" },
  { no: 2, name: "사과", food: "apple", group: "apple", category: "신선", sub: "과일" },
  { no: 3, name: "계란", food: "egg", group: "egg", category: "기타", sub: "달걀" },
  { no: null, name: "메추리알", food: "egg", group: "egg", category: "기타", sub: "달걀" },
  { no: null, name: "오리알", food: "egg", group: "egg", category: "기타", sub: "달걀" },
  { no: 4, name: "우유", food: "milk", group: "milk", category: "유제품", sub: "우유" },
  { no: null, name: "저지방 우유", food: "milk", group: "milk", category: "유제품", sub: "우유" },
  { no: null, name: "두유", food: "milk", group: "milk", category: "유제품", sub: "우유" },
  { no: 5, name: "당근", food: "carrot", group: "carrot", category: "신선", sub: "채소" },
  { no: 6, name: "토마토", food: "tomato", group: "tomato", category: "신선", sub: "채소" },
  { no: 7, name: "버섯", food: "mushroom", group: "mushroom", category: "신선", sub: "버섯" },
  { no: 8, name: "고등어", food: "fish", group: "fish", category: "수산", sub: "생선" },
  { no: 9, name: "치즈", food: "cheese", group: "cheese", category: "유제품", sub: "치즈" },
  { no: 10, name: "돼지고기", food: "pork", group: "pork", category: "축산", sub: "돼지고기" },
];

/** 이름과 똑같은 도감 품목 (없으면 null) */
export function findCatalogItem(name) {
  const trimmed = name.trim();
  return FOOD_CATALOG.find((item) => item.name === trimmed) ?? null;
}

/** 같은 묶음 품목들 (품목 고르기 칩) */
export function catalogGroup(group) {
  return FOOD_CATALOG.filter((item) => item.group === group);
}

/** 도감 번호 → "No.03" */
export function formatCollectionNo(no) {
  return `No.${String(no).padStart(2, "0")}`;
}

// 소비기한 며칠 전부터 "임박"인지 (P-03 안내: 임박 기준 3일 전)
export const EXPIRY_SOON_DAYS = 3;
