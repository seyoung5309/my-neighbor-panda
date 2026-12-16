// 채팅 C-01~04용 가짜 API.
// TODO(API 연결): 백엔드 API가 나오면 이 함수 안만 fetch 호출로 바꿔요.
// 화면은 아래 반환 모양만 알고 있어요. (실시간 수신은 백엔드와 방식을 정해야 해요: 웹소켓 또는 몇 초마다 다시 불러오기)

import { DEFAULT_APRON, DEFAULT_CHEEK, PANDA_COLORS } from "../../constants/pandaColors";
import { changeBalance, getBalance } from "./walletStore";
import { recordTrade } from "./collectionApi";

const wait = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * @typedef {{
 *   nickname: string,
 *   cheekColor: string, apronColor: string, // 상대 판다 색 (pandaColors.js key)
 *   level: number                           // 상대 상점 단계 (이름은 shopLevels.js로 찾아요)
 * }} ChatPartner
 * @typedef {{ food: string, name: string, quantity: number, unit: string, price: number }} ChatProduct // price 0 = 나눔
 * @typedef {{ id: string, from: "me" | "partner", text?: string, imageUrl?: string }} ChatMessage
 */

// 가짜 채팅방들. role: 이 거래에서 나는 판매자(seller)인지 구매자(buyer)인지
// partnerCoins: 상대 마일리지 (실제로는 서버만 알아요. 거래 완료 때 구매자 잔액이 모자라는 경우를 흉내 내요)
// room-p-1은 내 상점 매대의 계란에 토마토할머니가 보낸 PICK(p-1)을 수락해서 열린 방이에요 (shopApi.js와 맞춰 둬요)
const ROOMS = {
  "room-p-1": {
    partner: { nickname: "토마토할머니", cheekColor: "red", apronColor: "orange", level: 4 },
    product: { food: "egg", name: "계란", quantity: 4, unit: "개", price: 20 },
    status: "trading",
    role: "seller",
    partnerCoins: 80,
    openedMinutesAgo: 60,
    minutesAgo: 0,
    unread: 1,
    messages: [
      { id: "m-1", from: "partner", text: "안녕하세요~ 계란 PICK한 토마토할머니예요! 혹시 언제쯤 가지러 가면 될까요?" },
      { id: "m-2", from: "me", text: "아, 반가워요! 오늘 퇴근하고 저녁 7시 반쯤 가지러 오시는 건 괜찮으실까요?" },
      { id: "m-3", from: "partner", text: "네, 그때 좋아요! 장소는 푸르지오 아파트 103동 정문 앞이면 될까요?" },
      { id: "m-4", from: "partner", text: "내일 저녁 7시 반에 103동 앞 어때요?" },
    ],
  },
  "room-v-1": {
    partner: { nickname: "초록이네", cheekColor: "green", apronColor: "blue", level: 3 },
    product: { food: "apple", name: "사과", quantity: 2, unit: "개", price: 0 },
    status: "trading",
    role: "buyer",
    partnerCoins: 80,
    openedMinutesAgo: 30,
    minutesAgo: 12,
    unread: 0,
    messages: [
      { id: "m-1", from: "partner", text: "PICK 고마워요! 사과는 오늘 아침에 산 거예요." },
      { id: "m-2", from: "me", text: "와 감사해요! 사진 하나만 보여 주실 수 있을까요?" },
      { id: "m-3", from: "partner", text: "사진보다 더 싱싱해요" },
    ],
  },
  "room-v-2": {
    partner: { nickname: "누렁이", cheekColor: "yellow", apronColor: "orange", level: 2 },
    product: { food: "apple", name: "사과", quantity: 2, unit: "개", price: 10 },
    status: "done",
    role: "buyer",
    partnerCoins: 80,
    openedMinutesAgo: 60 * 30,
    minutesAgo: 0.5,
    unread: 0,
    messages: [
      { id: "m-1", from: "me", text: "잘 받았어요! 맛있게 먹을게요." },
      { id: "m-2", from: "partner", text: "감사합니다! 좋은 하루 보내세요" },
    ],
  },
  "room-v-3": {
    partner: { nickname: "노랑노랑", cheekColor: "yellow", apronColor: "green", level: 1 },
    product: { food: "apple", name: "사과", quantity: 2, unit: "개", price: 0 },
    status: "done",
    role: "seller",
    partnerCoins: 80,
    openedMinutesAgo: 60 * 50,
    minutesAgo: 0.2,
    unread: 0,
    messages: [{ id: "m-1", from: "partner", text: "감사합니다! 좋은 하루 보내세요" }],
  },
  "room-v-4": {
    partner: { nickname: "동네빵집", cheekColor: "orange", apronColor: "yellow", level: 5 },
    product: { food: "milk", name: "우유", quantity: 1, unit: "개", price: 10 },
    status: "done",
    role: "seller",
    partnerCoins: 80,
    openedMinutesAgo: 60 * 30,
    minutesAgo: 60 * 24,
    unread: 0,
    messages: [{ id: "m-1", from: "partner", text: "우유 잘 받았어요. 고마워요!" }],
  },
  "room-v-5": {
    partner: { nickname: "김장왕", cheekColor: "red", apronColor: "green", level: 3 },
    product: { food: "carrot", name: "당근", quantity: 3, unit: "개", price: 0 },
    status: "done",
    role: "seller",
    partnerCoins: 80,
    openedMinutesAgo: 60 * 24 * 4,
    minutesAgo: 60 * 24 * 3,
    unread: 0,
    messages: [{ id: "m-1", from: "partner", text: "당근으로 김치 담글게요 :)" }],
  },
};

/**
 * C-01 채팅 목록 (최근 대화 순)
 * @returns {Promise<{
 *   coins: number,
 *   rooms: Array<{
 *     id: string, partner: ChatPartner, product: ChatProduct,
 *     status: "trading" | "done",   // 거래 신청중 / 거래 완료 (완료된 방은 흐리게)
 *     role: "seller" | "buyer",
 *     lastMessage: string,          // 사진이면 "사진을 보냈어요"
 *     minutesAgo: number,           // 마지막 메시지가 몇 분 전인지
 *     unread: number                // 안 읽은 메시지 수
 *   }>
 * }>}
 */
export async function getChatRooms() {
  await wait();
  const rooms = Object.entries(ROOMS)
    .map(([id, room]) => ({
      id,
      partner: room.partner,
      product: room.product,
      status: room.status,
      role: room.role,
      lastMessage: lastMessageText(room),
      minutesAgo: room.minutesAgo,
      unread: room.unread,
    }))
    // 거래 중인 방을 위에, 그 안에서는 최근 대화 순
    .sort((a, b) => (a.status === b.status ? a.minutesAgo - b.minutesAgo : a.status === "trading" ? -1 : 1));
  return structuredClone({ coins: getBalance(), rooms });
}

function lastMessageText(room) {
  const last = room.messages.at(-1);
  if (!last) return "PICK이 수락되어 채팅방이 열렸어요";
  return last.text ?? "사진을 보냈어요";
}

/**
 * C-02 채팅방. 열면 안 읽은 메시지가 읽음 처리돼요.
 * @returns {Promise<{
 *   id: string, partner: ChatPartner, product: ChatProduct,
 *   status: "trading" | "done", role: "seller" | "buyer",
 *   openedMinutesAgo: number,       // PICK 수락으로 방이 열린 지 몇 분
 *   messages: ChatMessage[]         // 오래된 것부터
 * }>}
 */
export async function getChatRoom(id) {
  await wait();
  const room = ROOMS[id];
  if (!room) throw new Error("채팅방을 찾을 수 없어요");
  room.unread = 0;
  const { partnerCoins, ...visible } = room; // 상대 잔액은 화면에 주지 않아요
  void partnerCoins;
  return structuredClone({ id, ...visible });
}

/**
 * C-02 메시지 보내기. 글자 또는 사진 하나.
 * 실제 서버에는 사진 파일을 multipart/form-data로 올리고, 저장된 사진 주소(imageUrl)를 돌려받아요.
 * @param {string} roomId
 * @param {{ text?: string, imageFile?: File }} message
 * @returns {Promise<ChatMessage>}
 */
export async function sendMessage(roomId, { text, imageFile }) {
  await wait(250);
  const room = ROOMS[roomId];
  if (!room) throw new Error("채팅방을 찾을 수 없어요");
  const trimmed = text?.trim();
  if (!trimmed && !imageFile) throw new Error("보낼 내용이 없어요");
  const message = {
    id: `m-${Date.now()}`,
    from: "me",
    ...(imageFile ? { imageUrl: URL.createObjectURL(imageFile) } : { text: trimmed }),
  };
  room.messages.push(message);
  room.minutesAgo = 0;
  return { ...message };
}

/**
 * C-03 거래 완료 (판매자만).
 * 서버가 한 번에 처리해요: 상품을 매대에서 빼고 → 구매자 마일리지를 빼서 판매자에게 넣고 → 두 사람에게 성장 포인트
 * → 도감 등록 · 업적 달성 확인.
 * 구매자 잔액이 모자라면 아무것도 바꾸지 않고 400 + message로 거절해요 (PICK 보낼 때는 잔액만 확인해서, 그 사이 다른 데 썼을 수 있어요).
 * @returns {Promise<{
 *   point: number,                  // 이번에 받은 성장 포인트 (+10)
 *   before: number, after: number,  // 내 누적 포인트 전 → 후 (게이지는 shopLevels.js로 계산)
 *   coins: number,                  // 이번에 받은 마일리지 (= 상품 가격). 나눔이면 0
 *   balance: number,                // 받은 뒤 내 마일리지 잔액
 *   levelUp: { level: number } | null,       // 이번 거래로 단계가 올랐으면
 *   collection: { no, name, food, registered, total, partner } | null,  // 처음 순환한 품목이라 도감에 등록됐으면 (K-05)
 *   achievement: { id, title, description, reward: { label, point } } | null  // 업적을 달성했으면 (K-06)
 * }>}
 */
export async function completeTrade(roomId) {
  await wait(400);
  const room = ROOMS[roomId];
  if (!room) throw new Error("채팅방을 찾을 수 없어요");
  if (room.role !== "seller") throw new Error("판매자만 거래를 완료할 수 있어요");
  if (room.status === "done") throw new Error("이미 완료된 거래예요");
  const price = room.product.price;
  if (price > room.partnerCoins) {
    throw new Error(`${room.partner.nickname}님의 마일리지가 부족해서 완료할 수 없어요. 채팅으로 이야기해 보세요.`);
  }
  // 구매자 → 판매자(나)로 마일리지 이동
  room.partnerCoins -= price;
  const balance = price > 0 ? changeBalance(price, `${room.product.name} ${room.product.quantity}${room.product.unit} 거래 완료`) : getBalance();
  room.status = "done";
  // 도감 · 업적 계산 (실제 서버에서는 이 API 응답에 같이 담겨 와요)
  const { collection, achievement } = recordTrade({ food: room.product.food, price, partner: room.partner.nickname });
  console.log("[mock] 거래 완료", { roomId, price, balance, collection, achievement });
  return { point: 10, before: 36, after: 46, coins: price, balance, levelUp: null, collection, achievement };
}

/**
 * 내 상점에서 PICK을 수락하면 채팅방이 생겨요 (shopApi.acceptPick이 불러요).
 * 실제 서버에서는 PICK 수락 API가 방을 만들어서 이 함수는 없어져요.
 * @param {{ pickId: string, nickname: string, level: number, color?: string, product: ChatProduct }} pick
 * @returns {string} 채팅방 id
 */
export function openRoomFromPick({ pickId, nickname, level, color, product }) {
  const id = `room-${pickId}`;
  if (!ROOMS[id]) {
    // 가짜 PICK 데이터는 색을 #값으로 들고 있어서, 판다 색표의 key로 바꿔요
    const cheek = PANDA_COLORS.find((c) => c.hex.toLowerCase() === color?.toLowerCase())?.key ?? DEFAULT_CHEEK;
    ROOMS[id] = {
      partner: { nickname, cheekColor: cheek, apronColor: DEFAULT_APRON, level },
      product,
      status: "trading",
      role: "seller",
      partnerCoins: 80,
      openedMinutesAgo: 0,
      minutesAgo: 0,
      unread: 0,
      messages: [],
    };
  }
  return id;
}

/**
 * 가짜 API끼리 쓰는 거래 목록 (마이페이지 거래 내역 · 탈퇴 안내가 읽어요).
 * 실제 서버에서는 GET /trades 가 이 역할을 해서 이 함수는 없어져요.
 * @returns {Array<{ roomId: string, partner: ChatPartner, product: ChatProduct, status: "trading" | "done", role: "seller" | "buyer", openedMinutesAgo: number, minutesAgo: number }>}
 */
export function listTrades() {
  return Object.entries(ROOMS).map(([roomId, room]) => ({
    roomId,
    partner: structuredClone(room.partner),
    product: structuredClone(room.product),
    status: room.status,
    role: room.role,
    openedMinutesAgo: room.openedMinutesAgo,
    minutesAgo: room.minutesAgo,
  }));
}
