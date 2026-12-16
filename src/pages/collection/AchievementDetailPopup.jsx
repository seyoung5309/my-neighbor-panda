import { useEffect } from "react";
import { formatMonthDay } from "../../utils/date";
import AchievementMedal from "./AchievementMedal";
import { achievementPercent } from "./collectionText";
import "../../styles/PricePopup.css"; // .popup-dim 같이 써요

/**
 * K-04 업적 상세 팝업
 * @param {{ title, condition, status, current, goal, unit, achievedAt, reward: { label } }} achievement
 * @param {() => void} onClose 닫기
 */
function AchievementDetailPopup({ achievement, onClose }) {
  const done = achievement.status === "done";
  const percent = achievementPercent(achievement);
  // "식자재를 10번 순환시키기 (판매, 나눔, 받기 등)" → 괄호 설명은 다음 줄로 (피그마 K-04)
  const [condition, note] = achievement.condition.split(/ (?=\()/);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="popup-dim" onClick={onClose}>
      <div
        className="collection-popup"
        role="dialog"
        aria-modal="true"
        aria-labelledby="achievement-detail-title"
        onClick={(e) => e.stopPropagation()}
      >
        <AchievementMedal status={achievement.status} large />
        <h2 id="achievement-detail-title" className="collection-popup__title">
          {achievement.title}
        </h2>
        <p className="collection-popup__condition">
          <strong>달성 조건</strong>
          <span>{condition}</span>
          {note && <span>{note}</span>}
        </p>
        <div
          className="collection-popup__bar"
          role="progressbar"
          aria-label="진행도"
          aria-valuemin={0}
          aria-valuemax={achievement.goal}
          aria-valuenow={achievement.current}
        >
          <span className="achievement-bar__fill" style={{ width: `${percent}%` }} />
        </div>
        <dl className="collection-popup__rows">
          <div className="collection-popup__row">
            <dt>진행도</dt>
            <dd>
              {achievement.current} / {achievement.goal}
            </dd>
          </div>
          <div className="collection-popup__row">
            <dt>{done ? "달성한 날" : "남은 것"}</dt>
            <dd>
              {done && achievement.achievedAt
                ? formatMonthDay(achievement.achievedAt)
                : `${achievement.goal - achievement.current}${achievement.unit}`}
            </dd>
          </div>
          <div className="collection-popup__row">
            <dt>{done ? "받은 보상" : "받을 보상"}</dt>
            <dd>{achievement.reward.label}</dd>
          </div>
        </dl>
        <button type="button" className="collection-button collection-button--main" onClick={onClose} autoFocus>
          {done ? "달성!" : "닫기"}
        </button>
      </div>
    </div>
  );
}

export default AchievementDetailPopup;
