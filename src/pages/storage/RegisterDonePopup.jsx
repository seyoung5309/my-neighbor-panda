import { useNavigate } from "react-router-dom";
import { findFood } from "../../constants/foods";
import { PATHS } from "../../routes/paths";
import { expiryOf } from "./expiry";
import "../../styles/PricePopup.css"; // .popup-dim 같이 써요
import "../../styles/Storage.css";

/**
 * P-04 등록 완료 팝업 (P-03에서 "보관함에 넣기" 후 보관함 위에 떠요).
 *
 * @param {object} item 방금 넣은 식자재
 * @param {() => void} onClose 보관함 보기 (팝업만 닫아요)
 */
function RegisterDonePopup({ item, onClose }) {
  const navigate = useNavigate();
  const food = findFood(item.food);
  const icon = food.icon ?? item.photoUrl;
  const expiry = expiryOf(item.expiresAt);

  return (
    <div className="popup-dim" onClick={onClose}>
      <div
        className="pantry-popup pantry-popup--done"
        role="dialog"
        aria-modal="true"
        aria-labelledby="register-done-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="register-done__head">
          <span className="register-done__visual" aria-hidden="true">
            {icon && <img src={icon} alt="" />}
          </span>
          <h2 id="register-done-title" className="pantry-popup__title">
            보관함에 넣었어요!
          </h2>
          <div className="register-done__badges">
            <span className="pantry-badge pantry-badge--light">
              {item.name} {item.quantity}개
            </span>
            <span className={`pantry-badge ${expiry.soon || expiry.expired ? "pantry-badge--coral" : "pantry-badge--lime"}`}>
              소비기한 {expiry.label}
            </span>
            <span className="pantry-badge pantry-badge--light">{item.storage}</span>
          </div>
          <p className="register-done__desc">상점에 진열하면 이웃이 PICK할 수 있어요.</p>
        </div>

        <div className="pantry-popup__buttons">
          <button
            type="button"
            className="pantry-button pantry-button--main"
            onClick={() => navigate(PATHS.shop.display, { state: { itemId: item.id } })}
            disabled={expiry.expired}
          >
            바로 진열하기
          </button>
          <div className="pantry-popup__row">
            <button
              type="button"
              className="pantry-button pantry-button--ghost"
              onClick={() => navigate(PATHS.storageNew)}
            >
              계속 등록
            </button>
            <button type="button" className="pantry-button pantry-button--outline" onClick={onClose}>
              보관함 보기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RegisterDonePopup;
