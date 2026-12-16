// 알림함 N-01용 가짜 API.
// TODO(API 연결): 백엔드 API가 나오면 이 함수 안만 fetch 호출로 바꿔요.

const wait = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * 알림 종류 (아이콘·누르면 갈 화면은 화면 쪽 NotificationsPage.jsx에서 정해요)
 * - pick: 내 상품에 PICK이 왔어요 → 내 상점
 * - message: 새 채팅 메시지 → 그 채팅방 (roomId)
 * - expiry: 보관함 식자재 소비기한 임박 → 보관함
 * - accepted: 내가 보낸 PICK이 수락됨 → 그 채팅방 (roomId)
 * - rejected: 내가 보낸 PICK이 거절됨 → 그 이웃 상점 (shopId)
 * - completed: 판매자가 거래를 완료해서 내 마일리지가 빠졌어요 (구매자에게) → 그 채팅방 (roomId)
 * - levelup: 상점 단계가 올라갔어요 → 상점 성장 정보
 * - achievement: 업적 달성 → 업적 (K-03)
 *
 * @typedef {{
 *   id: string,
 *   type: "pick" | "message" | "expiry" | "accepted" | "rejected" | "completed" | "levelup" | "achievement",
 *   title: string,          // "PICK 받음"
 *   body: string,           // "토마토할머니가 계란 4개를 PICK했어요"
 *   minutesAgo: number,
 *   read: boolean,
 *   roomId?: string,        // message · accepted · completed
 *   shopId?: string         // rejected
 * }} Notification
 */
const NOTIFICATIONS = [
  {
    id: "n-1",
    type: "pick",
    title: "PICK 받음",
    body: "토마토할머니가 계란 4개를 PICK했어요",
    minutesAgo: 0,
    read: false,
  },
  {
    id: "n-2",
    type: "message",
    title: "새 메시지",
    body: "토마토할머니: 내일 저녁 7시 반에 103동 앞 어때요?",
    minutesAgo: 2,
    read: false,
    roomId: "room-p-1",
  },
  {
    id: "n-3",
    type: "expiry",
    title: "소비기한 임박",
    body: "우유가 D-1이에요. 나눠 볼까요?",
    minutesAgo: 60,
    read: false,
  },
  {
    id: "n-4",
    type: "accepted",
    title: "PICK 수락됨",
    body: "초록이네가 사과 2개 PICK을 수락했어요",
    minutesAgo: 60 * 24,
    read: true,
    roomId: "room-v-1",
  },
  {
    id: "n-5",
    type: "rejected",
    title: "PICK 거절됨",
    body: "동네빵집이 식빵 PICK을 거절했어요",
    minutesAgo: 60 * 26,
    read: true,
    shopId: "s-2",
  },
  {
    id: "n-8",
    type: "completed",
    title: "거래 완료",
    body: "누렁이가 사과 2개 거래를 완료했어요 · -10\u00a0M",
    minutesAgo: 1,
    read: true,
    roomId: "room-v-2",
  },
  {
    id: "n-6",
    type: "levelup",
    title: "레벨업",
    body: "축하해요! 상점이 성장했어요",
    minutesAgo: 60 * 24 * 3,
    read: true,
  },
  {
    id: "n-7",
    type: "achievement",
    title: "업적 달성",
    body: '"첫 나눔 성공"을 달성했어요 · +10\u00a0P',
    minutesAgo: 60 * 24 * 44, // collectionApi의 첫 나눔 성공 달성일과 같아요
    read: true,
  },
];

/**
 * N-01 알림 목록 (최근 순)
 * @returns {Promise<Notification[]>}
 */
export async function getNotifications() {
  await wait();
  return structuredClone([...NOTIFICATIONS].sort((a, b) => a.minutesAgo - b.minutesAgo));
}

/** 알림 하나 읽음 (알림을 눌렀을 때) */
export async function markNotificationRead(id) {
  await wait(100);
  const target = NOTIFICATIONS.find((n) => n.id === id);
  if (target) target.read = true;
  return { id };
}

/** "모두 읽음" */
export async function markAllNotificationsRead() {
  await wait(200);
  NOTIFICATIONS.forEach((n) => (n.read = true));
  return { ok: true };
}

/** 안 읽은 알림 수 (내 상점 종 아이콘에 점을 찍을 때 쓸 수 있어요) */
export async function getUnreadNotificationCount() {
  await wait(100);
  return { count: NOTIFICATIONS.filter((n) => !n.read).length };
}
