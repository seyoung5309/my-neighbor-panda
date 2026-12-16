import { Link } from "react-router-dom";
import { findLevel } from "../../constants/shopLevels";
import { villageShopPath } from "../../routes/paths";

/**
 * 이웃 상점 한 줄 (V-01 새 상품이 올라온 상점 · V-06 이웃 상점 전체 보기)
 * 새 상품이 있으면 코랄 "NEW n", 없으면 회색 "상품 n개" 배지를 보여줘요.
 *
 * @param {import("../../services/mock/villageApi").VillageShop} shop
 */
function ShopRow({ shop }) {
  const level = findLevel(shop.level);
  return (
    <li>
      <Link to={villageShopPath(shop.id)} className="shop-row">
        <span className="shop-row__icon">{level.icon && <img src={level.icon} alt="" />}</span>
        <span className="shop-row__text">
          <span className="shop-row__name">{shop.name}</span>
          <span className="shop-row__meta">
            Lv.{level.level} {level.name} · {shop.items.join(", ")}
          </span>
        </span>
        {shop.newCount > 0 ? (
          <span className="village-badge village-badge--coral">NEW {shop.newCount}</span>
        ) : (
          <span className="village-badge village-badge--soft">상품 {shop.productCount}개</span>
        )}
        <ChevronIcon />
      </Link>
    </li>
  );
}

function ChevronIcon() {
  return (
    <svg className="shop-row__chevron" width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="m8 5 5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default ShopRow;
