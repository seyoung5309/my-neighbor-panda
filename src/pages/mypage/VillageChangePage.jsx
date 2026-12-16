import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import MobileLayout from "../../layouts/MobileLayout";
import { Button, TextField, TopBar } from "../../components/common";
import { changeVillage, getVillageMoveInfo, searchVillages } from "../../services/mock/mypageApi";
import { PATHS } from "../../routes/paths";
import villageIcon from "../../assets/icons/village.svg";
import pinIcon from "../../assets/icons/pin.svg";
import "../../styles/MyPage.css";

/**
 * M-05 마을 변경. 지금 마을 → 동 이름으로 찾기 → 하나 고르기 → 옮기기.
 * 진행 중인 거래가 있으면 옮길 수 없고, 진열 상품은 보관함으로 · 보낸 PICK은 취소된다고 미리 알려줘요.
 */
function VillageChangePage() {
  const navigate = useNavigate();
  const [info, setInfo] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(""); // 결과가 어떤 검색어 것인지
  const [searchError, setSearchError] = useState(""); // 검색이 실패했을 때 문구
  const [selected, setSelected] = useState(null);
  const [moving, setMoving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    // TODO(API 연결): getVillageMoveInfo를 실제 백엔드 호출로 바꿔요
    getVillageMoveInfo()
      .then((data) => !cancelled && setInfo(data))
      .catch(() => !cancelled && setLoadError(true));
    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  // 입력을 멈추고 0.3초 뒤에 찾아요 (글자마다 요청하지 않게)
  useEffect(() => {
    const q = query.trim();
    if (!q) return undefined;
    let cancelled = false;
    const timer = setTimeout(() => {
      // TODO(API 연결): searchVillages를 실제 백엔드 호출로 바꿔요
      searchVillages(q)
        .then((list) => {
          if (cancelled) return;
          setResults(list);
          setSearchError("");
          setSearched(q);
        })
        .catch((error) => {
          if (cancelled) return;
          setResults([]);
          setSearchError(error.message || "마을을 찾지 못했어요. 잠시 뒤 다시 찾아 주세요.");
          setSearched(q);
        });
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  const showResults = query.trim() !== "" && searched === query.trim();
  const blocked = (info?.tradingCount ?? 0) > 0;

  const handleMove = async () => {
    setMoving(true);
    setError("");
    try {
      // TODO(API 연결): changeVillage를 실제 백엔드 호출로 바꿔요
      await changeVillage(selected.id);
      navigate(PATHS.settings, { replace: true });
    } catch (err) {
      setError(err.message || "마을을 옮기지 못했어요. 잠시 후 다시 시도해 주세요.");
      setMoving(false);
    }
  };

  // 옮기기 전 안내 (해당하는 것만)
  const notices = info
    ? [
        info.tradingCount > 0 &&
          `진행 중인 거래 ${info.tradingCount}건${info.tradingItem ? `(${info.tradingItem})` : ""}이 끝나야 옮길 수 있어요.`,
        info.displayedCount > 0 && `진열 중인 상품 ${info.displayedCount}개는 보관함으로 돌아가요.`,
        info.sentPickCount > 0 && `보낸 PICK ${info.sentPickCount}건은 자동으로 취소돼요.`,
      ].filter(Boolean)
    : [];

  return (
    <MobileLayout>
      <div className="village-change">
        <TopBar title="마을 변경" />
        <div className="village-change__content">
          {!info && !loadError && (
            <p className="mypage-status" role="status">
              지금 마을을 확인하는 중이에요…
            </p>
          )}
          {loadError && (
            <div className="mypage-status" role="alert">
              <p>마을 정보를 불러오지 못했어요.</p>
              <Button
                onClick={() => {
                  setLoadError(false);
                  setRetryCount((n) => n + 1);
                }}
              >
                다시 시도
              </Button>
            </div>
          )}

          {info && (
            <>
              <section className="current-village" aria-label="지금 마을">
                <img src={villageIcon} alt="" className="current-village__icon" />
                <div className="current-village__text">
                  <span className="current-village__label">지금 마을</span>
                  <strong className="current-village__name">{info.current.name}</strong>
                </div>
                <span className="current-village__meta">
                  {info.current.address} · 이웃 {info.current.neighborCount}명
                </span>
              </section>

              <section className="village-search">
                <h2 className="village-search__title">옮길 동네 찾기</h2>
                <TextField
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setSelected(null);
                  }}
                  placeholder="동 이름으로 찾아보세요 (예: 서교동)"
                  aria-label="옮길 동네 찾기"
                />
                {showResults && searchError && (
                  <p className="village-search__empty" role="alert">
                    {searchError}
                  </p>
                )}
                {showResults && !searchError && results.length === 0 && (
                  <p className="village-search__empty">"{searched}"에 맞는 마을이 없어요.</p>
                )}
                {showResults && results.length > 0 && (
                  <ul className="village-results" role="listbox" aria-label="찾은 마을">
                    {results.map((v) => (
                      <li key={v.id}>
                        <button
                          type="button"
                          role="option"
                          aria-selected={selected?.id === v.id}
                          className={`village-result${selected?.id === v.id ? " village-result--selected" : ""}`}
                          onClick={() => setSelected(v)}
                        >
                          <img src={pinIcon} alt="" className="village-result__pin" />
                          <span className="village-result__text">
                            <span className="village-result__name">{v.name}</span>
                            <span className="village-result__address">{v.address}</span>
                          </span>
                          <span className="village-result__count">
                            {v.neighborCount > 0 ? `이웃 ${v.neighborCount}명` : "새 마을"}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              {notices.length > 0 && (
                <section className="move-notice">
                  <h2 className="move-notice__title">옮기기 전에 확인해 주세요</h2>
                  <ul className="move-notice__list">
                    {notices.map((text) => (
                      <li key={text}>{text}</li>
                    ))}
                  </ul>
                </section>
              )}
            </>
          )}
        </div>

        {info && (
          <div className="village-change__footer">
            {selected && (
              <p className="village-change__route">
                {info.current.dong} → {selected.dong}
              </p>
            )}
            {error && (
              <p className="mypage-error" role="alert">
                {error}
              </p>
            )}
            <Button onClick={handleMove} disabled={!selected || blocked || moving}>
              {moving
                ? "옮기는 중…"
                : blocked
                  ? "거래를 마치면 옮길 수 있어요"
                  : selected
                    ? `${selected.name}로 옮기기`
                    : "옮길 마을을 골라 주세요"}
            </Button>
          </div>
        )}
      </div>
    </MobileLayout>
  );
}

export default VillageChangePage;
