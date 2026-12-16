import { useEffect, useState } from "react";
import MobileLayout from "../../layouts/MobileLayout";
import { Button, TopBar } from "../../components/common";
import { getVillageShops } from "../../services/mock/villageApi";
import ShopRow from "./ShopRow";
import "../../styles/Village.css";

const SORT_OPTIONS = [
  { key: "new", label: "새 상품순" },
  { key: "level", label: "레벨 높은 순" },
  { key: "name", label: "이름순" },
];

/** V-06 이웃 상점 전체 보기 (마을 V-01 "이웃 상점 전체 보기"에서 와요) */
function VillageShopsPage() {
  const [sort, setSort] = useState("new");
  const [data, setData] = useState(null);
  const [status, setStatus] = useState("loading");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    // TODO(API 연결): getVillageShops를 실제 백엔드 호출로 바꿔요 (정렬은 서버가 해 줘요)
    getVillageShops(sort)
      .then((result) => {
        if (cancelled) return;
        setData(result);
        setStatus("done");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [sort, retryCount]);

  const changeSort = (key) => {
    if (key === sort) return;
    setStatus("loading");
    setSort(key);
  };

  const retry = () => {
    setStatus("loading");
    setRetryCount((n) => n + 1);
  };

  return (
    <MobileLayout>
      <div className="village-page">
        <TopBar title="이웃 상점" />
        <main className="village-shops">
          <div className="village-shops__head">
            <p className="village-shops__meta">
              {data ? `${data.villageName} · 상점 ${data.storeCount}곳` : " "}
            </p>
            <div className="village-chips" role="group" aria-label="정렬">
              {SORT_OPTIONS.map((option) => (
                <button
                  key={option.key}
                  type="button"
                  className={`village-chip${sort === option.key ? " village-chip--active" : ""}`}
                  aria-pressed={sort === option.key}
                  onClick={() => changeSort(option.key)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {status === "error" ? (
            <div className="village__status-box" role="alert">
              <p className="village__status-text">이웃 상점을 불러오지 못했어요.</p>
              <Button onClick={retry}>다시 시도</Button>
            </div>
          ) : status === "loading" && !data ? (
            <p className="village__status-text" role="status">
              이웃 상점을 찾는 중이에요…
            </p>
          ) : data.shops.length === 0 ? (
            <p className="village__empty">아직 마을에 이웃 상점이 없어요.</p>
          ) : (
            <ul className={`shop-list${status === "loading" ? " shop-list--loading" : ""}`}>
              {data.shops.map((shop) => (
                <ShopRow key={shop.id} shop={shop} />
              ))}
            </ul>
          )}
        </main>
      </div>
    </MobileLayout>
  );
}

export default VillageShopsPage;
