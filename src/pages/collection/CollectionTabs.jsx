import { Link } from "react-router-dom";
import { PATHS } from "../../routes/paths";

const TABS = [
  { key: "collection", label: "도감", to: PATHS.collection },
  { key: "achievements", label: "업적", to: PATHS.achievements },
];

/**
 * K-01 · K-03 위의 도감 / 업적 탭. 탭끼리 옮길 때는 replace라서 뒤로가기는 들어오기 전 화면으로 가요.
 * @param {"collection" | "achievements"} active 지금 탭
 */
function CollectionTabs({ active }) {
  return (
    <nav className="collection-tabs" aria-label="컬렉션">
      {TABS.map((tab) =>
        tab.key === active ? (
          <span key={tab.key} className="collection-tabs__tab collection-tabs__tab--active" aria-current="page">
            {tab.label}
          </span>
        ) : (
          <Link key={tab.key} to={tab.to} replace className="collection-tabs__tab">
            {tab.label}
          </Link>
        ),
      )}
    </nav>
  );
}

export default CollectionTabs;
