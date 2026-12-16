import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button, ChevronIcon } from "../../components/common";
import MyPandaAvatar from "../../components/MyPandaAvatar";
import { levelForPoint } from "../../constants/shopLevels";
import { getMyPage } from "../../services/mock/mypageApi";
import { PATHS } from "../../routes/paths";
import chatIcon from "../../assets/icons/chat.svg";
import fridgeIcon from "../../assets/icons/fridge.svg";
import bookIcon from "../../assets/icons/book.svg";
import trophyIcon from "../../assets/icons/trophy.svg";
import lockIcon from "../../assets/icons/lock.svg";
import MenuRow from "./MenuRow";
import "../../styles/MyPage.css";

/**
 * M-01 마이페이지 (탭). 내 판다 · 마을 · 레벨, 활동 숫자 4개, 메뉴 6개.
 * 판다 얼굴은 로그인 정보의 색을 바로 써서, M-02에서 바꾸면 여기도 바로 바뀌어요.
 */
function MyPage() {
  const [data, setData] = useState(null);
  const [status, setStatus] = useState("loading"); // loading → done / error
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    // TODO(API 연결): getMyPage를 실제 백엔드 호출로 바꿔요
    getMyPage()
      .then((result) => {
        if (cancelled) return;
        setData(result);
        setStatus("done");
      })
      .catch(() => !cancelled && setStatus("error"));
    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  if (status !== "done") {
    return (
      <main className="mypage mypage--status">
        {status === "loading" ? (
          <p className="mypage__status" role="status">
            내 정보를 불러오는 중이에요…
          </p>
        ) : (
          <div className="mypage__status" role="alert">
            <p>내 정보를 불러오지 못했어요.</p>
            <Button
              onClick={() => {
                setStatus("loading");
                setRetryCount((n) => n + 1);
              }}
            >
              다시 시도
            </Button>
          </div>
        )}
      </main>
    );
  }

  const level = levelForPoint(data.point);
  const collectionPercent = data.collection.total
    ? Math.round((data.collection.registered / data.collection.total) * 100)
    : 0;

  const stats = [
    { label: "식량 순환", value: `${data.cycleCount}회` },
    { label: "나눔", value: `${data.shareCount}회` },
    { label: "도감", value: `${data.collection.registered}/${data.collection.total}` },
    { label: "업적", value: `${data.achievements.done}개` },
  ];

  return (
    <main className="mypage">
      <section className="mypage__profile">
        <MyPandaAvatar size={96} className="mypage__avatar" />
        <h1 className="mypage__name">{data.nickname}</h1>
        <Link to={PATHS.shop.growth} className="mypage__meta">
          <span>
            {data.villageName} · Lv.{level.level} {level.name}
          </span>
          <ChevronIcon size={16} />
        </Link>
      </section>

      <ul className="mypage__stats" aria-label="내 활동">
        {stats.map((stat) => (
          <li key={stat.label} className="mypage__stat">
            <span className="mypage__stat-value">{stat.value}</span>
            <span className="mypage__stat-label">{stat.label}</span>
          </li>
        ))}
      </ul>

      <nav className="mypage__menu" aria-label="마이페이지 메뉴">
        <MenuRow icon={<MyPandaAvatar size={32} />} label="캐릭터 수정" to={PATHS.mypageCharacter} />
        <MenuRow
          icon={chatIcon}
          label="거래 내역"
          value={data.tradingCount > 0 ? `진행 중 ${data.tradingCount}` : undefined}
          to={PATHS.trades}
        />
        <MenuRow icon={fridgeIcon} label="내 보관함" value={`${data.storageCount}개`} to={PATHS.storage} />
        <MenuRow icon={bookIcon} label="식자재 도감" value={`${collectionPercent}%`} to={PATHS.collection} />
        <MenuRow
          icon={trophyIcon}
          label="업적"
          value={`${data.achievements.done} / ${data.achievements.total}`}
          to={PATHS.achievements}
        />
        <MenuRow icon={lockIcon} label="설정" to={PATHS.settings} />
      </nav>
    </main>
  );
}

export default MyPage;
