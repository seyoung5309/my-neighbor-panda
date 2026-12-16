import { useEffect, useState } from "react";
import { findFood } from "../../constants/foods";
import { getMyCoins, sendPick } from "../../services/mock/villageApi";
import coinIcon from "../../assets/icons/coin.svg";
import { productDDay, productTitle } from "./product";
import "../../styles/PricePopup.css"; // .popup-dim 같이 써요

/**
 * V-04 PICK 확인 팝업. 내 마일리지로 살 수 있는지 보여주고 PICK을 보내요.
 * 마일리지는 거래가 완료될 때 빠져서, 지금은 "남을 금액"만 보여줘요.
 *
 * @param {object} product 매대 상품
 * @param {string} shopName "토마토할머니네"
 * @param {() => void} onClose 취소·바깥 누르기
 * @param {() => void} onSent 보내기 성공
 */
function SendPickPopup({ product, shopName, onClose, onSent }) {
  const food = findFood(product.food);
  const [coins, setCoins] = useState(null); // 불러오기 전 null
  const [loadError, setLoadError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    // TODO(API 연결): getMyCoins를 실제 백엔드 호출로 바꿔요
    getMyCoins()
      .then((data) => !cancelled && setCoins(data.coins))
      .catch(() => !cancelled && setLoadError(true));
    return () => {
      cancelled = true;
    };
  }, []);

  const free = product.price === 0;
  const short = coins !== null && product.price > coins; // 마일리지 부족

  // 안내 글은 문장마다 줄을 나눠서, 좁은 화면에서도 문장 중간에 어색하게 끊기지 않게 해요
  const guideLines = short
    ? [`마일리지가 ${product.price - coins} M 부족해요.`, "나눔하거나 거래를 마치면 마일리지가 쌓여요."]
    : free
      ? ["나눔 상품이라 마일리지가 들지 않아요.", "판매자가 수락하면 채팅방이 열려요."]
      : [`지금은 잔액만 확인하고, 거래가 완료될 때 ${product.price} M이 차감돼요.`, "판매자가 수락하면 채팅방이 열려요."];

  const handleSend = async () => {
    setSubmitting(true);
    setError("");
    try {
      // TODO(API 연결): sendPick을 실제 백엔드 호출로 바꿔요
      await sendPick(product.id);
      onSent();
    } catch (err) {
      setError(err.message || "PICK을 보내지 못했어요. 잠시 후 다시 시도해 주세요.");
      setSubmitting(false);
    }
  };

  return (
    <div className="popup-dim" onClick={submitting ? undefined : onClose}>
      <div
        className="village-popup"
        role="dialog"
        aria-modal="true"
        aria-labelledby="send-pick-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="village-popup__body">
          <span className="village-popup__food">{food.icon && <img src={food.icon} alt="" />}</span>
          <h2 id="send-pick-title" className="village-popup__title">
            {productTitle(product)}를
            <br />
            PICK할까요?
          </h2>
          <p className="village-popup__sub">
            {shopName} · 소비기한 {productDDay(product)}
          </p>
        </div>

        <dl className="pick-price">
          <div className="pick-price__row">
            <dt>상품 가격</dt>
            <dd>{free ? "나눔" : `${product.price} M`}</dd>
          </div>
          <div className="pick-price__row">
            <dt>
              <img src={coinIcon} alt="" className="pick-price__coin" />내 마일리지
            </dt>
            <dd className={short ? "pick-price__short" : undefined}>
              {coins === null
                ? loadError
                  ? "확인 못 함"
                  : "확인 중…"
                : free
                  ? `${coins} M`
                  : `${coins} M → ${coins - product.price} M`}
            </dd>
          </div>
        </dl>

        <p className="village-popup__guide">
          {guideLines.map((line) => (
            <span key={line} className="village-popup__line">
              {line}
            </span>
          ))}
        </p>

        {error && (
          <p className="village-popup__error" role="alert">
            {error}
          </p>
        )}

        <div className="village-popup__actions">
          <button type="button" className="village-button village-button--ghost" onClick={onClose} disabled={submitting}>
            취소
          </button>
          <button
            type="button"
            className="village-button"
            onClick={handleSend}
            disabled={submitting || coins === null || short}
          >
            {submitting ? "보내는 중…" : "PICK 보내기"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default SendPickPopup;
