import { catalogGroup, findCatalogItem } from "../../constants/foodCatalog";

// AI 추천 품목을 "품목 고르기" 칩으로 바꾸는 규칙 (프론트에서만 정해요)
export const MAX_SUGGESTIONS = 3; // 칩은 최대 3개 (피그마 P-03과 같은 개수)
export const MIN_CONFIDENCE = 0.2; // 이보다 낮은 후보는 버려요
export const AUTO_FILL_CONFIDENCE = 0.5; // 1등 후보가 이 이상이면 이름 칸에 미리 넣어요

/**
 * 사진 인식 결과 → P-03 처음 값에 쓸 추천 정보
 * 1) 확신도 낮은 후보를 버리고 높은 순으로 줄 세워요
 * 2) 후보가 3개보다 적으면 1등 후보와 같은 묶음 품목(계란 → 메추리알·오리알)으로 채워요
 * 3) 1등 후보가 충분히 확실할 때만 이름을 미리 넣어요. 아니면 칩에서 직접 고르게 해요
 *
 * @param {{ candidates?: { name: string, confidence: number }[], expiresAt?: string } | null} result
 * @returns {{ names: string[], best: string | null, expiresAt: string }}
 */
export function toSuggestions(result) {
  const candidates = (result?.candidates ?? [])
    .filter((c) => c?.name?.trim() && c.confidence >= MIN_CONFIDENCE)
    .sort((a, b) => b.confidence - a.confidence);

  const names = [];
  const add = (name) => {
    const trimmed = name.trim();
    if (trimmed && !names.includes(trimmed) && names.length < MAX_SUGGESTIONS) names.push(trimmed);
  };
  candidates.forEach((c) => add(c.name));

  const top = candidates[0];
  const topItem = top ? findCatalogItem(top.name) : null;
  if (topItem) catalogGroup(topItem.group).forEach((item) => add(item.name));

  return {
    names,
    best: top && top.confidence >= AUTO_FILL_CONFIDENCE ? top.name.trim() : null,
    expiresAt: result?.expiresAt ?? "",
  };
}
