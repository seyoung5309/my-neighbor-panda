import { useState } from "react";
import { Button } from "../../components/common";
import { findFood, formatDDay } from "../../constants/foods";
import coinIcon from "../../assets/icons/coin.svg";
import "../../styles/PricePopup.css";

const STEP = 10; // −/+ 한 번에 10 M씩
const MAX = 990;
const QUICK_PRICES = [0, 10, 20, 30]; // 0은 "나눔"

const priceLabel = (price) => (price === 0 ? "나눔" : `${price} M`);

/**
 * S-03 가격 정하기 팝업 (진열할 식자재 고르기 화면 위에 떠요).
 *
 * @param {object} item 고른 보관함 식자재 { food, dDay, storage }
 * @param {number} quantity 진열 수량
 * @param {boolean} submitting 진열 요청 중이면 true
 * @param {() => void} onCancel 취소
 * @param {(price: number) => void} onConfirm 진열하기 (price 0 = 나눔)
 */
function PricePopup({ item, quantity, submitting, onCancel, onConfirm }) {
  const [price, setPrice] = useState(10);
  const food = findFood(item.food);

  return (
    <div className="popup-dim" onClick={onCancel}>
      <div
        className="price-popup"
        role="dialog"
        aria-modal="true"
        aria-labelledby="price-popup-title"
        onClick={(e) => e.stopPropagation()} // 팝업 안을 눌렀을 때는 닫히지 않게
      >
        <div className="price-popup__head">
          <h2 id="price-popup-title" className="price-popup__title">
            가격 정하기
          </h2>
          <div className="price-popup__summary">
            {food.icon && <img src={food.icon} alt="" />}
            <div>
              <p className="price-popup__summary-name">
                {item.name ?? food.name} {quantity}개 진열
              </p>
              <p className="price-popup__summary-meta">
                소비기한 {formatDDay(item.dDay)}
                {item.storage && ` · ${item.storage}`}
              </p>
            </div>
          </div>
        </div>

        <div className="price-popup__price-area">
          <div className="price-popup__price">
            <button
              type="button"
              className="stepper__button stepper__button--large"
              onClick={() => setPrice((p) => p - STEP)}
              disabled={price <= 0}
              aria-label={`${STEP} M 내리기`}
            >
              −
            </button>
            <p className="price-popup__value">
              <img src={coinIcon} alt="" />
              {priceLabel(price)}
            </p>
            <button
              type="button"
              className="stepper__button stepper__button--large"
              onClick={() => setPrice((p) => p + STEP)}
              disabled={price >= MAX}
              aria-label={`${STEP} M 올리기`}
            >
              +
            </button>
          </div>

          <div className="price-popup__chips">
            {QUICK_PRICES.map((quick) => (
              <button
                key={quick}
                type="button"
                className={`price-chip${price === quick ? " price-chip--selected" : ""}`}
                onClick={() => setPrice(quick)}
                aria-pressed={price === quick}
              >
                {priceLabel(quick)}
              </button>
            ))}
          </div>

          <p className="price-popup__note">
            {price === 0
              ? "이웃이 PICK하고 거래가 끝나면 나눔으로 전해져요."
              : `이웃이 PICK하고 거래가 끝나면 ${price} M을 받아요.`}
          </p>
        </div>

        <div className="price-popup__actions">
          <button type="button" className="price-popup__cancel" onClick={onCancel}>
            취소
          </button>
          <Button
            className="price-popup__confirm"
            onClick={() => onConfirm(price)}
            disabled={submitting}
          >
            {submitting ? "진열하는 중…" : "진열하기"}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default PricePopup;
