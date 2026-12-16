import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button, TopBar } from "../../components/common";
import PandaAvatar from "../../components/signup/PandaAvatar";
import PandaCharacter from "../../components/signup/PandaCharacter";
import { getNeighborShop, markShopSeen } from "../../services/mock/villageApi";
import { findLevel } from "../../constants/shopLevels";
import { findColor } from "../../constants/pandaColors";
import { findFood } from "../../constants/foods";
import { PATHS } from "../../routes/paths";
import sceneYard from "../../assets/village/sceneYard.svg";
import { STATUS_LABEL, formatPrice, pickState, productDDay, productTitle } from "./product";
import ProductSheet from "./ProductSheet";
import SendPickPopup from "./SendPickPopup";
import PickSentPopup from "./PickSentPopup";
import "../../styles/Village.css";

/**
 * V-02 이웃 상점 (마을 탭 안, 탭바 있음)
 * 상품 줄을 누르면 V-03 상세 시트, PICK을 누르면 V-04 확인 팝업 → 보내면 V-05 팝업.
 */
function NeighborShopPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [shop, setShop] = useState(null);
  const [status, setStatus] = useState("loading");
  const [retryCount, setRetryCount] = useState(0);
  const [detailId, setDetailId] = useState(null); // V-03 시트로 연 상품
  const [pickId, setPickId] = useState(null); // V-04 팝업으로 연 상품
  const [sentId, setSentId] = useState(null); // V-05 PICK 보냄 팝업

  useEffect(() => {
    let cancelled = false;
    // TODO(API 연결): getNeighborShop을 실제 백엔드 호출로 바꿔요
    getNeighborShop(id)
      .then((data) => {
        if (cancelled) return;
        setShop(data);
        setStatus("done");
        // 상점을 열었으니 새 상품을 본 것으로 처리해요 → 마을로 돌아가면 이 상점의 NEW가 사라져요
        // 실패해도 화면에는 영향이 없어서 기다리지 않아요
        // TODO(API 연결): markShopSeen을 실제 백엔드 호출로 바꿔요
        markShopSeen(id).catch(() => {});
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [id, retryCount]);

  const retry = () => {
    setStatus("loading");
    setRetryCount((n) => n + 1);
  };

  const goBack = () => navigate(PATHS.village);

  if (status !== "done") {
    return (
      <div className="village-page village-page--tab">
        <TopBar title="이웃 상점" onBack={goBack} />
        <main className="village village--status">
          {status === "loading" ? (
            <p className="village__status-text" role="status">
              상점에 들어가는 중이에요…
            </p>
          ) : (
            <div className="village__status-box" role="alert">
              <p className="village__status-text">상점 정보를 불러오지 못했어요.</p>
              <Button onClick={retry}>다시 시도</Button>
            </div>
          )}
        </main>
      </div>
    );
  }

  const level = findLevel(shop.level);
  const findProduct = (productId) => shop.products.find((p) => p.id === productId);
  const detail = detailId && findProduct(detailId);
  const pickTarget = pickId && findProduct(pickId);
  const sent = sentId && findProduct(sentId);

  // V-03 시트에서 PICK 보내기를 누르면 시트를 닫고 V-04 팝업을 띄워요
  const openPick = (productId) => {
    setDetailId(null);
    setPickId(productId);
  };

  // PICK을 보냈으면 그 상품은 "응답 대기"로 바꾸고 V-05 팝업을 띄워요
  const handleSent = (productId) => {
    setShop((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === productId ? { ...p, myPick: true } : p)),
    }));
    setPickId(null);
    setSentId(productId);
  };

  return (
    <div className="village-page village-page--tab">
      <TopBar title={shop.name} onBack={goBack} />
      <main className="neighbor-shop">
        <section className="yard" style={{ "--scene": `url(${sceneYard})` }}>
          <PandaCharacter
            className="yard__panda"
            cheekColor={shop.cheekColor}
            apronColor={shop.apronColor}
            label={`${shop.ownerNickname}의 판다`}
          />
          {level.icon && <img src={level.icon} alt="" className="yard__shop" />}
          <div className="yard__owner">
            <PandaAvatar size={40} color={findColor(shop.cheekColor)?.hex} className="yard__avatar" />
            <div className="yard__owner-text">
              <p className="yard__owner-name">{shop.ownerNickname}</p>
              <p className="yard__owner-meta">
                나눔 {shop.shareCount}회 · 거래 {shop.tradeCount}회
              </p>
            </div>
            <span className="village-badge village-badge--soft">
              Lv.{level.level} {level.name}
            </span>
          </div>
        </section>

        <section className="neighbor-shop__shelf">
          <h2 className="neighbor-shop__title">
            매대 상품
            <span className="village-badge village-badge--soft">{shop.products.length}</span>
          </h2>
          {shop.products.length === 0 ? (
            <p className="village__empty">지금은 매대에 올라온 상품이 없어요.</p>
          ) : (
            <ul className="product-list">
              {shop.products.map((product) => (
                <ProductRow
                  key={product.id}
                  product={product}
                  onOpen={() => setDetailId(product.id)}
                  onPick={() => openPick(product.id)}
                />
              ))}
            </ul>
          )}
        </section>
      </main>

      {detail && (
        <ProductSheet
          product={detail}
          shop={shop}
          onClose={() => setDetailId(null)}
          onPick={() => openPick(detail.id)}
        />
      )}
      {pickTarget && (
        <SendPickPopup
          product={pickTarget}
          shopName={shop.name}
          onClose={() => setPickId(null)}
          onSent={() => handleSent(pickTarget.id)}
        />
      )}
      {sent && (
        <PickSentPopup
          product={sent}
          ownerNickname={shop.ownerNickname}
          onClose={() => setSentId(null)}
          onHistory={() => navigate(PATHS.trades)}
        />
      )}
    </div>
  );
}

function ProductRow({ product, onOpen, onPick }) {
  const food = findFood(product.food);
  const state = pickState(product);
  return (
    <li className={`product-row${state === "blocked" ? " product-row--blocked" : ""}`}>
      <button type="button" className="product-row__main" onClick={onOpen}>
        <span className="product-row__icon">{food.icon && <img src={food.icon} alt="" />}</span>
        <span className="product-row__text">
          <span className="product-row__name">{productTitle(product)}</span>
          <span className="product-row__meta">
            <span className="product-row__d-day">{productDDay(product)}</span>
            <span className={`village-badge village-badge--${product.status}`}>
              {STATUS_LABEL[product.status]}
            </span>
          </span>
        </span>
      </button>
      <div className="product-row__side">
        <span className="product-row__price">{formatPrice(product.price)}</span>
        {state === "pick" ? (
          <button type="button" className="pick-button" onClick={onPick}>
            PICK
          </button>
        ) : (
          <span className="pick-button pick-button--off">{state === "sent" ? "응답 대기" : "PICK 불가"}</span>
        )}
      </div>
    </li>
  );
}

export default NeighborShopPage;
