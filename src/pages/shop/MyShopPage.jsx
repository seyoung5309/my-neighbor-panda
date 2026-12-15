import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PandaAvatar from "../../components/signup/PandaAvatar";
import PandaCharacter from "../../components/signup/PandaCharacter";
import { getMyShop } from "../../services/mock/shopApi";
import { findFood } from "../../constants/foods";
import { PATHS } from "../../routes/paths";
import villageBackground from "../../assets/villageBackground.png";
import speechBubble from "../../assets/speechBubble.svg";
import coinIcon from "../../assets/icons/coin.svg";
import bellIcon from "../../assets/icons/bell.svg";
import bookIcon from "../../assets/icons/book.svg";
import cameraIcon from "../../assets/icons/camera.svg";
import plusIcon from "../../assets/icons/plus.svg";
import "../../styles/MyShopPage.css";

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

  useEffect(() => {
    let cancelled = false;
    getMyShop().then((data) => {
      if (!cancelled) setShop(data);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!shop) {
    return <div className="home home--loading" aria-busy="true" />;
  }

  const expPercent = Math.min(100, (shop.exp / shop.expMax) * 100);
  // 매대 칸 수만큼 채우고, 남는 칸은 "빈 칸"으로 보여줘요
  const emptyCount = Math.max(0, shop.shelfSize - shop.shelf.length);

  return (
    <div className="home" style={{ "--village-bg": `url(${villageBackground})` }}>
      <section className="home__hero">
        <header className="home__header">
          <PandaAvatar size={56} color="#FFEE2E" className="home__avatar" />
          <div className="home__shop">
            <h1 className="home__shop-name">{shop.shopName}</h1>
            <Link to={PATHS.shop.growth} className="home__exp" aria-label="상점 성장 정보 보기">
              <span className="home__exp-bar">
                <span className="home__exp-fill" style={{ width: `${expPercent}%` }} />
              </span>
              <span className="home__exp-text">
                {shop.exp}/{shop.expMax}
              </span>
            </Link>
          </div>
          <p className="home__coins">
            <img src={coinIcon} alt="코인" />
            {shop.coins}M
          </p>
        </header>

        <div className="home__stage">
          {shop.pick && (
            <Link to={PATHS.shop.picks} className="home__bubble">
              <img src={speechBubble} alt="" />
              <span className="home__bubble-text">
                {shop.pick.itemName}에 <em>PICK</em> {shop.pick.count}건!
              </span>
            </Link>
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

        <ul className="home__slots">
          {shop.shelf.map((item) => {
            const food = findFood(item.food);
            return (
              <li key={item.id}>
                <Link to={PATHS.shop.item(item.id)} className="shelf-slot">
                  <span className="shelf-slot__card" style={{ background: food.background }}>
                    {food.icon && <img src={food.icon} alt="" className="shelf-slot__food" />}
                    {item.share ? (
                      <span className="shelf-slot__badge shelf-slot__badge--share">나눔</span>
                    ) : (
                      <span className="shelf-slot__badge">{item.price}M</span>
                    )}
                  </span>
                  <span className="shelf-slot__name">{food.name}</span>
                </Link>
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
    </div>
  );
}

export default MyShopPage;
