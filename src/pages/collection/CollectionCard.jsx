import { findFood } from "../../constants/foods";
import { formatCollectionNo } from "../../constants/foodCatalog";

/**
 * 도감 칸 하나 (K-01 목록, K-05 등록 팝업).
 * 모은 품목은 번호 · 그림 · 이름, 아직 모르는 칸은 "?" · "아직 몰라요".
 *
 * @param {{ no: number, collected: boolean, name?: string, food?: string, isNew?: boolean }} entry
 * @param {() => void} [onClick] 모은 칸을 누르면 (K-02 상세)
 */
function CollectionCard({ entry, onClick }) {
  const no = formatCollectionNo(entry.no);

  if (!entry.collected) {
    return (
      <li className="collection-card collection-card--locked" aria-label={`${no} 아직 모르는 품목`}>
        <span className="collection-card__no">{no}</span>
        <span className="collection-card__question" aria-hidden="true">
          ?
        </span>
        <span className="collection-card__name" aria-hidden="true">
          아직 몰라요
        </span>
      </li>
    );
  }

  const food = findFood(entry.food);
  const content = (
    <>
      <span className="collection-card__no">{no}</span>
      {entry.isNew && <span className="collection-card__new">NEW</span>}
      {food.icon && <img src={food.icon} alt="" className="collection-card__icon" />}
      <span className="collection-card__name">{entry.name}</span>
    </>
  );

  return (
    <li className="collection-card">
      {onClick ? (
        <button type="button" className="collection-card__button" onClick={onClick} aria-label={`${no} ${entry.name}${entry.isNew ? " 새로 등록" : ""} 자세히 보기`}>
          {content}
        </button>
      ) : (
        <div className="collection-card__button">{content}</div>
      )}
    </li>
  );
}

export default CollectionCard;
