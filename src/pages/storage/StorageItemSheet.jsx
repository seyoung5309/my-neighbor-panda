import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { deleteStorageItem, getStorageItem } from "../../services/mock/storageApi";
import { findFood } from "../../constants/foods";
import { formatMonthDay } from "../../utils/date";
import { PATHS, storageEditPath } from "../../routes/paths";
import closeIcon from "../../assets/icons/close.svg";
import { expiryOf } from "./expiry";
import DeleteItemPopup from "./DeleteItemPopup";
import "../../styles/ShelfItemSheet.css"; // 시트 틀(.sheet-dim, .item-sheet …)은 S-04와 같이 써요
import "../../styles/Storage.css";

/**
 * P-05 식자재 상세 (보관함 위에 올라오는 바텀시트).
 * "삭제"를 누르면 시트 대신 P-07 확인 팝업을 띄워요.
 *
 * @param {string} itemId 보관함 식자재 id
 * @param {() => void} onClose 시트 닫기
 * @param {() => void} onDeleted 삭제가 끝났을 때 (목록을 다시 불러와요)
 */
function StorageItemSheet({ itemId, onClose, onDeleted }) {
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [status, setStatus] = useState("loading"); // loading → done / error
  const [confirming, setConfirming] = useState(false); // P-07 팝업
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    // TODO(API 연결): getStorageItem을 실제 식자재 상세 API로 바꿔요
    getStorageItem(itemId)
      .then((data) => {
        if (cancelled) return;
        setItem(data);
        setStatus("done");
      })
      .catch(() => !cancelled && setStatus("error"));
    return () => {
      cancelled = true;
    };
  }, [itemId]);

  const handleDelete = async () => {
    setDeleting(true);
    setError("");
    try {
      // TODO(API 연결): deleteStorageItem을 실제 삭제 API로 바꿔요
      await deleteStorageItem(itemId);
      onDeleted();
    } catch {
      setConfirming(false);
      setError("삭제하지 못했어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      setDeleting(false);
    }
  };

  if (confirming && item) {
    return (
      <DeleteItemPopup
        item={item}
        submitting={deleting}
        onCancel={() => setConfirming(false)}
        onConfirm={handleDelete}
      />
    );
  }

  const food = item ? findFood(item.food) : null;
  const expiry = item ? expiryOf(item.expiresAt) : null;

  return (
    <div className="sheet-dim" onClick={onClose}>
      <section
        className="item-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="식자재 상세"
        onClick={(e) => e.stopPropagation()}
      >
        {status !== "done" ? (
          <div className="item-sheet__status">
            <p role={status === "error" ? "alert" : "status"}>
              {status === "loading" ? "식자재 정보를 불러오는 중이에요…" : "식자재 정보를 불러오지 못했어요."}
            </p>
            <button type="button" className="item-sheet__close" onClick={onClose} aria-label="닫기">
              <img src={closeIcon} alt="" />
            </button>
          </div>
        ) : (
          <>
            <header className="item-sheet__header pantry-sheet__header">
              <span className="item-sheet__photo">
                {food.icon ? (
                  <img src={food.icon} alt="" />
                ) : (
                  item.photoUrl && <img src={item.photoUrl} alt="" className="pantry-sheet__photo" />
                )}
              </span>
              <div className="item-sheet__heading pantry-sheet__heading">
                <h2 className="item-sheet__title">
                  {item.name} {item.quantity}개
                </h2>
                <p className="pantry-sheet__meta">
                  {(expiry.soon || expiry.expired) && (
                    <span className="pantry-sheet__badge">{expiry.expired ? "지남" : "임박"}</span>
                  )}
                  {item.category} › {item.sub}
                </p>
              </div>
              <button type="button" className="item-sheet__close" onClick={onClose} aria-label="닫기">
                <img src={closeIcon} alt="" />
              </button>
            </header>

            <dl className="item-sheet__info pantry-sheet__info">
              <div className="item-sheet__info-cell">
                <dt>구매 날짜</dt>
                <dd>{formatMonthDay(item.purchasedAt)}</dd>
              </div>
              <div className="item-sheet__info-cell">
                <dt>소비기한</dt>
                <dd className={expiry.soon || expiry.expired ? "pantry-sheet__urgent" : undefined}>
                  {formatMonthDay(item.expiresAt)} · {expiry.label}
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

            <div className="pantry-sheet__bottom">
              <ExpiryNotice dDay={expiry.dDay} expired={expiry.expired} soon={expiry.soon} />
              {error && (
                <p className="pantry-sheet__error" role="alert">
                  {error}
                </p>
              )}
              <div className="pantry-sheet__actions">
                <button
                  type="button"
                  className="pantry-button pantry-button--main"
                  onClick={() => navigate(PATHS.shop.display, { state: { itemId } })}
                  disabled={expiry.expired}
                >
                  상점에 진열하기
                </button>
                <div className="pantry-sheet__row">
                  <button
                    type="button"
                    className="pantry-button pantry-button--ghost"
                    onClick={() => navigate(storageEditPath(itemId))}
                  >
                    수정
                  </button>
                  <button
                    type="button"
                    className="pantry-button pantry-button--ghost"
                    onClick={() => setConfirming(true)}
                  >
                    삭제
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

/** 코랄색 안내문: 지남 / 임박일 때만 보여요 */
function ExpiryNotice({ dDay, expired, soon }) {
  let lines = null;
  if (expired) {
    lines = ["소비기한이 지나서 상점에 올릴 수 없어요.", "삭제하면 폐기 기록에 남아요."];
  } else if (soon) {
    const left = dDay === 0 ? "소비기한이 오늘까지예요." : dDay === 1 ? "소비기한이 하루 남았어요." : `소비기한이 ${dDay}일 남았어요.`;
    lines = [left, "상점에 올려 이웃과 나눠 보세요!"];
  }
  if (!lines) return null;

  return (
    <p className="pantry-sheet__notice">
      {lines.map((line, i) => (
        <span key={i}>
          {line}
          {i < lines.length - 1 && <br />}
        </span>
      ))}
    </p>
  );
}

export default StorageItemSheet;
