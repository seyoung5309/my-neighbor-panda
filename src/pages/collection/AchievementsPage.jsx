import { useEffect, useState } from "react";
import MobileLayout from "../../layouts/MobileLayout";
import { Button, TopBar } from "../../components/common";
import { claimAchievementReward, getAchievements } from "../../services/mock/collectionApi";
import CollectionTabs from "./CollectionTabs";
import AchievementMedal from "./AchievementMedal";
import AchievementDetailPopup from "./AchievementDetailPopup";
import { achievementPercent, achievementSub } from "./collectionText";
import "../../styles/Collection.css";

const FILTERS = [
  { key: "all", label: "전체" },
  { key: "done", label: "달성" },
  { key: "progress", label: "진행 중" }, // 잠긴 업적도 진행 중에 들어가요
];

// 보상 배지 색 (보상은 모두 포인트): 달성했는데 아직 안 받았으면 노랑, 받았으면 라임, 달성 전이면 연한 회색
function rewardTone({ status, claimed }) {
  if (status !== "done") return "";
  return claimed ? " reward-badge--lime" : " reward-badge--yellow";
}

/**
 * K-03 업적. 달성 → 진행 중 → 잠김 순, 줄을 누르면 K-04 상세.
 */
function AchievementsPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [filter, setFilter] = useState("all");
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    let cancelled = false;
    // TODO(API 연결): getAchievements를 실제 백엔드 호출로 바꿔요
    getAchievements()
      .then((result) => !cancelled && setData(result))
      .catch(() => !cancelled && setError(true));
    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  const list = data
    ? data.achievements.filter((a) => {
        if (filter === "done") return a.status === "done";
        if (filter === "progress") return a.status !== "done";
        return true;
      })
    : [];
  const opened = data?.achievements.find((a) => a.id === openId);

  // K-04 "달성!": 보상을 받으면 그 업적을 받음 상태로 바꿔요 (팝업 버튼이 "닫기"로 바뀌어요)
  const claim = async (id) => {
    // TODO(API 연결): claimAchievementReward를 실제 백엔드 호출로 바꿔요
    await claimAchievementReward(id);
    setData((prev) => ({
      ...prev,
      achievements: prev.achievements.map((a) => (a.id === id ? { ...a, claimed: true } : a)),
    }));
  };

  return (
    <MobileLayout>
      <div className="collection">
        <TopBar title="업적" />
        <div className="collection__content">
          <CollectionTabs active="achievements" />

          {!data && !error && (
            <p className="collection-status" role="status">
              업적을 불러오는 중이에요…
            </p>
          )}
          {error && (
            <div className="collection-status" role="alert">
              <p>업적을 불러오지 못했어요.</p>
              <Button
                onClick={() => {
                  setError(false);
                  setRetryCount((n) => n + 1);
                }}
              >
                다시 시도
              </Button>
            </div>
          )}

          {data && (
            <>
              <div className="achievement-summary">
                <p className="achievement-summary__text">
                  달성 {data.done} · 진행 중 {data.inProgress}
                </p>
                <div className="collection-chips" role="group" aria-label="업적 거르기">
                  {FILTERS.map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      className={`collection-chip${filter === f.key ? " collection-chip--active" : ""}`}
                      aria-pressed={filter === f.key}
                      onClick={() => setFilter(f.key)}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {list.length === 0 ? (
                <p className="collection-status">
                  {filter === "done" ? "아직 달성한 업적이 없어요." : "모든 업적을 달성했어요!"}
                </p>
              ) : (
                <ul className="achievement-list">
                  {list.map((a) => (
                    <li key={a.id}>
                      <button
                        type="button"
                        className={`achievement-row${a.status === "done" ? " achievement-row--done" : ""}`}
                        onClick={() => setOpenId(a.id)}
                        aria-label={`${a.title}, ${achievementSub(a)}, 보상 ${a.reward.label}${a.status === "done" && !a.claimed ? " 받기 전" : ""}${a.status === "locked" ? ", 잠김" : ""}`}
                      >
                        <AchievementMedal status={a.status} />
                        <span className="achievement-row__body">
                          <span className="achievement-row__title">{a.title}</span>
                          <span className="achievement-row__progress">
                            <span className="achievement-bar">
                              <span className="achievement-bar__fill" style={{ width: `${achievementPercent(a)}%` }} />
                            </span>
                            <span className="achievement-row__sub">{achievementSub(a)}</span>
                          </span>
                        </span>
                        <span className={`reward-badge${rewardTone(a)}`}>{a.reward.label}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <p className="achievement-footnote">
                보상은 예시예요. 폐기율은 소비기한이 지나 지운 식자재 수로 재요 (제안안).
              </p>
            </>
          )}
        </div>
      </div>

      {opened && <AchievementDetailPopup achievement={opened} onClaim={claim} onClose={() => setOpenId(null)} />}
    </MobileLayout>
  );
}

export default AchievementsPage;
