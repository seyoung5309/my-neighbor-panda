import { findFood } from "../../constants/foods";
import "../../styles/PricePopup.css"; // .popup-dim 같이 써요
import "../../styles/Storage.css";

/**
 * P-07 삭제 확인 팝업 (P-05 시트 대신 떠요).
 *
 * @param {object} item 보관함 식자재 { name, food, quantity, photoUrl }
 * @param {boolean} submitting 삭제 요청 중이면 true
 * @param {() => void} onCancel 취소 → 상세 시트로 돌아가요
 * @param {() => void} onConfirm 삭제하기
 */
function DeleteItemPopup({ item, submitting, onCancel, onConfirm }) {
  const food = findFood(item.food);
  const icon = food.icon ?? item.photoUrl;

  return (
    <div className="popup-dim" onClick={onCancel}>
      <div
        className="pantry-popup"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-popup-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="delete-popup__head">
          <div className="delete-popup__visual" aria-hidden="true">
            <span className="delete-popup__circle">
              {icon && <img src={icon} alt="" className="delete-popup__food" />}
            </span>
            <span className="delete-popup__x">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M2.9 2.9l8.2 8.2M11.1 2.9l-8.2 8.2" stroke="#fff" strokeWidth="2.1" strokeLinecap="round" />
              </svg>
            </span>
          </div>
          <h2 id="delete-popup-title" className="pantry-popup__title">
            {item.name} {item.quantity}개를 삭제할까요?
          </h2>
          <p className="delete-popup__desc">
            삭제하면 보관함에서 사라지고
            <br />
            되돌릴 수 없어요.
          </p>
        </div>

        <p className="delete-popup__notice">
          아직 먹을 수 있다면 상점에 올려 나눠 보세요.
          <br />
          소비기한이 지나 지운 식자재는
          <br />
          폐기 기록에 남아요.
        </p>

        <div className="pantry-popup__row">
          <button type="button" className="pantry-button pantry-button--gray" onClick={onCancel}>
            취소
          </button>
          <button
            type="button"
            className="pantry-button pantry-button--danger"
            onClick={onConfirm}
            disabled={submitting}
          >
            {submitting ? "삭제하는 중…" : "삭제하기"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default DeleteItemPopup;
