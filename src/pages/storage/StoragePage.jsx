import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { getStorageItems } from "../../services/mock/storageApi";
import { CATEGORIES } from "../../constants/foodCatalog";
import { findFood } from "../../constants/foods";
import { PATHS } from "../../routes/paths";
import { expiryOf } from "./expiry";
import StorageItemSheet from "./StorageItemSheet";
import RegisterDonePopup from "./RegisterDonePopup";
import "../../styles/Storage.css";

const FILTERS = ["전체", ...CATEGORIES];

/**
 * P-01 보관함 (하단 탭).
 * 카드를 누르면 P-05 상세 시트, 등록을 마치고 돌아오면 P-04 등록 완료 팝업을 띄워요.
 *
 * 다른 화면에서 올 때 location.state로 알려줘요
 *  - { registeredId }: P-03에서 방금 넣은 식자재 → P-04 팝업
 *  - { openItemId }: P-06에서 저장하고 돌아옴 → 그 식자재 상세 시트
 */
function StoragePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [items, setItems] = useState(null); // null: 불러오는 중
  const [error, setError] = useState(false);
  const [reloadCount, setReloadCount] = useState(0); // 바뀌면 다시 불러와요
  const [filter, setFilter] = useState("전체");
  const [openId, setOpenId] = useState(location.state?.openItemId ?? null); // P-05 시트
  const [registeredId, setRegisteredId] = useState(location.state?.registeredId ?? null); // P-04 팝업

  // 한 번 쓴 location.state는 지워요 (새로고침·뒤로가기로 팝업이 다시 뜨지 않게)
  useEffect(() => {
    if (location.state) navigate(location.pathname, { replace: true, state: null });
  }, [location.state, location.pathname, navigate]);

  useEffect(() => {
    let cancelled = false;
    // TODO(API 연결): getStorageItems를 실제 보관함 목록 API로 바꿔요
    getStorageItems()
      .then((list) => {
        if (cancelled) return;
        setItems(list);
        setError(false);
      })
      .catch(() => !cancelled && setError(true));
    return () => {
      cancelled = true;
    };
  }, [reloadCount]);

  const reload = useCallback(() => setReloadCount((n) => n + 1), []);

  const retry = () => {
    setError(false);
    setItems(null);
    reload();
  };

  const visible = items?.filter((item) => filter === "전체" || item.category === filter) ?? [];
  const soonCount = items?.filter((item) => expiryOf(item.expiresAt).soon).length ?? 0;
  const registered = items?.find((item) => item.id === registeredId);

  return (
    <div className="storage">
      <header className="storage__header">
        <div className="storage__title-row">
          <h1 className="storage__title">보관함</h1>
          <button
            type="button"
            className="storage__add"
            onClick={() => navigate(PATHS.storageNew)}
          >
            <PlusIcon />
            등록
          </button>
        </div>
        <p className="storage__summary">
          {items ? `${items.length}개 · 소비기한 임박 ${soonCount}개` : " "}
        </p>
      </header>

      <div className="storage__filters" role="tablist" aria-label="분류">
        {FILTERS.map((name) => (
          <button
            key={name}
            type="button"
            role="tab"
            aria-selected={filter === name}
            className={`filter-chip${filter === name ? " filter-chip--active" : ""}`}
            onClick={() => setFilter(name)}
          >
            {name}
          </button>
        ))}
      </div>

      <main className="storage__body">
        {error && (
          <div className="storage__message" role="alert">
            <p>보관함을 불러오지 못했어요.</p>
            <button type="button" className="storage__retry" onClick={retry}>
              다시 시도
            </button>
          </div>
        )}
        {!error && !items && <p className="storage__message">보관함을 여는 중이에요…</p>}
        {items?.length === 0 && (
          <p className="storage__message">
            보관함이 비어 있어요.
            <br />
            등록 버튼으로 식자재를 넣어 보세요.
          </p>
        )}
        {items?.length > 0 && visible.length === 0 && (
          <p className="storage__message">{filter}에 넣어 둔 식자재가 없어요.</p>
        )}

        {visible.length > 0 && (
          <ul className="pantry-grid">
            {visible.map((item) => (
              <li key={item.id}>
                <PantryCard item={item} onClick={() => setOpenId(item.id)} />
              </li>
            ))}
          </ul>
        )}
      </main>

      {openId && (
        <StorageItemSheet
          itemId={openId}
          onClose={() => setOpenId(null)}
          onDeleted={() => {
            setOpenId(null);
            reload();
          }}
        />
      )}

      {registered && (
        <RegisterDonePopup item={registered} onClose={() => setRegisteredId(null)} />
      )}
    </div>
  );
}

/** 보관함 카드: 그림 + 왼쪽 위 소비기한 배지 + 오른쪽 아래 수량 + 이름 (진열한 식자재는 보관함에 없어요) */
function PantryCard({ item, onClick }) {
  const food = findFood(item.food);
  const expiry = expiryOf(item.expiresAt);

  const urgent = expiry.expired || expiry.soon; // 임박·지남은 코랄 배지, 그 외는 글자만

  return (
    <button type="button" className="pantry-card" onClick={onClick}>
      <span className="pantry-card__box">
        {food.icon ? (
          <img src={food.icon} alt="" className="pantry-card__food" />
        ) : (
          item.photoUrl && <img src={item.photoUrl} alt="" className="pantry-card__photo" />
        )}
        <span className={`pantry-card__badge${urgent ? " pantry-card__badge--urgent" : ""}`}>
          {expiry.label}
        </span>
        <span className="pantry-card__count">x {item.quantity}</span>
      </span>
      <span className="pantry-card__name">{item.name}</span>
    </button>
  );
}

// 피그마 "등록" 버튼의 + (13×13)
function PlusIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 13 13" fill="none" aria-hidden="true">
      <path d="M6.5 1v11M1 6.5h11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default StoragePage;
