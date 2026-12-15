import PandaAvatar from "../../components/signup/PandaAvatar";
import { findFood } from "../../constants/foods";
import { timeAgo } from "../../utils/timeAgo";
import "../../styles/PricePopup.css"; // .popup-dim 같이 써요
import "../../styles/PickPopup.css";

const STATUS_LABEL = { waiting: "대기중", trading: "거래 신청중" };

/**
 * S-05 받은 PICK 확인 팝업 (내 상점 위에 떠요).
 * 거절하면 상세 시트(S-04)로 돌아가고, 수락하면 채팅방으로 가요.
 *
 * @param {object} item 매대 상품 { food, quantity, price, status, picks }
 * @param {object} pick 확인할 PICK { nickname, level, levelName, minutesAgo, color }
 * @param {"accept" | "reject" | null} submitting 요청 중인 버튼
 * @param {string} error 실패 문구
 * @param {() => void} onClose 바깥을 눌렀을 때
 * @param {() => void} onReject 거절
 * @param {() => void} onAccept 수락하기
 */
function PickPopup({ item, pick, submitting, error, onClose, onReject, onAccept }) {
  const food = findFood(item.food);
  const otherCount = item.picks.length - 1; // 수락하면 자동으로 거절되는 다른 PICK
  const busy = !!submitting;

  return (
    <div className="popup-dim" onClick={busy ? undefined : onClose}>
      <div
        className="pick-popup"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pick-popup-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="pick-popup-title" className="pick-popup__title">
          받은 PICK
        </h2>

        <div className="pick-popup__neighbor">
          <PandaAvatar size={80} color={pick.color} className="pick-popup__avatar" />
          <p className="pick-popup__name">{pick.nickname}</p>
          <p className="pick-popup__meta">
            <span className="pick-popup__level">
              Lv.{pick.level} {pick.levelName}
            </span>
            {timeAgo(pick.minutesAgo)} PICK
          </p>
        </div>

        <div className="pick-popup__item">
          {food.icon && <img src={food.icon} alt="" />}
          <p className="pick-popup__item-name">
            {food.name} {item.quantity}개 · {item.price === 0 ? "나눔" : `${item.price} M`}
          </p>
          <span className={`pick-popup__badge pick-popup__badge--${item.status}`}>
            {STATUS_LABEL[item.status]}
          </span>
        </div>

        <p className="pick-popup__guide">
          수락하면 {pick.nickname}와의 채팅방이 열리고, 상품은 거래 신청중으로 바뀌어요.
          {otherCount > 0 && (
            <>
              <br />이 상품의 다른 PICK {otherCount}건은 자동으로 거절돼요.
            </>
          )}
        </p>

        {error && (
          <p className="pick-popup__error" role="alert">
            {error}
          </p>
        )}

        <div className="pick-popup__actions">
          <button type="button" className="pick-popup__reject" onClick={onReject} disabled={busy}>
            {submitting === "reject" ? "거절하는 중…" : "거절"}
          </button>
          <button type="button" className="pick-popup__accept" onClick={onAccept} disabled={busy}>
            {submitting === "accept" ? "수락하는 중…" : "수락하기"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default PickPopup;
