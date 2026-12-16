import { useNavigate } from "react-router-dom";
import { PATHS } from "../../routes/paths";
import AchievementMedal from "./AchievementMedal";
import "../../styles/PricePopup.css"; // .popup-dim 같이 써요
import "../../styles/Collection.css";

/**
 * K-06 업적 달성 팝업 (C-04 순환 보상 · K-05 도감 등록 뒤)
 * 보상 포인트는 여기서 바로 주지 않고, 업적 화면(K-04)에서 "달성!"을 눌러야 받아요.
 * @param {{ title: string, description: string, reward: { label: string, point: number } }} achievement
 * @param {() => void} onClose 확인
 */
function AchievementDonePopup({ achievement, onClose }) {
  const navigate = useNavigate();

  return (
    <div className="popup-dim" onClick={onClose}>
      <div
        className="collection-popup collection-popup--event"
        role="dialog"
        aria-modal="true"
        aria-labelledby="achievement-done-title"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="collection-popup__label">업적 달성!</p>
        <AchievementMedal status="done" large />
        <h2 id="achievement-done-title" className="collection-popup__title collection-popup__title--large">
          {achievement.title}
        </h2>
        <p className="collection-popup__desc">{achievement.description}</p>
        <span className="reward-badge reward-badge--lime">{achievement.reward.label}</span>
        <p className="collection-popup__hint">업적 보기에서 달성!을 누르면 포인트를 받아요</p>
        <div className="collection-popup__actions">
          <button type="button" className="collection-button collection-button--outline" onClick={() => navigate(PATHS.achievements)}>
            업적 보기
          </button>
          <button type="button" className="collection-button collection-button--main" onClick={onClose} autoFocus>
            확인
          </button>
        </div>
      </div>
    </div>
  );
}

export default AchievementDonePopup;
