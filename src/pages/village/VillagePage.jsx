import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "../../components/common";
import { getMyVillage } from "../../services/mock/villageApi";
import { findLevel } from "../../constants/shopLevels";
import { PATHS, villageShopPath } from "../../routes/paths";
import sceneTown from "../../assets/village/sceneTown.svg";
import coinIcon from "../../assets/icons/coin.svg";
import ShopRow from "./ShopRow";
import "../../styles/Village.css";

// 지도 위 이웃 상점 자리 (피그마 V-01 동그라미 가운데, 지도 너비·높이에 대한 %)
// 길 끝 네 군데에 순서대로 놓여요. 5곳 이상이면 앞의 4곳만 그려요.
const MAP_SLOTS = [
  { x: 20.6, y: 15 }, // 왼쪽 위
  { x: 81.4, y: 16.3 }, // 오른쪽 위
  { x: 17, y: 76.3 }, // 왼쪽 아래
  { x: 81.9, y: 78.3 }, // 오른쪽 아래
];
const MY_SLOT = { x: 51.5, y: 47 }; // 가운데 광장

/**
 * V-01 마을 (탭). 위: 마을 이름·마일리지 / 지도 / 아래: 새 상품이 올라온 상점
 * 하단 탭바는 TabLayout이 붙여 줘요.
 */
function VillagePage() {
  const [village, setVillage] = useState(null);
  const [status, setStatus] = useState("loading"); // loading → done / error
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    // TODO(API 연결): getMyVillage를 실제 백엔드 호출로 바꿔요
    getMyVillage()
      .then((data) => {
        if (cancelled) return;
        setVillage(data);
        setStatus("done");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  const retry = () => {
    setStatus("loading");
    setRetryCount((n) => n + 1);
  };

  if (status !== "done") {
    return (
      <main className="village village--status">
        {status === "loading" ? (
          <p className="village__status-text" role="status">
            마을을 둘러보는 중이에요…
          </p>
        ) : (
          <div className="village__status-box" role="alert">
            <p className="village__status-text">마을 정보를 불러오지 못했어요.</p>
            <Button onClick={retry}>다시 시도</Button>
          </div>
        )}
      </main>
    );
  }

  const myLevel = findLevel(village.myLevel);

  return (
    <main className="village">
      <header className="village__header">
        <div>
          <h1 className="village__title">{village.name}</h1>
          <p className="village__meta">
            이웃 {village.neighborCount}명 · 상점 {village.storeCount}곳
          </p>
        </div>
        <p className="village__coins">
          <img src={coinIcon} alt="마일리지" />
          {village.coins}M
        </p>
      </header>

      <section className="village-map" style={{ "--scene": `url(${sceneTown})` }} aria-label="마을 지도">
        {village.mapShops.slice(0, MAP_SLOTS.length).map((shop, i) => {
          const level = findLevel(shop.level);
          return (
            <Link
              key={shop.id}
              to={villageShopPath(shop.id)}
              className="map-shop"
              style={{ left: `${MAP_SLOTS[i].x}%`, top: `${MAP_SLOTS[i].y}%` }}
            >
              <span className="map-shop__circle">
                {level.icon && <img src={level.icon} alt="" />}
                {shop.newCount > 0 && <span className="village-badge village-badge--coral map-shop__new">NEW</span>}
              </span>
              <span className="map-shop__name">{shop.name}</span>
            </Link>
          );
        })}
        <Link
          to={PATHS.home}
          className="map-shop map-shop--mine"
          style={{ left: `${MY_SLOT.x}%`, top: `${MY_SLOT.y}%` }}
        >
          <span className="map-shop__circle">{myLevel.icon && <img src={myLevel.icon} alt="" />}</span>
          <span className="map-shop__name">내 상점</span>
        </Link>
      </section>

      <section className="village__new">
        <div className="village__section-head">
          <h2 className="village__section-title">새 상품이 올라온 상점</h2>
          <Link to={PATHS.villageShops} className="village__more">
            이웃 상점 전체 보기
          </Link>
        </div>
        {village.newShops.length === 0 ? (
          <p className="village__empty">아직 새로 올라온 상품이 없어요.</p>
        ) : (
          <ul className="shop-list">
            {village.newShops.map((shop) => (
              <ShopRow key={shop.id} shop={shop} />
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

export default VillagePage;
