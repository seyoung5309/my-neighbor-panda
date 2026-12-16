import { useEffect, useState } from "react";
import { formatMonthDay } from "../../utils/date";
import AchievementMedal from "./AchievementMedal";
import { achievementPercent } from "./collectionText";
import "../../styles/PricePopup.css"; // .popup-dim 같이 써요

/**
 * K-04 업적 상세 팝업
 * 달성했지만 보상을 아직 안 받았으면 "달성!" 버튼 → 누르면 보상 포인트를 받고 버튼이 "닫기"로 바뀌어요.
 * 진행 중 · 잠김 · 이미 받은 업적은 처음부터 "닫기"예요.
 *
 * @param {{ id, title, condition, status, current, goal, unit, achievedAt, reward: { point, label }, claimed }} achievement
 * @param {(id: string) => Promise<void>} onClaim 보상 받기 (실패하면 에러를 던져요)
 * @param {() => void} onClose 닫기
 */
function AchievementDetailPopup({ achievement, onClaim, onClose }) {
  const done = achievement.status === "done";
  const canClaim = done && !achievement.claimed;
  const [claiming, setClaiming] = useState(false);
  const [error, setError] = useState("");

  const claim = async () => {
    setClaiming(true);
    setError("");
    try {
      await onClaim(achievement.id); // 성공하면 achievement.claimed가 true로 바뀌어서 버튼이 "닫기"가 돼요
    } catch (e) {
      setError(e.message || "보상을 받지 못했어요. 다시 눌러 주세요.");
    } finally {
      setClaiming(false);
    }
  };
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
            <dt>{achievement.claimed ? "받은 보상" : "받을 보상"}</dt>
            <dd>{achievement.reward.label}</dd>
          </div>
        </dl>
        {achievement.claimed && (
          <p className="collection-popup__claimed" role="status">
            {achievement.reward.label}를 받았어요
          </p>
        )}
        {error && (
          <p className="collection-popup__error" role="alert">
            {error}
          </p>
        )}
        {canClaim ? (
          <button
            type="button"
            className="collection-button collection-button--main"
            onClick={claim}
            disabled={claiming}
            autoFocus
          >
            {claiming ? "받는 중…" : "달성!"}
          </button>
        ) : (
          <button type="button" className="collection-button collection-button--main" onClick={onClose} autoFocus>
            닫기
          </button>
        )}
      </div>
    </div>
  );
}

export default AchievementDetailPopup;
