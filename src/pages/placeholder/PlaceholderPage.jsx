import MobileLayout from "../../layouts/MobileLayout";
import { TopBar } from "../../components/common";
import "../../styles/components/PlaceholderPage.css";

/**
 * 아직 만들지 않은 화면 자리. 실제 화면을 만들면 App.jsx에서 교체해 주세요.
 * @param {boolean} [tab] 하단 탭 화면이면 true (TabLayout이 이미 틀을 감싸서 상단바 없이 그려요)
 */
function PlaceholderPage({ title, tab = false }) {
  const content = (
    <main className="placeholder">
      <p className="placeholder__name text-heading">{title}</p>
      <p className="placeholder__note text-caption">새 디자인으로 만드는 중이에요</p>
    </main>
  );

  if (tab) return content;

  return (
    <MobileLayout>
      <TopBar title={title} />
      {content}
    </MobileLayout>
  );
}

export default PlaceholderPage;
