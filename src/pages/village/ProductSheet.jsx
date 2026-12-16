import { findFood, dDayTone } from "../../constants/foods";
import { findLevel } from "../../constants/shopLevels";
import { daysUntil, formatMonthDay } from "../../utils/date";
import closeIcon from "../../assets/icons/close.svg";
import { STATUS_LABEL, formatPrice, pickState, productDDay, productTitle } from "./product";
import "../../styles/ShelfItemSheet.css"; // .sheet-dim, 2×2 정보 칸 같이 써요

/**
 * V-03 이웃 상품 상세 바텀시트 (V-02 이웃 상점 위에 떠요)
 *
 * @param {object} product 매대 상품 (villageApi NeighborProduct)
 * @param {object} shop 상점 { ownerNickname, level }
 * @param {() => void} onClose
 * @param {() => void} onPick PICK 보내기 (V-04 팝업으로)
 */
function ProductSheet({ product, shop, onClose, onPick }) {
  const food = findFood(product.food);
  const level = findLevel(shop.level);
  const state = pickState(product);
  const dDay = daysUntil(product.expiresAt);

  return (
    <div className="sheet-dim" onClick={onClose}>
      <section
        className="item-sheet product-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-sheet-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="item-sheet__close product-sheet__close" onClick={onClose} aria-label="닫기">
          <img src={closeIcon} alt="" />
        </button>

        <div className="product-sheet__photo">
          {product.photoUrl ? (
            <>
              <img src={product.photoUrl} alt={`${product.name} 실제 사진`} className="product-sheet__photo-img" />
              <span className="village-badge village-badge--ink product-sheet__photo-badge">실제 사진</span>
            </>
          ) : (
            food.icon && <img src={food.icon} alt="" className="product-sheet__photo-icon" />
          )}
        </div>

        <div className="product-sheet__heading">
          <h2 id="product-sheet-title" className="product-sheet__title">
            {productTitle(product)}
          </h2>
          <div className="product-sheet__tags">
            <span className="village-badge village-badge--ink">{formatPrice(product.price)}</span>
            <span className={`village-badge village-badge--${product.status}`}>{STATUS_LABEL[product.status]}</span>
            <span className="product-sheet__seller">
              {shop.ownerNickname} · Lv.{level.level} {level.name}
            </span>
          </div>
        </div>

        <dl className="item-sheet__info">
          <div className="item-sheet__info-cell">
            <dt>구매 날짜</dt>
            <dd>{formatMonthDay(product.purchasedAt)}</dd>
          </div>
          <div className="item-sheet__info-cell">
            <dt>소비기한</dt>
            <dd className={`item-sheet__d-day--${dDayTone(dDay)}`}>
              {formatMonthDay(product.expiresAt)} · {productDDay(product)}
            </dd>
          </div>
          <div className="item-sheet__info-cell">
            <dt>수량</dt>
            <dd>
              {product.quantity}
              {product.unit ?? "개"}
            </dd>
          </div>
          <div className="item-sheet__info-cell">
            <dt>보관 상태</dt>
            <dd>{product.storage}</dd>
          </div>
        </dl>

        <p className="product-sheet__guide">
          {state === "sent"
            ? "이미 PICK을 보냈어요. 판매자가 답할 때까지 기다려 주세요."
            : "PICK은 대기중인 상품에만 보낼 수 있어요. 거래 신청중이거나 완료된 상품은 PICK할 수 없어요."}
        </p>

        <button type="button" className="village-button" onClick={onPick} disabled={state !== "pick"}>
          {state === "sent" ? "응답 대기 중" : state === "pick" ? "PICK 보내기" : "PICK 불가"}
        </button>
      </section>
    </div>
  );
}

export default ProductSheet;
