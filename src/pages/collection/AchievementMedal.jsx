import badgeYellow from "../../assets/icons/badgeYellow.svg";
import badgeLime from "../../assets/icons/badgeLime.svg";
import badgeGrey from "../../assets/icons/badgeGrey.svg";
import trophyIcon from "../../assets/icons/trophy.svg";
import lockIcon from "../../assets/icons/lock.svg";

// 피그마 asset: badge-yellow 달성 · badge-lime 진행 중 · badge-grey 잠김
const BADGES = { done: badgeYellow, progress: badgeLime, locked: badgeGrey };

/**
 * 업적 메달 그림 (K-03 목록 46px, K-04 · K-06 팝업은 large)
 * @param {"done" | "progress" | "locked"} status
 * @param {boolean} [large]
 */
function AchievementMedal({ status, large = false }) {
  return (
    <span className={`achievement-medal${large ? " achievement-medal--large" : ""}`} aria-hidden="true">
      <img src={BADGES[status]} alt="" className="achievement-medal__badge" />
      <img src={status === "locked" ? lockIcon : trophyIcon} alt="" className="achievement-medal__icon" />
    </span>
  );
}

export default AchievementMedal;
