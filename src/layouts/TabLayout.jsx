import { Outlet } from "react-router-dom";
import MobileLayout from "./MobileLayout";
import TabBar from "../components/common/TabBar";
import "../styles/components/TabLayout.css";

/**
 * 하단 탭이 있는 화면들(내 상점, 마을, 채팅, 보관함, 마이)의 공통 틀.
 * App.jsx에서 이 화면들의 부모 라우트로 쓰면, 화면 내용은 <Outlet />에, 탭바는 맨 아래에 붙어요.
 * 화면 높이에 딱 맞추고, 내용이 길면 내용 영역만 스크롤돼요.
 */
function TabLayout() {
  return (
    <MobileLayout>
      <div className="tab-layout">
        <div className="tab-layout__content">
          <Outlet />
        </div>
        <TabBar />
      </div>
    </MobileLayout>
  );
}

export default TabLayout;
