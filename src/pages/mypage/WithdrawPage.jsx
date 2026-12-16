import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import MobileLayout from "../../layouts/MobileLayout";
import { Button, TopBar } from "../../components/common";
import PandaCharacter from "../../components/signup/PandaCharacter";
import MyPandaAvatar from "../../components/MyPandaAvatar";
import { useAuth } from "../../context/authContext";
import { DEFAULT_APRON, DEFAULT_CHEEK } from "../../constants/pandaColors";
import { levelForPoint } from "../../constants/shopLevels";
import { getWithdrawInfo, withdraw } from "../../services/mock/mypageApi";
import { PATHS, chatRoomPath } from "../../routes/paths";
import shopIcon from "../../assets/icons/shop.svg";
import bookIcon from "../../assets/icons/book.svg";
import fridgeIcon from "../../assets/icons/fridge.svg";
import coinIcon from "../../assets/icons/coin.svg";
import chatIcon from "../../assets/icons/chat.svg";
import "../../styles/MyPage.css";

/**
 * M-08 회원 탈퇴. 지워지는 정보를 보여주고, 진행 중인 거래가 있으면 막아요.
 * "위 안내를 모두 확인했어요"를 체크해야 탈퇴하기가 켜져요.
 */
function WithdrawPage() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [info, setInfo] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [agreed, setAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    // TODO(API 연결): getWithdrawInfo를 실제 백엔드 호출로 바꿔요
    getWithdrawInfo()
      .then((data) => !cancelled && setInfo(data))
      .catch(() => !cancelled && setLoadError(true));
    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  const blocked = (info?.trading.count ?? 0) > 0;

  const handleWithdraw = async () => {
    setSubmitting(true);
    setError("");
    try {
      // TODO(API 연결): withdraw를 실제 백엔드 호출로 바꿔요
      await withdraw();
      signOut();
      navigate(PATHS.splash, { replace: true });
    } catch (err) {
      setError(err.message || "탈퇴하지 못했어요. 잠시 후 다시 시도해 주세요.");
      setSubmitting(false);
    }
  };

  const level = info ? levelForPoint(info.point) : null;
  const items = info
    ? [
        { icon: <MyPandaAvatar size={22} />, text: "캐릭터와 닉네임" },
        { icon: fridgeIcon, text: `보관함 식자재 ${info.storageCount}개` },
        { icon: shopIcon, text: `상점 Lv.${level.level} · ${info.point} P` },
        { icon: coinIcon, text: `마일리지 ${info.coins} M` },
        { icon: bookIcon, text: `도감 ${info.collectionCount}종 · 업적 ${info.achievementCount}개` },
        { icon: chatIcon, text: "채팅 · 거래 내역" },
      ]
    : [];

  return (
    <MobileLayout>
      <div className="withdraw">
        <TopBar title="회원 탈퇴" />
        <div className="withdraw__content">
          <section className="withdraw__hero">
            <PandaCharacter
              cheekColor={user?.cheekColor ?? DEFAULT_CHEEK}
              apronColor={user?.apronColor ?? DEFAULT_APRON}
              className="withdraw__panda"
            />
            <div className="withdraw__hero-text">
              <h2 className="withdraw__title">정말 떠나시나요?</h2>
              <p className="withdraw__desc">탈퇴하면 아래 정보가 모두 지워지고 되돌릴 수 없어요.</p>
            </div>
          </section>

          {!info && !loadError && (
            <p className="mypage-status" role="status">
              지워질 정보를 확인하는 중이에요…
            </p>
          )}
          {loadError && (
            <div className="mypage-status" role="alert">
              <p>정보를 불러오지 못했어요.</p>
              <Button
                onClick={() => {
                  setLoadError(false);
                  setRetryCount((n) => n + 1);
                }}
              >
                다시 시도
              </Button>
            </div>
          )}

          {info && (
            <>
              <section className="withdraw__box">
                <h3 className="withdraw__box-title">지워지는 정보</h3>
                <ul className="withdraw__items">
                  {items.map((item) => (
                    <li key={item.text} className="withdraw__item">
                      <span className="withdraw__item-icon">
                        {typeof item.icon === "string" ? <img src={item.icon} alt="" /> : item.icon}
                      </span>
                      {item.text}
                    </li>
                  ))}
                </ul>
              </section>

              {blocked && (
                <section className="withdraw__warning" role="alert">
                  <p className="withdraw__warning-title">
                    진행 중인 거래 {info.trading.count}건이 있어요
                    {info.trading.item ? ` (${info.trading.item})` : ""}.
                  </p>
                  <p className="withdraw__warning-desc">거래를 끝내거나 취소해야 탈퇴할 수 있어요.</p>
                  {info.trading.roomId && (
                    <Link to={chatRoomPath(info.trading.roomId)} className="withdraw__warning-link">
                      채팅방으로 가기
                    </Link>
                  )}
                </section>
              )}

              <label className="withdraw__agree">
                <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
                <span className="withdraw__checkbox" aria-hidden="true" />
                위 안내를 모두 확인했어요
              </label>
            </>
          )}
        </div>

        {info && (
          <div className="withdraw__footer">
            {error && (
              <p className="mypage-error" role="alert">
                {error}
              </p>
            )}
            <Button onClick={handleWithdraw} disabled={!agreed || blocked || submitting}>
              {submitting ? "탈퇴하는 중…" : "탈퇴하기"}
            </Button>
          </div>
        )}
      </div>
    </MobileLayout>
  );
}

export default WithdrawPage;
