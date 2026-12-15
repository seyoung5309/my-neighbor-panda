import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PandaAvatar from "../../components/signup/PandaAvatar";
import { getShelfItem, cancelDisplay } from "../../services/mock/shopApi";
import { findFood, formatDDay, dDayTone } from "../../constants/foods";
import { PATHS } from "../../routes/paths";
import closeIcon from "../../assets/icons/close.svg";
import CancelDisplayPopup from "./CancelDisplayPopup";
import "../../styles/ShelfItemSheet.css";

const STATUS_LABEL = { waiting: "대기중", trading: "거래 신청중" };

const timeAgo = (minutes) => {
  if (minutes < 1) return "방금";
  if (minutes < 60) return `${minutes}분 전`;
  if (minutes < 60 * 24) return `${Math.floor(minutes / 60)}시간 전`;
  return `${Math.floor(minutes / (60 * 24))}일 전`;
};

/**
 * S-04 내 진열 상품 상세 (내 상점 위에 올라오는 바텀시트).
 * "진열 취소"를 누르면 S-06 확인 팝업을 띄워요.
 *
 * @param {string} itemId 매대 상품 id
 * @param {() => void} onClose 시트 닫기
 * @param {() => void} onCanceled 진열 취소가 끝났을 때 (매대를 다시 불러와요)
 */
function ShelfItemSheet({ itemId, onClose, onCanceled }) {
  const [item, setItem] = useState(null);
  const [status, setStatus] = useState("loading"); // loading → done / error
  const [confirming, setConfirming] = useState(false); // S-06 팝업
  const [canceling, setCanceling] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    // TODO(API 연결): getShelfItem을 실제 백엔드 호출로 바꿔요
    getShelfItem(itemId)
      .then((data) => {
        if (cancelled) return;
        setItem(data);
        setStatus("done");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [itemId]);

  const handleCancelDisplay = async () => {
    setCanceling(true);
    setError("");
    try {
      // TODO(API 연결): cancelDisplay를 실제 백엔드 호출로 바꿔요
      await cancelDisplay(itemId);
      onCanceled();
    } catch {
      setConfirming(false);
      setError("진열을 취소하지 못했어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      setCanceling(false);
    }
  };

  const food = item ? findFood(item.food) : null;

  // S-06: 피그마처럼 시트를 잠시 내리고 내 상점 위에 확인 팝업만 띄워요.
  // 컴포넌트는 그대로라 "아니요"를 누르면 불러온 상세 정보 그대로 시트가 다시 보여요.
  if (confirming) {
    return (
      <CancelDisplayPopup
        item={item}
        submitting={canceling}
        onCancel={() => setConfirming(false)}
        onConfirm={handleCancelDisplay}
      />
    );
  }
  const trading = item?.status === "trading";

  return (
    <div className="sheet-dim" onClick={onClose}>
      <section
        className="item-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="내 진열 상품 상세"
        onClick={(e) => e.stopPropagation()}
      >
        {status !== "done" ? (
          <div className="item-sheet__status">
            <p role={status === "error" ? "alert" : "status"}>
              {status === "loading" ? "상품 정보를 불러오는 중이에요…" : "상품 정보를 불러오지 못했어요."}
            </p>
            <button type="button" className="item-sheet__close" onClick={onClose} aria-label="닫기">
              <img src={closeIcon} alt="" />
            </button>
          </div>
        ) : (
          <>
            <header className="item-sheet__header">
              <span className="item-sheet__photo">
                {food.icon && <img src={food.icon} alt="" />}
              </span>
              <div className="item-sheet__heading">
                <h2 className="item-sheet__title">
                  {food.name} {item.quantity}개
                </h2>
                <p className="item-sheet__meta">
                  {item.displayedDays === 0 ? "오늘 진열" : `진열한 지 ${item.displayedDays}일`} ·{" "}
                  {item.category}
                </p>
                <div className="item-sheet__badges">
                  <span className="item-sheet__badge item-sheet__badge--price">
                    {item.price === 0 ? "나눔" : `${item.price} M`}
                  </span>
                  <span className={`item-sheet__badge item-sheet__badge--${item.status}`}>
                    {STATUS_LABEL[item.status]}
                  </span>
                </div>
              </div>
              <button type="button" className="item-sheet__close" onClick={onClose} aria-label="닫기">
                <img src={closeIcon} alt="" />
              </button>
            </header>

            <dl className="item-sheet__info">
              <div className="item-sheet__info-cell">
                <dt>구매 날짜</dt>
                <dd>{item.purchasedAt}</dd>
              </div>
              <div className="item-sheet__info-cell">
                <dt>소비기한</dt>
                <dd className={`item-sheet__d-day--${dDayTone(item.dDay)}`}>
                  {item.expiresAt} · {formatDDay(item.dDay)}
                </dd>
              </div>
              <div className="item-sheet__info-cell">
                <dt>수량</dt>
                <dd>{item.quantity}개</dd>
              </div>
              <div className="item-sheet__info-cell">
                <dt>보관 상태</dt>
                <dd>{item.storage}</dd>
              </div>
            </dl>

            <div className="item-sheet__picks">
              <h3 className="item-sheet__picks-title">
                받은 PICK
                {item.picks.length > 0 && (
                  <span className="item-sheet__picks-count">{item.picks.length}건</span>
                )}
              </h3>
              {item.picks.length === 0 ? (
                <p className="item-sheet__caption">아직 받은 PICK이 없어요.</p>
              ) : (
                <>
                  <ul className="item-sheet__pick-list">
                    {item.picks.map((pick) => (
                      <li key={pick.id} className="pick-row">
                        <PandaAvatar size={40} color={pick.color} className="pick-row__avatar" />
                        <div className="pick-row__text">
                          <p className="pick-row__name">{pick.nickname}</p>
                          <p className="pick-row__meta">
                            Lv.{pick.level} {pick.levelName} · {timeAgo(pick.minutesAgo)} PICK
                          </p>
                        </div>
                        <Link to={PATHS.shop.picks} className="pick-row__button">
                          확인
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <p className="item-sheet__caption">거래가 시작되면 여기서 채팅방으로 가요</p>
                </>
              )}
            </div>

            {error && (
              <p className="item-sheet__error" role="alert">
                {error}
              </p>
            )}

            <button
              type="button"
              className="item-sheet__cancel"
              onClick={() => setConfirming(true)}
              disabled={trading}
            >
              {trading ? "거래 신청중이라 취소할 수 없어요" : "진열 취소 (보관함으로)"}
            </button>
          </>
        )}
      </section>
    </div>
  );
}

export default ShelfItemSheet;
