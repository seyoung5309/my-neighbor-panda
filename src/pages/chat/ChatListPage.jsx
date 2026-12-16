import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "../../components/common";
import PandaAvatar from "../../components/signup/PandaAvatar";
import { getChatRooms } from "../../services/mock/chatApi";
import { chatRoomPath } from "../../routes/paths";
import { timeLabel } from "../../utils/timeAgo";
import coinIcon from "../../assets/icons/coin.svg";
import { TRADE_STATUS_LABEL, avatarColor, productTitle } from "./chatText";
import "../../styles/Chat.css";

/**
 * C-01 채팅 목록 (탭). PICK이 수락된 거래마다 방이 하나씩 있어요.
 * 거래 중인 방이 위, 완료된 방은 아래에 흐리게 보여요.
 */
function ChatListPage() {
  const [data, setData] = useState(null);
  const [status, setStatus] = useState("loading"); // loading → done / error
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    // TODO(API 연결): getChatRooms를 실제 백엔드 호출로 바꿔요
    getChatRooms()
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

  const retry = () => {
    setStatus("loading");
    setRetryCount((n) => n + 1);
  };

  return (
    <main className="chat-list">
      <header className="chat-list__header">
        <div className="chat-list__head-text">
          <h1 className="chat-list__title">채팅</h1>
          <p className="chat-list__sub">PICK이 수락되면 채팅방이 열려요</p>
        </div>
        {data && (
          <p className="chat-list__coins">
            <img src={coinIcon} alt="마일리지" />
            {data.coins}M
          </p>
        )}
      </header>

      {status === "loading" && (
        <p className="chat-status" role="status">
          채팅방을 불러오는 중이에요…
        </p>
      )}
      {status === "error" && (
        <div className="chat-status chat-status--error" role="alert">
          <p>채팅 목록을 불러오지 못했어요.</p>
          <Button onClick={retry}>다시 시도</Button>
        </div>
      )}
      {status === "done" && data.rooms.length === 0 && (
        <p className="chat-status">
          <span className="chat-line">아직 열린 채팅방이 없어요.</span>
          <span className="chat-line">이웃 상점에서 PICK을 보내 보세요!</span>
        </p>
      )}

      {status === "done" && data.rooms.length > 0 && (
        <ul className="chat-rooms">
          {data.rooms.map((room) => (
            <li key={room.id}>
              <ChatRoomRow room={room} />
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

function ChatRoomRow({ room }) {
  const done = room.status === "done";
  return (
    <Link to={chatRoomPath(room.id)} className={`chat-room-row${done ? " chat-room-row--done" : ""}`}>
      <PandaAvatar size={72} color={avatarColor(room.partner)} className="chat-room-row__avatar" />
      <div className="chat-room-row__body">
        <div className="chat-room-row__top">
          <strong className="chat-room-row__name">{room.partner.nickname}</strong>
          <span className="chat-room-row__time">{timeLabel(room.minutesAgo)}</span>
        </div>
        <div className="chat-room-row__middle">
          <p className="chat-room-row__message">{room.lastMessage}</p>
          {room.unread > 0 && (
            <span className="chat-room-row__unread" aria-label={`안 읽은 메시지 ${room.unread}개`}>
              {room.unread > 99 ? "99+" : room.unread}
            </span>
          )}
        </div>
        <p className="chat-room-row__meta">
          <span className="chat-room-row__product">{productTitle(room.product)}</span>
          <span aria-hidden="true">·</span>
          <span className={`chat-room-row__status chat-room-row__status--${room.status}`}>
            {TRADE_STATUS_LABEL[room.status]}
          </span>
        </p>
      </div>
    </Link>
  );
}

export default ChatListPage;
