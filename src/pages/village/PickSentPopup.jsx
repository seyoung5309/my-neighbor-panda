import pinIcon from "../../assets/icons/pin.svg";
import { formatPrice, productTitle } from "./product";
import "../../styles/PricePopup.css"; // .popup-dim 같이 써요

/**
 * V-05 PICK 보냄 팝업
 *
 * @param {object} product 방금 PICK한 상품
 * @param {string} ownerNickname 판매자 닉네임
 * @param {() => void} onClose 확인
 * @param {() => void} onHistory 거래 내역에서 보기
 */
function PickSentPopup({ product, ownerNickname, onClose, onHistory }) {
  return (
    <div className="popup-dim" onClick={onClose}>
      <div
        className="village-popup village-popup--sent"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pick-sent-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="village-popup__body">
          {/* 피그마 starburst 그림은 비어 있어서 핀 아이콘만 그려요 */}
          <span className="village-popup__pin">
            <img src={pinIcon} alt="" />
          </span>
          <h2 id="pick-sent-title" className="village-popup__title">
            PICK을 보냈어요!
          </h2>
          <p className="village-popup__desc">
            <span className="village-popup__line">{ownerNickname}가 답할 때까지 기다려 주세요.</span>
            <span className="village-popup__line">수락되면 알림과 함께 채팅방이 열려요.</span>
          </p>
          <p className="village-popup__tags">
            <span className="village-badge village-badge--soft">
              {productTitle(product)} · {formatPrice(product.price)}
            </span>
            <span className="village-badge village-badge--yellow">응답 대기</span>
          </p>
        </div>

        <div className="village-popup__sent-actions">
          <button type="button" className="village-button" onClick={onClose}>
            확인
          </button>
          <button type="button" className="village-popup__link" onClick={onHistory}>
            거래 내역에서 보기
          </button>
        </div>
      </div>
    </div>
  );
}

export default PickSentPopup;
