import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import MobileLayout from "../../layouts/MobileLayout";
import { Button, TopBar } from "../../components/common";
import PricePopup from "./PricePopup";
import { displayItem, getDisplayableItems } from "../../services/mock/shopApi";
import { dDayTone, findFood, formatDDay } from "../../constants/foods";
import { PATHS } from "../../routes/paths";
import checkIcon from "../../assets/icons/check.svg";
import "../../styles/ShopDisplay.css";

/**
 * S-02 진열할 식자재 고르기 + S-03 가격 정하기 팝업.
 * 보관함 식자재 중 하나를 고르고, 몇 개 진열할지 정한 뒤 가격을 정해 매대에 올려요.
 */
function ShopDisplayPage() {
  const navigate = useNavigate();
  const location = useLocation();
  // 보관함(P-04 바로 진열하기 · P-05 상점에 진열하기)에서 오면 그 식자재를 미리 골라 둬요
  const presetId = location.state?.itemId ?? null;
  const [items, setItems] = useState(null); // null: 불러오는 중
  const [error, setError] = useState(false);
  const [retryCount, setRetryCount] = useState(0); // 바뀌면 다시 불러와요
  const [selectedId, setSelectedId] = useState(presetId);
  const [quantity, setQuantity] = useState(null); // null: 아직 안 바꿈 → 가진 만큼 전부
  const [pricing, setPricing] = useState(false); // 가격 정하기 팝업이 열려 있는지
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    let cancelled = false;
    // TODO(API 연결): getDisplayableItems를 실제 보관함 API로 바꿔요
    getDisplayableItems()
      .then((list) => !cancelled && setItems(list))
      .catch(() => !cancelled && setError(true));
    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  // 보관함에서 골라 온 식자재가 목록 아래쪽에 있으면 보이게 스크롤해요
  useEffect(() => {
    if (!presetId || !items) return;
    document.querySelector(".storage-card--selected")?.scrollIntoView({ block: "nearest" });
  }, [presetId, items]);

  const retry = () => {
    setError(false);
    setItems(null); // 다시 "여는 중"으로
    setRetryCount((n) => n + 1);
  };

  const selected = items?.find((item) => item.id === selectedId);
  const displayQuantity = quantity ?? selected?.count ?? 1;

  const handleSelect = (item) => {
    setSelectedId(item.id);
    setQuantity(null); // 처음엔 가진 만큼 전부 (피그마: 2개 중 2개)
  };

  const handleConfirm = async (price) => {
    setSubmitting(true);
    setSubmitError("");
    try {
      // TODO(API 연결): displayItem을 실제 진열 API로 바꿔요
      await displayItem({ itemId: selected.id, quantity: displayQuantity, price });
      navigate(PATHS.home, { replace: true }); // 진열이 끝나면 내 상점으로
    } catch {
      setSubmitError("진열하지 못했어요. 잠시 후 다시 시도해 주세요.");
      setSubmitting(false);
      setPricing(false);
    }
  };

  return (
    <MobileLayout>
      <div className="shop-display">
        <TopBar title="진열하기" />

        <main className="shop-display__body">
          <div className="shop-display__title-row">
            <h2 className="shop-display__title">보관함에서 골라 주세요</h2>
            <span className="shop-display__sort">소비기한 임박순</span>
          </div>

          {error && (
            <div className="shop-display__message" role="alert">
              <p>보관함을 불러오지 못했어요.</p>
              <button type="button" className="shop-display__retry" onClick={retry}>
                다시 시도
              </button>
            </div>
          )}
          {!error && !items && <p className="shop-display__message">보관함을 여는 중이에요…</p>}
          {items?.length === 0 && (
            <p className="shop-display__message">진열할 수 있는 식자재가 없어요.</p>
          )}

          {items?.length > 0 && (
            <ul className="storage-grid">
              {items.map((item) => {
                const food = findFood(item.food);
                const name = item.name ?? food.name;
                const isSelected = item.id === selectedId;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`storage-card${isSelected ? " storage-card--selected" : ""}`}
                      onClick={() => handleSelect(item)}
                      aria-pressed={isSelected}
                    >
                      <span className="storage-card__box">
                        {food.icon && <img src={food.icon} alt="" className="storage-card__food" />}
                        <span className={`d-day-badge d-day-badge--${dDayTone(item.dDay)}`}>
                          {formatDDay(item.dDay)}
                        </span>
                        <span className="storage-card__count">x{item.count}</span>
                        {isSelected && (
                          <span className="storage-card__check">
                            <img src={checkIcon} alt="" />
                          </span>
                        )}
                      </span>
                      <span className="storage-card__name">{name}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          <p className="shop-display__note">
            진열한 수량만큼 보관함에서 빠져요. 소비기한이 지난 식자재는 목록에 나오지 않아요.
          </p>
        </main>

        <section className="shop-display__sheet">
          {selected ? (
            <>
              <div className="picked-food">
                <span className="picked-food__circle">
                  {findFood(selected.food).icon && <img src={findFood(selected.food).icon} alt="" />}
                </span>
                <div className="picked-food__info">
                  <p className="picked-food__name">{selected.name ?? findFood(selected.food).name}</p>
                  <p className="picked-food__meta">
                    보관함 {selected.count}개 · 소비기한 {formatDDay(selected.dDay)}
                  </p>
                </div>
              </div>

              <div className="quantity-row">
                <span className="quantity-row__label">진열 수량</span>
                <div className="stepper">
                  <button
                    type="button"
                    className="stepper__button"
                    onClick={() => setQuantity(displayQuantity - 1)}
                    disabled={displayQuantity <= 1}
                    aria-label="하나 빼기"
                  >
                    −
                  </button>
                  <span className="stepper__value">{displayQuantity}개</span>
                  <button
                    type="button"
                    className="stepper__button"
                    onClick={() => setQuantity(displayQuantity + 1)}
                    disabled={displayQuantity >= selected.count}
                    aria-label="하나 더하기"
                  >
                    +
                  </button>
                </div>
              </div>
            </>
          ) : (
            <p className="shop-display__hint">진열할 식자재를 골라 주세요</p>
          )}

          {submitError && (
            <p className="shop-display__error" role="alert">
              {submitError}
            </p>
          )}
          <Button onClick={() => setPricing(true)} disabled={!selected}>
            다음: 가격 정하기
          </Button>
        </section>

        {pricing && selected && (
          <PricePopup
            item={selected}
            quantity={displayQuantity}
            submitting={submitting}
            onCancel={() => setPricing(false)}
            onConfirm={handleConfirm}
          />
        )}
      </div>
    </MobileLayout>
  );
}

export default ShopDisplayPage;
