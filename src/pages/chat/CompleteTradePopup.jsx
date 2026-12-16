import { useState } from "react";
import { findFood } from "../../constants/foods";
import { completeTrade } from "../../services/mock/chatApi";
import { productTitle } from "./chatText";
import "../../styles/PricePopup.css"; // .popup-dim 같이 써요

/**
 * C-03 거래 완료 확인 팝업 (판매자만 봐요).
 *
 * @param {object} room 채팅방 (product 사용)
 * @param {() => void} onClose 아직요 · 바깥 누르기
 * @param {(reward: object) => void} onCompleted 완료 성공 → C-04 순환 보상으로
 */
function CompleteTradePopup({ room, onClose, onCompleted }) {
  const food = findFood(room.product.food);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const free = room.product.price === 0;

  const handleComplete = async () => {
    setSubmitting(true);
    setError("");
    try {
      // TODO(API 연결): completeTrade를 실제 백엔드 호출로 바꿔요
      const reward = await completeTrade(room.id);
      onCompleted(reward);
    } catch (err) {
      setError(err.message || "완료하지 못했어요. 잠시 후 다시 시도해 주세요.");
      setSubmitting(false);
    }
  };

  return (
    <div className="popup-dim" onClick={submitting ? undefined : onClose}>
      <div
        className="chat-popup"
        role="dialog"
        aria-modal="true"
        aria-labelledby="complete-trade-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="chat-popup__body">
          <span className="chat-popup__food">{food.icon && <img src={food.icon} alt="" />}</span>
          <h2 id="complete-trade-title" className="chat-popup__title">
            <span className="chat-line">{productTitle(room.product)} 거래를</span>
            <span className="chat-line">완료할까요?</span>
          </h2>
          <p className="chat-popup__sub">
            <span className="chat-line">완료하면 매대에서 사라지고</span>
            <span className="chat-line">다른 이웃에게 보이지 않아요.</span>
          </p>
        </div>

        <p className="chat-popup__info">
          판매자만 완료 처리해요.{" "}
          {free
            ? "나눔이라 마일리지는 오가지 않고, 두 사람 모두 성장 포인트를 받아요."
            : `완료하면 ${room.product.price}\u00a0M이 오가고, 두 사람 모두 성장 포인트를 받아요.`}
        </p>

        {error && (
          <p className="chat-popup__error" role="alert">
            {error}
          </p>
        )}

        <div className="chat-popup__actions">
          <button type="button" className="chat-button chat-button--ghost" onClick={onClose} disabled={submitting}>
            아직요
          </button>
          <button
            type="button"
            className="chat-button chat-button--coral"
            onClick={handleComplete}
            disabled={submitting}
          >
            {submitting ? "처리 중…" : "완료했어요"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default CompleteTradePopup;
