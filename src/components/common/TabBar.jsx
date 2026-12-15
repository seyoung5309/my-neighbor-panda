import { NavLink } from "react-router-dom";
import PandaAvatar from "../signup/PandaAvatar";
import { PATHS } from "../../routes/paths";
import shopIcon from "../../assets/icons/shop.svg";
import villageIcon from "../../assets/icons/village.svg";
import chatIcon from "../../assets/icons/chat.svg";
import fridgeIcon from "../../assets/icons/fridge.svg";
import "../../styles/components/TabBar.css";

const TABS = [
  { to: PATHS.home, label: "내 상점", icon: shopIcon },
  { to: PATHS.village, label: "마을", icon: villageIcon },
  { to: PATHS.chat, label: "채팅", icon: chatIcon },
  { to: PATHS.storage, label: "보관함", icon: fridgeIcon },
  { to: PATHS.mypage, label: "마이" }, // 아이콘 대신 내 판다 얼굴
];

/**
 * 하단 탭바 (피그마 "TabBar").
 * 지금 있는 화면의 탭은 진하게 + 연두 글자, 나머지는 흐리게(50%) 보여요.
 * 보통은 직접 쓰지 말고 TabLayout으로 감싸면 자동으로 붙어요.
 */
function TabBar() {
  return (
    <nav className="tab-bar" aria-label="하단 메뉴">
      {TABS.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          className={({ isActive }) => `tab-bar__item${isActive ? " tab-bar__item--active" : ""}`}
        >
          <span className="tab-bar__icon">
            {tab.icon ? (
              <img src={tab.icon} alt="" />
            ) : (
              <PandaAvatar size={42} color="#FFEE2E" className="tab-bar__avatar" />
            )}
          </span>
          <span className="tab-bar__label">{tab.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

export default TabBar;
