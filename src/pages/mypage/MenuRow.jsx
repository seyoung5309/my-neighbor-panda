import { Link } from "react-router-dom";
import { ChevronIcon } from "../../components/common";

/**
 * 마이페이지 · 설정의 흰 목록 줄 (아이콘 + 이름 + 오른쪽 값 + ">")
 * to가 있으면 링크, onClick이 있으면 버튼, 둘 다 없으면 그냥 줄(오른쪽에 children)이에요.
 *
 * @param {string | React.ReactNode} icon 아이콘 그림 주소 또는 직접 그린 요소
 * @param {string} label "거래 내역"
 * @param {string} [value] 오른쪽 회색 글자 ("진행 중 2")
 * @param {string} [to] 이동할 주소
 * @param {() => void} [onClick]
 * @param {"danger"} [tone] 회원 탈퇴처럼 빨간 글자
 * @param {React.ReactNode} [children] 화살표 대신 오른쪽에 둘 것 (화면 모드 버튼 등)
 */
function MenuRow({ icon, label, value, to, onClick, tone, children }) {
  const className = `menu-row${tone ? ` menu-row--${tone}` : ""}`;
  const body = (
    <>
      <span className="menu-row__icon">{typeof icon === "string" ? <img src={icon} alt="" /> : icon}</span>
      <span className="menu-row__label">{label}</span>
      {value != null && <span className="menu-row__value">{value}</span>}
      {children ?? <ChevronIcon className="menu-row__chevron" />}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={className}>
        {body}
      </Link>
    );
  }
  if (onClick) {
    return (
      <button type="button" className={className} onClick={onClick}>
        {body}
      </button>
    );
  }
  return <div className={className}>{body}</div>;
}

export default MenuRow;
