import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import MobileLayout from "../../layouts/MobileLayout";
import { Button, TopBar } from "../../components/common";
import { findFood } from "../../constants/foods";
import { getTrades } from "../../services/mock/mypageApi";
import { chatRoomPath } from "../../routes/paths";
import { timeLabel } from "../../utils/timeAgo";
import { openedDayLabel, priceLabel, productTitle } from "../chat/chatText";
import "../../styles/MyPage.css";

const TABS = [
  { key: "given", label: "나눈 것" }, // 내가 판매자
  { key: "received", label: "받은 것" }, // 내가 구매자
];

/**
 * M-03 거래 내역. 나눈 것 / 받은 것 탭, 진행 중 → 완료 순. 줄을 누르면 그 거래의 채팅방으로 가요.
 */
function TradesPage() {
  const [tab, setTab] = useState("given");
  const [result, setResult] = useState({ tab: null, trades: [], error: false });
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    // TODO(API 연결): getTrades를 실제 백엔드 호출로 바꿔요
    getTrades(tab)
      .then((trades) => !cancelled && setResult({ tab, trades, error: false }))
      .catch(() => !cancelled && setResult({ tab, trades: [], error: true }));
    return () => {
      cancelled = true;
    };
  }, [tab, retryCount]);

  const loading = result.tab !== tab;
  const trading = result.trades.filter((t) => t.status === "trading");
  const done = result.trades.filter((t) => t.status === "done");

  return (
    <MobileLayout>
      <div className="trades">
        <TopBar title="거래 내역" />
        <div className="trades__content">
          <div className="trades__tabs" role="tablist" aria-label="거래 종류">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={tab === t.key}
                className={`chip${tab === t.key ? " chip--active" : ""}`}
                onClick={() => setTab(t.key)}
              >
                {t.label}
              </button>
            ))}
          </div>

          {loading && (
            <p className="mypage-status" role="status">
              거래 내역을 불러오는 중이에요…
            </p>
          )}
          {!loading && result.error && (
            <div className="mypage-status" role="alert">
              <p>거래 내역을 불러오지 못했어요.</p>
              <Button
                onClick={() => {
                  setResult({ tab: null, trades: [], error: false });
                  setRetryCount((n) => n + 1);
                }}
              >
                다시 시도
              </Button>
            </div>
          )}
          {!loading && !result.error && result.trades.length === 0 && (
            <p className="mypage-status">
              {tab === "given" ? "아직 이웃에게 나눈 식자재가 없어요." : "아직 이웃에게 받은 식자재가 없어요."}
            </p>
          )}

          {!loading && trading.length > 0 && <TradeGroup title="진행 중" trades={trading} tab={tab} />}
          {!loading && done.length > 0 && <TradeGroup title="완료" trades={done} tab={tab} />}
        </div>
      </div>
    </MobileLayout>
  );
}

function TradeGroup({ title, trades, tab }) {
  return (
    <section className="trades__group">
      <h2 className="trades__group-title">{title}</h2>
      <ul className="trades__list">
        {trades.map((trade) => (
          <li key={trade.roomId}>
            <TradeRow trade={trade} tab={tab} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function TradeRow({ trade, tab }) {
  const food = findFood(trade.product.food);
  const who = tab === "given" ? `${trade.partnerNickname}에게` : `${trade.partnerNickname}에게서`;
  const when =
    trade.status === "trading" ? `${openedDayLabel(trade.minutesAgo)} PICK 수락` : timeLabel(trade.minutesAgo);
  return (
    <Link to={chatRoomPath(trade.roomId)} className="trade-row">
      <span className="trade-row__food">{food.icon && <img src={food.icon} alt="" />}</span>
      <span className="trade-row__text">
        <span className="trade-row__title">
          <span className="trade-row__nowrap">{productTitle(trade.product)}</span>{" "}
          <span className="trade-row__nowrap">· {priceLabel(trade.product.price).replace(/M$/, " M")}</span>
        </span>
        <span className="trade-row__sub">
          {who} · {when}
        </span>
      </span>
      <span className={`trade-badge trade-badge--${trade.status}`}>
        {trade.status === "trading" ? "거래 신청중" : "거래 완료"}
      </span>
    </Link>
  );
}

export default TradesPage;
