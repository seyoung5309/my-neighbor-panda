import { useNavigate } from "react-router-dom";
import "../../styles/components/TopBar.css";

/**
 * 상단 바: 왼쪽 뒤로가기 화살표 + 가운데 제목.
 *
 * @param {string} title 가운데 제목
 * @param {() => void} [onBack] 뒤로가기 동작 (기본: 이전 페이지)
 * @param {boolean} [hideBack] 뒤로가기 버튼 숨기기
 */
function TopBar({ title, onBack, hideBack = false }) {
  const navigate = useNavigate();
  const handleBack = onBack ?? (() => navigate(-1));

  return (
    <header className="top-bar">
      {hideBack ? (
        <span className="top-bar__spacer" />
      ) : (
        <button
          type="button"
          className="top-bar__back"
          onClick={handleBack}
          aria-label="뒤로가기"
        >
          <ArrowLeftIcon />
        </button>
      )}
      <h1 className="top-bar__title text-topbar">{title}</h1>
      <span className="top-bar__spacer" />
    </header>
  );
}

// 피그마 "Arrow - Left 2 (Iconly Bold)" 아이콘
function ArrowLeftIcon() {
  return (
    <svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path
        d="M28.8 13.2c-.9-.6-2.1-.5-3 .2l-8.4 7.9a3.6 3.6 0 0 0 0 5.4l8.4 7.9c.9.7 2.1.8 3 .2.9-.6 1.2-1.7 1.2-2.7V15.9c0-1-.3-2.1-1.2-2.7Z"
        fill="currentColor"
      />
    </svg>
  );
}

export default TopBar;
