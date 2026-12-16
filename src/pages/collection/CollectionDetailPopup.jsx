import { useEffect } from "react";
import { findFood } from "../../constants/foods";
import { formatCollectionNo } from "../../constants/foodCatalog";
import { formatMonthDay, daysUntil } from "../../utils/date";
import "../../styles/PricePopup.css"; // .popup-dim 같이 써요

/** "12월 10일 (오늘)" · "12월 9일 (어제)" · "11월 2일" */
function firstDayLabel(dateString) {
  const diff = daysUntil(dateString);
  const suffix = diff === 0 ? " (오늘)" : diff === -1 ? " (어제)" : "";
  return `${formatMonthDay(dateString)}${suffix}`;
}

/**
 * K-02 도감 품목 상세 팝업
 * @param {{ no, name, food, category, sub, firstAt, count, partner }} entry 모은 품목
 * @param {() => void} onClose 닫기
 */
function CollectionDetailPopup({ entry, onClose }) {
  const food = findFood(entry.food);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="popup-dim" onClick={onClose}>
      <div
        className="collection-popup"
        role="dialog"
        aria-modal="true"
        aria-labelledby="collection-detail-title"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="collection-popup__no">{formatCollectionNo(entry.no)}</p>
        {food.icon && <img src={food.icon} alt="" className="collection-popup__icon" />}
        <div className="collection-popup__head">
          <h2 id="collection-detail-title" className="collection-popup__title">
            {entry.name}
          </h2>
          <span className="collection-popup__pill">
            {entry.category}
            {entry.sub && ` › ${entry.sub}`}
          </span>
        </div>
        <dl className="collection-popup__rows">
          <div className="collection-popup__row">
            <dt>처음 순환한 날</dt>
            <dd>{firstDayLabel(entry.firstAt)}</dd>
          </div>
          <div className="collection-popup__row">
            <dt>순환 횟수</dt>
            <dd>{entry.count}번</dd>
          </div>
          <div className="collection-popup__row">
            <dt>함께한 이웃</dt>
            <dd>{entry.partner}</dd>
          </div>
        </dl>
        <button type="button" className="collection-button collection-button--main" onClick={onClose} autoFocus>
          닫기
        </button>
      </div>
    </div>
  );
}

export default CollectionDetailPopup;
