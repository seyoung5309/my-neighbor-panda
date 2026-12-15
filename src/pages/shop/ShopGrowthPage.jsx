import { useEffect, useState } from "react";
import MobileLayout from "../../layouts/MobileLayout";
import { TopBar } from "../../components/common";
import { getShopGrowth } from "../../services/mock/shopApi";
import { SHOP_LEVELS, levelProgress } from "../../constants/shopLevels";
import lockIcon from "../../assets/icons/lock.svg";
import "../../styles/ShopGrowth.css";

const TABS = [
  { key: "levels", label: "성장 단계" },
  { key: "history", label: "포인트 기록" },
];

/**
 * S-07 상점 성장 정보.
 * 위: 지금 단계 그림 + 레벨 + 게이지 / 아래: 탭(성장 단계, 포인트 기록)
 */
function ShopGrowthPage() {
  const [growth, setGrowth] = useState(null);
  const [status, setStatus] = useState("loading"); // loading → done / error
  const [retryCount, setRetryCount] = useState(0);
  const [tab, setTab] = useState("levels");

  useEffect(() => {
    let cancelled = false;
    // TODO(API 연결): getShopGrowth를 실제 백엔드 호출로 바꿔요
    getShopGrowth()
      .then((data) => {
        if (cancelled) return;
        setGrowth(data);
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

  return (
    <MobileLayout>
      <div className="growth">
        <TopBar title="상점 성장" />

        {status !== "done" ? (
          <div className="growth__status" role={status === "error" ? "alert" : "status"}>
            {status === "loading" ? (
              <p>성장 정보를 불러오는 중이에요…</p>
            ) : (
              <>
                <p>성장 정보를 불러오지 못했어요.</p>
                <button type="button" className="growth__retry" onClick={retry}>
                  다시 시도
                </button>
              </>
            )}
          </div>
        ) : (
          <GrowthContent growth={growth} tab={tab} onTabChange={setTab} />
        )}
      </div>
    </MobileLayout>
  );
}

function GrowthContent({ growth, tab, onTabChange }) {
  const { current, next, percent, remain } = levelProgress(growth.point);

  return (
    <>
      <section className="growth__hero">
        {current.icon && <img src={current.icon} alt="" className="growth__hero-shop" />}
        <h2 className="growth__level">
          Lv.{current.level} {current.name}
        </h2>
        <div
          className="growth__gauge"
          role="progressbar"
          aria-valuenow={Math.round(percent)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="다음 단계까지"
        >
          {/* 조금만 차도 둥근 끝이 보이게 최소 23px */}
          <span
            className="growth__gauge-fill"
            style={{ width: percent > 0 ? `max(23px, ${percent}%)` : 0 }}
          />
        </div>
        <p className="growth__point">
          {next
            ? `${growth.point} / ${next.minPoint} P · ${next.name}까지 ${remain} P`
            : `${growth.point} P · 마지막 단계예요`}
        </p>
      </section>

      <section className="growth__body">
        <div className="growth__tabs" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              className={`growth-chip${tab === t.key ? " growth-chip--selected" : ""}`}
              onClick={() => onTabChange(t.key)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="growth__list" role="tabpanel">
          {tab === "levels" ? (
            <ol className="growth__rows">
              {SHOP_LEVELS.map((level) => {
                const state =
                  level.level === current.level
                    ? "current"
                    : level.level === next?.level
                      ? "next"
                      : level.level < current.level
                        ? "done"
                        : "locked";
                return (
                  <li key={level.level} className={`growth-row growth-row--${state}`}>
                    <span className="growth-row__icon">
                      <img
                        src={level.icon ?? lockIcon}
                        alt=""
                        className={level.icon ? "growth-row__shop" : "growth-row__lock"}
                      />
                    </span>
                    <span className="growth-row__name">{level.name}</span>
                    <span className="growth-row__meta">
                      {level.minPoint === 0 ? "시작 단계" : `누적 ${level.minPoint} P`}
                    </span>
                    {state === "current" && <span className="growth-row__badge">지금</span>}
                    {state === "next" && (
                      <span className="growth-row__badge growth-row__badge--next">다음</span>
                    )}
                  </li>
                );
              })}
            </ol>
          ) : growth.history.length === 0 ? (
            <p className="growth__empty">아직 받은 포인트가 없어요.</p>
          ) : (
            // 포인트 기록은 피그마에 화면이 없어서 성장 단계 줄과 같은 모양으로 만들었어요
            <ul className="growth__rows">
              {growth.history.map((h) => (
                <li key={h.id} className="growth-row">
                  <span className="growth-row__name growth-row__name--history">{h.label}</span>
                  <span className="growth-row__meta">{h.date}</span>
                  <span className="growth-row__plus">+{h.point} P</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}

export default ShopGrowthPage;
