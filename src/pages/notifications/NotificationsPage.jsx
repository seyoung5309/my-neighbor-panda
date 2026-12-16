import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button, TopBar } from "../../components/common";
import MobileLayout from "../../layouts/MobileLayout";
import { getNotifications, markAllNotificationsRead, markNotificationRead } from "../../services/mock/notificationApi";
import { PATHS, chatRoomPath, villageShopPath } from "../../routes/paths";
import { timeLabel } from "../../utils/timeAgo";
import pinIcon from "../../assets/icons/pin.svg";
import chatIcon from "../../assets/icons/chat.svg";
import fridgeIcon from "../../assets/icons/fridge.svg";
import villageIcon from "../../assets/icons/village.svg";
import sproutIcon from "../../assets/icons/sprout.svg";
import trophyIcon from "../../assets/icons/trophy.svg";
import coinIcon from "../../assets/icons/coin.svg";
import "../../styles/Notifications.css";

// 알림 종류 → 아이콘, 누르면 갈 화면 (피그마 N-01)
const TYPES = {
  pick: { icon: pinIcon, to: () => PATHS.home },
  message: { icon: chatIcon, to: (n) => (n.roomId ? chatRoomPath(n.roomId) : PATHS.chat) },
  expiry: { icon: fridgeIcon, to: () => PATHS.storage },
  accepted: { icon: chatIcon, to: (n) => (n.roomId ? chatRoomPath(n.roomId) : PATHS.chat) },
  rejected: { icon: villageIcon, to: (n) => (n.shopId ? villageShopPath(n.shopId) : PATHS.village) },
  completed: { icon: coinIcon, to: (n) => (n.roomId ? chatRoomPath(n.roomId) : PATHS.chat) },
  levelup: { icon: sproutIcon, to: () => PATHS.shop.growth },
  achievement: { icon: trophyIcon, to: () => PATHS.achievements },
};

/**
 * N-01 알림함. 안 읽은 알림은 연두 테두리, 누르면 읽음 처리하고 관련 화면으로 가요.
 */
function NotificationsPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState(null);
  const [status, setStatus] = useState("loading"); // loading → done / error
  const [retryCount, setRetryCount] = useState(0);
  const [markingAll, setMarkingAll] = useState(false);

  useEffect(() => {
    let cancelled = false;
    // TODO(API 연결): getNotifications를 실제 백엔드 호출로 바꿔요
    getNotifications()
      .then((data) => {
        if (cancelled) return;
        setItems(data);
        setStatus("done");
      })
      .catch(() => !cancelled && setStatus("error"));
    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  const unreadCount = items?.filter((n) => !n.read).length ?? 0;

  const handleReadAll = async () => {
    setMarkingAll(true);
    try {
      // TODO(API 연결): markAllNotificationsRead를 실제 백엔드 호출로 바꿔요
      await markAllNotificationsRead();
      setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch {
      // 실패해도 목록은 그대로 두고, 다음에 다시 누를 수 있어요
    } finally {
      setMarkingAll(false);
    }
  };

  const handleOpen = (notification) => {
    // 읽음 처리는 기다리지 않고 바로 이동해요 (실패해도 다음에 다시 읽음 처리돼요)
    // TODO(API 연결): markNotificationRead를 실제 백엔드 호출로 바꿔요
    if (!notification.read) markNotificationRead(notification.id).catch(() => {});
    const type = TYPES[notification.type];
    navigate(type ? type.to(notification) : PATHS.home);
  };

  return (
    <MobileLayout>
      <div className="notifications">
        <div className="notifications__top">
          <TopBar title="알림" />
          <button
            type="button"
            className="notifications__read-all"
            onClick={handleReadAll}
            disabled={unreadCount === 0 || markingAll}
          >
            모두 읽음
          </button>
        </div>

        <div className="notifications__content">
          {status === "loading" && (
            <p className="notifications__status" role="status">
              알림을 불러오는 중이에요…
            </p>
          )}
          {status === "error" && (
            <div className="notifications__status" role="alert">
              <p>알림을 불러오지 못했어요.</p>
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
          {status === "done" && (
            <>
              <h2 className="notifications__count">
                {unreadCount > 0 ? `새 알림 ${unreadCount}개` : "새 알림이 없어요"}
              </h2>
              {items.length === 0 ? (
                <p className="notifications__status">아직 받은 알림이 없어요.</p>
              ) : (
                <ul className="notifications__list">
                  {items.map((n) => (
                    <li key={n.id}>
                      <NotificationItem notification={n} onOpen={handleOpen} />
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      </div>
    </MobileLayout>
  );
}

function NotificationItem({ notification, onOpen }) {
  const type = TYPES[notification.type];
  const unread = !notification.read;
  return (
    <button
      type="button"
      className={`notification${unread ? " notification--unread" : ""}`}
      onClick={() => onOpen(notification)}
    >
      <span className="notification__icon">{type && <img src={type.icon} alt="" />}</span>
      <span className="notification__text">
        <span className="notification__title">
          {notification.title}
          {unread && <span className="visually-hidden"> (안 읽음)</span>}
        </span>
        <span className="notification__body">{notification.body}</span>
      </span>
      <span className="notification__time">{timeLabel(notification.minutesAgo)}</span>
    </button>
  );
}

export default NotificationsPage;
