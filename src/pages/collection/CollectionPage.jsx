import { useEffect, useState } from "react";
import MobileLayout from "../../layouts/MobileLayout";
import { Button, TopBar } from "../../components/common";
import { getCollection, markCollectionSeen } from "../../services/mock/collectionApi";
import CollectionTabs from "./CollectionTabs";
import CollectionCard from "./CollectionCard";
import CollectionDetailPopup from "./CollectionDetailPopup";
import { collectionPercent } from "./collectionText";
import "../../styles/Collection.css";

const ALL = "전체";

/**
 * K-01 식자재 도감. 대분류 칩으로 거르고, 모은 칸을 누르면 K-02 상세가 떠요 (열면 NEW가 지워져요).
 */
function CollectionPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [category, setCategory] = useState(ALL);
  const [openNo, setOpenNo] = useState(null);

  useEffect(() => {
    let cancelled = false;
    // TODO(API 연결): getCollection을 실제 백엔드 호출로 바꿔요
    getCollection()
      .then((result) => !cancelled && setData(result))
      .catch(() => !cancelled && setError(true));
    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  const openEntry = (entry) => {
    setOpenNo(entry.no);
    if (entry.isNew) {
      // 화면은 바로 지우고, 서버에도 봤다고 알려요
      setData((prev) => ({
        ...prev,
        entries: prev.entries.map((e) => (e.no === entry.no ? { ...e, isNew: false } : e)),
      }));
      markCollectionSeen(entry.no).catch(() => {});
    }
  };

  const chips = data
    ? [{ name: ALL, registered: data.registered, total: data.total }, ...data.categories]
    : [];
  const entries = data ? data.entries.filter((e) => category === ALL || e.category === category) : [];
  const percent = data ? collectionPercent(data.registered, data.total) : 0;
  const openEntryData = data?.entries.find((e) => e.no === openNo);

  return (
    <MobileLayout>
      <div className="collection">
        <TopBar title="식자재 도감" />
        <div className="collection__content">
          <CollectionTabs active="collection" />

          {!data && !error && (
            <p className="collection-status" role="status">
              도감을 불러오는 중이에요…
            </p>
          )}
          {error && (
            <div className="collection-status" role="alert">
              <p>도감을 불러오지 못했어요.</p>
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
              <div className="collection-chips" role="group" aria-label="분류">
                {chips.map((chip) => (
                  <button
                    key={chip.name}
                    type="button"
                    className={`collection-chip${category === chip.name ? " collection-chip--active" : ""}`}
                    aria-pressed={category === chip.name}
                    onClick={() => setCategory(chip.name)}
                  >
                    {chip.name} {chip.registered}/{chip.total}
                  </button>
                ))}
              </div>

              <div className="collection-progress">
                <strong className="collection-progress__count">
                  {data.registered} / {data.total}
                </strong>
                <div
                  className="collection-progress__bar"
                  role="progressbar"
                  aria-label="도감 수집률"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={percent}
                >
                  <span className="collection-progress__fill" style={{ width: `${percent}%` }} />
                </div>
                <span className="collection-progress__percent">{percent}%</span>
              </div>

              <ul className="collection-grid" aria-label={`${category} 도감`}>
                {entries.map((entry) => (
                  <CollectionCard
                    key={entry.no}
                    entry={entry}
                    onClick={entry.collected ? () => openEntry(entry) : undefined}
                  />
                ))}
              </ul>
            </>
          )}
        </div>
      </div>

      {openEntryData && <CollectionDetailPopup entry={openEntryData} onClose={() => setOpenNo(null)} />}
    </MobileLayout>
  );
}

export default CollectionPage;
