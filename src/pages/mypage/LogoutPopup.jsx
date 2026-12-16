import MyPandaAvatar from "../../components/MyPandaAvatar";
import "../../styles/PricePopup.css"; // .popup-dim 같이 써요

/**
 * M-07 로그아웃 확인 팝업 (설정 위)
 * @param {() => void} onCancel 취소 · 바깥 누르기
 * @param {() => void} onConfirm 로그아웃
 */
function LogoutPopup({ onCancel, onConfirm }) {
  return (
    <div className="popup-dim" onClick={onCancel}>
      <div
        className="confirm-popup"
        role="dialog"
        aria-modal="true"
        aria-labelledby="logout-title"
        onClick={(e) => e.stopPropagation()}
      >
        <MyPandaAvatar size={64} />
        <h2 id="logout-title" className="confirm-popup__title">
          로그아웃할까요?
        </h2>
        <p className="confirm-popup__desc">
          <span className="mypage-line">다시 로그인하면 내 상점과 보관함은</span>
          <span className="mypage-line">그대로 이어서 쓸 수 있어요.</span>
        </p>
        <div className="confirm-popup__actions">
          <button type="button" className="mypage-button mypage-button--ghost" onClick={onCancel}>
            취소
          </button>
          <button type="button" className="mypage-button mypage-button--coral" onClick={onConfirm}>
            로그아웃
          </button>
        </div>
      </div>
    </div>
  );
}

export default LogoutPopup;
