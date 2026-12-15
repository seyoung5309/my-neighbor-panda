import { findFood } from "../../constants/foods";
import arrowIcon from "../../assets/icons/arrowLong.svg";
import fridgeIcon from "../../assets/icons/fridgeStorage.svg";
import "../../styles/PricePopup.css"; // .popup-dim 같이 써요
import "../../styles/CancelDisplayPopup.css";

/**
 * S-06 진열 취소 확인 팝업 (S-04 바텀시트 위에 떠요).
 *
 * @param {object} item 매대 상품 { food, quantity, picks }
 * @param {boolean} submitting 취소 요청 중이면 true
 * @param {() => void} onCancel 아니요 → 상세 시트로 돌아가요
 * @param {() => void} onConfirm 되돌리기
 */
function CancelDisplayPopup({ item, submitting, onCancel, onConfirm }) {
  const food = findFood(item.food);

  return (
    <div
      className="popup-dim"
      onClick={onCancel}
    >
      <div
        className="cancel-popup"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="cancel-popup-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="cancel-popup__visual" aria-hidden="true">
          <span className="cancel-popup__circle">
            {food.icon && <img src={food.icon} alt="" className="cancel-popup__food" />}
          </span>
          <img src={arrowIcon} alt="" className="cancel-popup__arrow" />
          <span className="cancel-popup__circle cancel-popup__circle--fridge">
            <img src={fridgeIcon} alt="" className="cancel-popup__fridge" />
          </span>
        </div>

        <div className="cancel-popup__text">
          <h2 id="cancel-popup-title" className="cancel-popup__title">
            보관함으로 되돌릴까요?
          </h2>
          <p className="cancel-popup__desc">
            {food.name} {item.quantity}개가 매대에서 내려가고
            <br />
            보관함으로 다시 들어가요.
          </p>
          <p className="cancel-popup__notice">
            {item.picks.length > 0 && (
              <>
                받은 PICK {item.picks.length}건은 함께 취소돼요.
                <br />
              </>
            )}
            거래 신청중인 상품은 취소할 수 없어요.
          </p>
        </div>

        <div className="cancel-popup__actions">
          <button type="button" className="cancel-popup__no" onClick={onCancel}>
            아니요
          </button>
          <button
            type="button"
            className="cancel-popup__yes"
            onClick={onConfirm}
            disabled={submitting}
          >
            {submitting ? "되돌리는 중…" : "되돌리기"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default CancelDisplayPopup;
