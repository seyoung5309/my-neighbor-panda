import MobileLayout from "../../layouts/MobileLayout";
import { TopBar } from "../../components/common";
import "../../styles/components/PlaceholderPage.css";

/**
 * 아직 만들지 않은 화면 자리. 실제 화면을 만들면 App.jsx에서 교체해 주세요.
 */
function PlaceholderPage({ title }) {
  return (
    <MobileLayout>
      <TopBar title={title} />
      <main className="placeholder">
        <p className="placeholder__name text-heading">{title}</p>
        <p className="placeholder__note text-caption">새 디자인으로 만드는 중이에요</p>
      </main>
    </MobileLayout>
  );
}

export default PlaceholderPage;
