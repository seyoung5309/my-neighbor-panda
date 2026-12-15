import { Link } from "react-router-dom";
import PandaCharacter from "../../components/signup/PandaCharacter";
import { findLevel, levelTitle } from "../../constants/shopLevels";
import { PATHS } from "../../routes/paths";
import "../../styles/PricePopup.css"; // .popup-dim 같이 써요
import "../../styles/LevelUpPopup.css";

/**
 * S-08 레벨업 팝업 (내 상점 위에 떠요).
 * 확인 → 내 상점에 그대로, 성장 정보 보기 → S-07
 *
 * @param {number} level 새 단계
 * @param {string} cheekColor 내 판다 볼 색
 * @param {string} apronColor 내 판다 앞치마 색
 * @param {() => void} onClose 확인 / 성장 정보 보기 둘 다 팝업을 닫아요
 */
function LevelUpPopup({ level, cheekColor, apronColor, onClose }) {
  const shop = findLevel(level);

  return (
    <div className="popup-dim" onClick={onClose}>
      <div
        className="levelup-popup"
        role="dialog"
        aria-modal="true"
        aria-labelledby="levelup-title"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="levelup-popup__headline">LEVEL UP!</p>

        <div className="levelup-popup__visual" aria-hidden="true">
          <PandaCharacter
            className="levelup-popup__panda"
            cheekColor={cheekColor}
            apronColor={apronColor}
          />
          {shop.icon && <img src={shop.icon} alt="" className="levelup-popup__shop" />}
        </div>

        <h2 id="levelup-title" className="levelup-popup__title">
          Lv.{shop.level} {levelTitle(shop.level)}
        </h2>
        <p className="levelup-popup__desc">
          식자재를 꾸준히 나눠서 상점이 자랐어요!
          <br />
          바뀐 상점은 마을 지도에도 보여요.
        </p>

        <button type="button" className="levelup-popup__confirm" onClick={onClose}>
          확인
        </button>
        <Link to={PATHS.shop.growth} className="levelup-popup__link" onClick={onClose}>
          성장 정보 보기
        </Link>
      </div>
    </div>
  );
}

export default LevelUpPopup;
