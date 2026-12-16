import { useNavigate } from "react-router-dom";
import { PATHS } from "../../routes/paths";
import CollectionCard from "./CollectionCard";
import { collectionPercent } from "./collectionText";
import "../../styles/PricePopup.css"; // .popup-dim 같이 써요
import "../../styles/Collection.css";

/**
 * K-05 도감 등록 팝업 (C-04 순환 보상 뒤, 처음 순환한 품목일 때)
 * @param {{ no: number, name: string, food: string, registered: number, total: number, partner: string }} collection
 * @param {() => void} onClose 확인 (다음 팝업이 있으면 이어서 떠요)
 */
function CollectionRegisteredPopup({ collection, onClose }) {
  const navigate = useNavigate();
  const percent = collectionPercent(collection.registered, collection.total);

  return (
    <div className="popup-dim" onClick={onClose}>
      <div
        className="collection-popup collection-popup--event"
        role="dialog"
        aria-modal="true"
        aria-labelledby="collection-registered-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="collection-registered-title" className="collection-popup__headline">
          도감에 새로 등록!
        </h2>
        <ul className="collection-popup__card">
          <CollectionCard entry={{ ...collection, collected: true, isNew: true }} />
        </ul>
        <div className="collection-progress">
          <strong className="collection-progress__count">
            {collection.registered} / {collection.total}
          </strong>
          <div
            className="collection-progress__bar"
            role="progressbar"
            aria-label="도감 수집률"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
          >
            <span className="collection-progress__fill" style={{ width: `${percent}%` }} />
          </div>
          <span className="collection-progress__percent">{percent}%</span>
        </div>
        <p className="collection-popup__desc">거래를 함께한 {collection.partner}의 도감에도 기록돼요</p>
        <div className="collection-popup__actions">
          <button type="button" className="collection-button collection-button--outline" onClick={() => navigate(PATHS.collection)}>
            도감 보기
          </button>
          <button type="button" className="collection-button collection-button--main" onClick={onClose} autoFocus>
            확인
          </button>
        </div>
      </div>
    </div>
  );
}

export default CollectionRegisteredPopup;
