import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PandaAvatar from "../../components/signup/PandaAvatar";
import PandaCharacter from "../../components/signup/PandaCharacter";
import { Button } from "../../components/common";
import { getMyShop, getUnreadPicks, confirmLevelUp } from "../../services/mock/shopApi";
import { choosePickBubble } from "../../utils/pickBubble";
import { levelProgress } from "../../constants/shopLevels";
import { findFood } from "../../constants/foods";
import { PATHS } from "../../routes/paths";
import villageBackground from "../../assets/villageBackground.png";
import speechBubble from "../../assets/speechBubble.svg";
import coinIcon from "../../assets/icons/coin.svg";
import bellIcon from "../../assets/icons/bell.svg";
import bookIcon from "../../assets/icons/book.svg";
import cameraIcon from "../../assets/icons/camera.svg";
import plusIcon from "../../assets/icons/plus.svg";
import ShelfItemSheet from "./ShelfItemSheet";
import LevelUpPopup from "./LevelUpPopup";
import "../../styles/MyShopPage.css";

// 매대 칸이 이보다 많으면 한 줄에 다 안 들어가서 옆으로 넘기게 바꿔요
const SLOTS_PER_VIEW = 4;

const SIDE_MENU = [
  { to: PATHS.notifications, label: "알람", icon: bellIcon },
  { to: PATHS.collection, label: "도감", icon: bookIcon },
  { to: PATHS.storageNew, label: "등록", icon: cameraIcon },
];

/**
 * 내 상점 · 메인 (피그마 "메인").
 * 위: 마을 배경 위에 내 상점 정보, 내 판다, 오른쪽 바로가기 / 아래: 내 매대
 * 하단 탭바는 TabLayout이 붙여 줘요.
 */
function MyShopPage() {
  const [shop, setShop] = useState(null);
  const [status, setStatus] = useState("loading"); // loading → done / error

  const [retryCount, setRetryCount] = useState(0); // 바뀌면 다시 불러와요
  // S-04 상세 시트로 연 매대 상품 { id, pickId? } (pickId가 있으면 S-05 팝업부터 보여줘요)
  const [openItem, setOpenItem] = useState(null);

  useEffect(() => {
    let cancelled = false; // 화면을 떠난 뒤 늦게 온 응답은 무시해요
    // TODO(API 연결): getMyShop을 실제 백엔드 호출로 바꿔요
    getMyShop()
      .then((data) => {
        if (cancelled) return;
        setShop(data);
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

  // S-06에서 진열을 취소하면 시트를 닫고 매대에서 바로 빼요 (다시 불러오지 않아도 되게)
  const handleCanceled = () => {
    setShop((prev) => ({ ...prev, shelf: prev.shelf.filter((item) => item.id !== openItem.id) }));
    setOpenItem(null);
    refreshUnreadPicks(); // 취소한 상품의 PICK도 같이 사라져요
  };

  // PICK을 확인·거절했거나 시트를 닫으면, 확인 안 한 PICK을 다시 받아 말풍선을 바꿔요
  const refreshUnreadPicks = () => {
    // TODO(API 연결): getUnreadPicks를 실제 백엔드 호출로 바꿔요
    getUnreadPicks()
      .then((unreadPicks) => setShop((prev) => ({ ...prev, unreadPicks })))
      .catch(() => {}); // 실패하면 지금 말풍선을 그대로 둬요
  };

  // S-08: 확인하면 서버에 "봤어요"를 알리고 팝업을 내려요
  const closeLevelUp = () => {
    // TODO(API 연결): confirmLevelUp을 실제 백엔드 호출로 바꿔요
    confirmLevelUp(shop.levelUp.level).catch(() => {});
    setShop((prev) => ({ ...prev, levelUp: null }));
  };

  const closeSheet = () => {
    setOpenItem(null);
    refreshUnreadPicks();
  };

  if (status !== "done") {
    return (
      <div className="home home--status" style={{ "--village-bg": `url(${villageBackground})` }}>
        {status === "loading" ? (
          <p className="home__status-text" role="status">
            상점 문을 여는 중이에요…
          </p>
        ) : (
          <div className="home__status-box" role="alert">
            <p className="home__status-text">상점 정보를 불러오지 못했어요.</p>
            <Button className="home__retry" onClick={retry}>
              다시 시도
            </Button>
          </div>
        )}
      </div>
    );
  }

  // 확인 안 한 PICK 중 하나만 골라 말풍선에 띄워요 (기준은 utils/pickBubble.js)
  const pickBubble = choosePickBubble(shop.unreadPicks);
  // 경험치 바: 지금 단계에서 다음 단계까지 (S-07과 같은 계산)
  const { next, percent: expPercent } = levelProgress(shop.point);
  // 매대 칸 수만큼 채우고, 남는 칸은 "빈 칸"으로 보여줘요
  const emptyCount = Math.max(0, shop.shelfSize - shop.shelf.length);
  const totalSlots = shop.shelf.length + emptyCount;

  return (
    <div className="home" style={{ "--village-bg": `url(${villageBackground})` }}>
      <section className="home__hero">
        <header className="home__header">
          <PandaAvatar size={56} color="#FFEE2E" className="home__avatar" />
          <div className="home__shop">
            <h1 className="home__shop-name">{shop.shopName}</h1>
            <Link to={PATHS.shop.growth} className="home__exp" aria-label="상점 성장 정보 보기">
              <span className="home__exp-bar">
                {/* 조금만 차도 둥근 끝이 보이게 최소 19px */}
                <span
                  className="home__exp-fill"
                  style={{ width: expPercent > 0 ? `max(19px, ${expPercent}%)` : 0 }}
                />
              </span>
              <span className="home__exp-text">
                {next ? `${shop.point}/${next.minPoint}` : shop.point}
              </span>
            </Link>
          </div>
          <p className="home__coins">
            <img src={coinIcon} alt="코인" />
            {shop.coins}M
          </p>
        </header>

        <div className="home__stage">
          {pickBubble && (
            <button
              type="button"
              className="home__bubble"
              onClick={() => setOpenItem({ id: pickBubble.itemId, pickId: pickBubble.pickId })}
            >
              <img src={speechBubble} alt="" />
              <span className="home__bubble-text">
                {pickBubble.itemName}에 <em>PICK</em> {pickBubble.count}건!
              </span>
            </button>
          )}
          <PandaCharacter
            className="home__panda"
            cheekColor={shop.cheekColor}
            apronColor={shop.apronColor}
          />
        </div>

        <nav className="home__side" aria-label="바로가기">
          {SIDE_MENU.map((menu) => (
            <Link key={menu.to} to={menu.to} className="home__side-item">
              <span className="home__side-button">
                <img src={menu.icon} alt="" />
              </span>
              <span className="home__side-label">{menu.label}</span>
            </Link>
          ))}
        </nav>
      </section>

      <section className="home__shelf">
        <div className="home__shelf-header">
          <h2 className="home__shelf-title">내 매대</h2>
          <Link to={PATHS.shop.display} className="home__display-button">
            진열하기
          </Link>
        </div>

        <ul className={`home__slots${totalSlots > SLOTS_PER_VIEW ? " home__slots--scroll" : ""}`}>
          {shop.shelf.map((item) => {
            const food = findFood(item.food);
            return (
              <li key={item.id}>
                <button
                  type="button"
                  className="shelf-slot"
                  onClick={() => setOpenItem({ id: item.id })}
                  aria-label={`${food.name} 상세 보기`}
                >
                  <span className="shelf-slot__card" style={{ background: food.background }}>
                    {food.icon && <img src={food.icon} alt="" className="shelf-slot__food" />}
                    {item.share ? (
                      <span className="shelf-slot__badge shelf-slot__badge--share">나눔</span>
                    ) : (
                      <span className="shelf-slot__badge">{item.price}M</span>
                    )}
                  </span>
                  <span className="shelf-slot__name">{food.name}</span>
                </button>
              </li>
            );
          })}
          {Array.from({ length: emptyCount }, (_, i) => (
            <li key={`empty-${i}`}>
              <Link to={PATHS.shop.display} className="shelf-slot">
                <span className="shelf-slot__card shelf-slot__card--empty">
                  <img src={plusIcon} alt="" className="shelf-slot__plus" />
                </span>
                <span className="shelf-slot__name">빈 칸</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {shop.levelUp && !openItem && (
        <LevelUpPopup
          level={shop.levelUp.level}
          cheekColor={shop.cheekColor}
          apronColor={shop.apronColor}
          onClose={closeLevelUp}
        />
      )}

      {openItem && (
        <ShelfItemSheet
          key={`${openItem.id}-${openItem.pickId ?? ""}`}
          itemId={openItem.id}
          initialPickId={openItem.pickId}
          onClose={closeSheet}
          onCanceled={handleCanceled}
          onPicksChanged={refreshUnreadPicks}
        />
      )}
    </div>
  );
}

export default MyShopPage;
