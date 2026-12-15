// 회원가입용 가짜 API.
// 백엔드(MySQL + Node) API가 나오면 이 파일의 함수 내용만 fetch 호출로 바꾸면 돼요.
// 화면 코드는 함수 이름과 반환 모양만 알면 되도록 맞춰 뒀어요.

const wait = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));

// 이미 쓰이고 있다고 가정하는 닉네임
const TAKEN_NICKNAMES = ["판다", "이웃", "관리자", "admin"];

/** 닉네임 중복 확인 → { available: boolean } */
export async function checkNickname(nickname) {
  await wait();
  return { available: !TAKEN_NICKNAMES.includes(nickname.trim()) };
}

const ADDRESSES = [
  { id: "a1", sido: "서울특별시", sigungu: "관악구", dong: "신림동", road: "호암로 462길" },
  { id: "a2", sido: "서울특별시", sigungu: "관악구", dong: "신림동", road: "신림로 330" },
  { id: "a3", sido: "서울특별시", sigungu: "관악구", dong: "봉천동", road: "관악로 145" },
  { id: "a4", sido: "서울특별시", sigungu: "마포구", dong: "망원동", road: "포은로 94" },
  { id: "a5", sido: "서울특별시", sigungu: "마포구", dong: "합정동", road: "양화로 45" },
  { id: "a6", sido: "서울특별시", sigungu: "강남구", dong: "역삼동", road: "테헤란로 152" },
];

/** 주소 검색 (도로명, 동 이름 등) → 주소 배열 */
export async function searchAddress(keyword) {
  await wait(250);
  const q = keyword.trim().replace(/\s+/g, "");
  if (!q) return [];
  return ADDRESSES.filter((a) =>
    `${a.sido}${a.sigungu}${a.dong}${a.road}`.replace(/\s+/g, "").includes(q)
  );
}

const VILLAGES = {
  신림동: { id: "v1", name: "신림동 마을", neighborCount: 23, storeCount: 18 },
  봉천동: { id: "v2", name: "봉천동 마을", neighborCount: 15, storeCount: 9 },
  망원동: { id: "v3", name: "망원동 마을", neighborCount: 31, storeCount: 22 },
};

/** 주소로 들어갈 마을 찾기. 없으면 새 마을이 만들어진다고 가정 */
export async function findVillage(address) {
  await wait(200);
  return (
    VILLAGES[address.dong] ?? {
      id: `new-${address.dong}`,
      name: `${address.dong} 마을`,
      neighborCount: 0,
      storeCount: 0,
    }
  );
}

/** 회원가입 완료 → 바로 로그인된 상태가 되도록 { token, user } */
export async function signUp(form) {
  await wait(500);
  console.log("[mock] 회원가입 요청", { ...form, password: "********" });
  return {
    token: "mock-token",
    user: {
      id: "mock-user-1",
      email: form.email,
      nickname: form.nickname,
      cheekColor: form.cheekColor, // 회원가입 때 고른 판다 색. 탭바·내 상점 판다가 이 색을 써요
      apronColor: form.apronColor,
    },
  };
}
