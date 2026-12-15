import "../../styles/components/StepProgress.css";

/**
 * 회원가입 진행바 (예: 1/4).
 *
 * @param {number} current 현재 단계 (1부터)
 * @param {number} total 전체 단계 수
 */
function StepProgress({ current, total }) {
  const percent = Math.min(100, Math.max(0, (current / total) * 100));

  return (
    <div className="step-progress">
      <div
        className="step-progress__track"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={current}
      >
        <div className="step-progress__fill" style={{ width: `${percent}%` }} />
      </div>
      <span className="step-progress__count text-step">
        {current}/{total}
      </span>
    </div>
  );
}

export default StepProgress;
