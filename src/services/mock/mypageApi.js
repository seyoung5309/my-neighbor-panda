// 마이페이지 M-01~08용 가짜 API.
// TODO(API 연결): 백엔드 API가 나오면 이 함수 안만 fetch 호출로 바꿔요. 화면은 아래 반환 모양만 알고 있어요.

import { loadSession, saveSession } from "../authStorage";
import { DEFAULT_APRON, DEFAULT_CHEEK } from "../../constants/pandaColors";
import { getBalance } from "./walletStore";
import { countStorageItems } from "./storageApi";
import { getMyPoint } from "./shopApi";
import { listTrades } from "./chatApi";
import { getCollectionSummary } from "./collectionApi";
import { searchAddress } from "../addressApi";

const wait = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms));

// 서버가 기억하는 값 흉내 (새로고침하면 처음으로 돌아가요)
let myVillage = { id: "v-mangwon", name: "망원동 마을", dong: "망원동", address: "서울특별시 마포구 망원동", neighborCount: 23 };
let notificationSettings = {
  pick: true, // PICK 받음
  pickResult: true, // 내가 보낸 PICK이 수락·거절됨
  message: true, // 새 메시지
  expiry: true, // 소비기한 임박
  levelUp: true, // 레벨업
  achievement: false, // 업적 달성
  expiryDays: 3, // 임박 기준: 소비기한 n일 전 (1 · 3 · 5 · 7)
};
/** 가짜 API끼리: 지금 내 마을 이름 (마을 탭이 읽어서, M-05에서 옮기면 마을 탭 이름도 바뀌어요) */
export function getMyVillageName() {
  return myVillage.name;
}


/**
 * M-01 마이페이지
 * @returns {Promise<{
 *   nickname: string, cheekColor: string, apronColor: string,
 *   villageName: string, point: number,          // 단계·이름은 shopLevels.js로 계산 ("Lv.1 땅바닥")
 *   cycleCount: number,                          // 식량 순환 (거래·나눔 완료 수)
 *   shareCount: number,                          // 나눔 횟수
 *   collection: { registered: number, total: number },   // 도감 9/48 (컬렉션 K-01과 같은 숫자)
 *   achievements: { done: number, total: number },       // 업적 2/5 (컬렉션 K-03과 같은 숫자)
 *   tradingCount: number,                        // 진행 중 거래 수 ("진행 중 2")
 *   storageCount: number                         // 보관함 식자재 수 ("13개")
 * }>}
 */
export async function getMyPage() {
  await wait();
  const user = loadSession()?.user ?? {};
  return {
    nickname: user.nickname ?? "이웃",
    cheekColor: user.cheekColor ?? DEFAULT_CHEEK,
    apronColor: user.apronColor ?? DEFAULT_APRON,
    villageName: myVillage.name,
    point: getMyPoint(),
    ...getCollectionSummary(),
    tradingCount: listTrades().filter((t) => t.status === "trading").length,
    storageCount: countStorageItems(),
  };
}

/**
 * M-02 캐릭터 저장. 응답의 user로 로그인 정보를 바꿔서 탭바·내 상점 판다도 같이 바뀌어요.
 * @param {{ cheekColor: string, apronColor: string }} colors pandaColors.js key
 * @returns {Promise<{ user: object }>}
 */
export async function updateCharacter({ cheekColor, apronColor }) {
  await wait(400);
  const session = loadSession();
  const user = { ...(session?.user ?? {}), cheekColor, apronColor };
  // 가짜 API만: 서버 DB 대신 저장된 로그인 정보를 바꿔요 (실제로는 화면이 응답 user로 바꿔요)
  if (session) saveSession({ ...session, user });
  return { user };
}

/**
 * M-03 거래 내역. 나눈 것(내가 판매자) / 받은 것(내가 구매자), 각각 진행 중이 위.
 * @param {"given" | "received"} tab
 * @returns {Promise<Array<{
 *   roomId: string,                 // 누르면 그 채팅방으로
 *   partnerNickname: string,
 *   product: { food: string, name: string, quantity: number, unit: string, price: number },
 *   status: "trading" | "done",
 *   minutesAgo: number              // 진행 중이면 PICK 수락한 때, 완료면 완료한 때
 * }>>}
 */
export async function getTrades(tab = "given") {
  await wait();
  const role = tab === "received" ? "buyer" : "seller";
  return listTrades()
    .filter((t) => t.role === role)
    .map((t) => ({
      roomId: t.roomId,
      partnerNickname: t.partner.nickname,
      product: t.product,
      status: t.status,
      minutesAgo: t.status === "trading" ? t.openedMinutesAgo : t.minutesAgo,
    }))
    .sort((a, b) => (a.status === b.status ? a.minutesAgo - b.minutesAgo : a.status === "trading" ? -1 : 1));
}

/**
 * M-04 설정 화면 요약
 * @returns {Promise<{ villageDong: string, expiryDays: number }>}
 */
export async function getSettings() {
  await wait(200);
  return { villageDong: myVillage.dong, expiryDays: notificationSettings.expiryDays };
}

/**
 * M-06 알림 설정
 * @returns {Promise<{ pick: boolean, pickResult: boolean, message: boolean, expiry: boolean, levelUp: boolean, achievement: boolean, expiryDays: 1 | 3 | 5 | 7 }>}
 */
export async function getNotificationSettings() {
  await wait(200);
  return { ...notificationSettings };
}

/** M-06 알림 설정 저장 (위와 같은 모양) */
export async function saveNotificationSettings(settings) {
  await wait(300);
  notificationSettings = { ...notificationSettings, ...settings };
  return { ...notificationSettings };
}

// 마을 찾기용 가짜 동네 목록 (실제로는 서버가 행정동 목록에서 찾아요)
const VILLAGES = [
  { id: "v-seogyo", name: "서교동 마을", dong: "서교동", address: "서울특별시 마포구 서교동", neighborCount: 41 },
  { id: "v-hapjeong", name: "합정동 마을", dong: "합정동", address: "서울특별시 마포구 합정동", neighborCount: 18 },
  { id: "v-seongsan", name: "성산동 마을", dong: "성산동", address: "서울특별시 마포구 성산동", neighborCount: 0 },
  { id: "v-mangwon", name: "망원동 마을", dong: "망원동", address: "서울특별시 마포구 망원동", neighborCount: 23 },
  { id: "v-yeonnam", name: "연남동 마을", dong: "연남동", address: "서울특별시 마포구 연남동", neighborCount: 35 },
  { id: "v-sangsu", name: "상수동 마을", dong: "상수동", address: "서울특별시 마포구 상수동", neighborCount: 9 },
  { id: "v-yeouido", name: "여의도동 마을", dong: "여의도동", address: "서울특별시 영등포구 여의도동", neighborCount: 52 },
];

/**
 * M-05 지금 마을 + 옮기기 전 확인할 것
 * @returns {Promise<{
 *   current: { id, name, dong, address, neighborCount },
 *   tradingCount: number, tradingItem: string | null,  // 진행 중 거래 ("계란 4개")
 *   displayedCount: number,                            // 매대에 진열 중인 상품 (옮기면 보관함으로)
 *   sentPickCount: number                              // 내가 보낸 응답 대기 PICK (옮기면 취소)
 * }>}
 */
export async function getVillageMoveInfo() {
  await wait();
  const trading = listTrades().filter((t) => t.status === "trading");
  const first = trading[0]?.product;
  return {
    current: { ...myVillage },
    tradingCount: trading.length,
    tradingItem: first ? `${first.name} ${first.quantity}${first.unit}` : null,
    displayedCount: 3,
    sentPickCount: 1,
  };
}

/** 검색용으로 글자 맞추기: 띄어쓰기를 없애고, "서울특별시"도 "서울"로 찾을 수 있게 줄임말을 붙여요 */
function searchText(address) {
  const short = address.replace(/(특별자치시|특별자치도|특별시|광역시)/g, "");
  return `${address}${short}`.replace(/\s+/g, "");
}

// 검색에서 찾은 마을 (옮기기 할 때 id로 다시 찾아요)
const foundVillages = new Map(VILLAGES.map((v) => [v.id, v]));

/** 주소 검색 결과 한 줄 → 마을 (같은 시·구·동이면 같은 마을) */
function addressToVillage(address) {
  const full = `${address.sido} ${address.sigungu} ${address.dong}`;
  const known = VILLAGES.find((v) => v.address === full);
  if (known) return known;
  return { id: `v-${address.sigungu}-${address.dong}`, name: `${address.dong} 마을`, dong: address.dong, address: full, neighborCount: 0 };
}

/**
 * M-05 동네 이름으로 마을 찾기 ("마포구", "서교", "서울 마포구 서교동")
 * 1) 가짜 마을 목록에서 띄어쓰기 상관없이 찾고
 * 2) 주소 검색(회원가입과 같은 행안부 API, 키가 없으면 가짜 주소)에서 나온 동도 마을로 보여줘요. 없던 동이면 "새 마을".
 * TODO(API 연결): 실제로는 서버가 행정동 목록에서 찾아 줘요 (GET /villages?q=)
 * @returns {Promise<Array<{ id, name, dong, address, neighborCount: number }>>} neighborCount 0이면 "새 마을"
 */
export async function searchVillages(query) {
  await wait(250);
  const q = query.trim().replace(/\s+/g, "");
  if (!q) return [];

  const local = VILLAGES.filter((v) => searchText(v.address).includes(q));
  let fromAddress = [];
  try {
    fromAddress = (await searchAddress(query)).map(addressToVillage);
  } catch (error) {
    // 주소 검색이 실패해도 가짜 마을 목록에서 찾은 게 있으면 그걸 보여줘요
    if (local.length === 0) throw error;
  }

  const byAddress = new Map();
  [...local, ...fromAddress].forEach((v) => {
    if (v.id !== myVillage.id && v.address !== myVillage.address && !byAddress.has(v.address)) byAddress.set(v.address, v);
  });
  const list = [...byAddress.values()];
  list.forEach((v) => foundVillages.set(v.id, v));
  return structuredClone(list);
}

/**
 * M-05 마을 옮기기. 진행 중인 거래가 있으면 서버가 400으로 막아요.
 * 옮기면 진열 상품은 보관함으로, 보낸 PICK은 취소돼요.
 */
export async function changeVillage(villageId) {
  await wait(400);
  if (listTrades().some((t) => t.status === "trading")) {
    throw new Error("진행 중인 거래가 끝나야 마을을 옮길 수 있어요.");
  }
  const next = foundVillages.get(villageId);
  if (!next) throw new Error("마을을 찾을 수 없어요.");
  myVillage = { ...next };
  return { village: { ...myVillage } };
}

/**
 * M-08 탈퇴하면 지워지는 정보
 * @returns {Promise<{
 *   point: number, storageCount: number, coins: number,
 *   collectionCount: number, achievementCount: number,
 *   trading: { count: number, item: string | null, roomId: string | null }
 * }>}
 */
export async function getWithdrawInfo() {
  await wait();
  const trading = listTrades().filter((t) => t.status === "trading");
  const first = trading[0];
  const summary = getCollectionSummary();
  return {
    point: getMyPoint(),
    storageCount: countStorageItems(),
    coins: getBalance(),
    collectionCount: summary.collection.registered,
    achievementCount: summary.achievements.done,
    trading: {
      count: trading.length,
      item: first ? `${first.product.name} ${first.product.quantity}${first.product.unit}` : null,
      roomId: first?.roomId ?? null,
    },
  };
}

/** M-08 회원 탈퇴. 진행 중인 거래가 있으면 서버가 400으로 막아요. */
export async function withdraw() {
  await wait(500);
  if (listTrades().some((t) => t.status === "trading")) {
    throw new Error("진행 중인 거래가 있어서 탈퇴할 수 없어요.");
  }
  return { ok: true };
}
