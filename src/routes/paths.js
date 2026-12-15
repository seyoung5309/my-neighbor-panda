// 화면 경로를 한 곳에서 관리해요. navigate(PATHS.login) 처럼 써 주세요.
export const PATHS = {
  splash: "/",
  login: "/login",

  signup: {
    account: "/signup/account", // 1/4 이메일·비밀번호
    nickname: "/signup/nickname", // 2/4 닉네임
    location: "/signup/location", // 3/4 우리 동네
    character: "/signup/character", // 4/4 캐릭터 꾸미기
    welcome: "/signup/welcome", // 가입 완료 · 마을 입주
  },

  // 하단 탭 화면들
  home: "/home", // 내 상점(메인)
  storage: "/storage", // 보관함
  village: "/village", // 마을
  chat: "/chat",
  mypage: "/mypage",

  // 메인에서 이동하는 화면들 (아직 자리만 있어요)
  shop: {
    display: "/shop/display", // S-02 진열할 식자재 고르기 (+ S-03 가격 정하기 팝업)
    item: (id = ":itemId") => `/shop/items/${id}`, // S-04 내 진열 상품 상세
    picks: "/shop/picks", // S-05 받은 PICK 확인
    growth: "/shop/growth", // S-07 상점 성장 정보
  },
  storageNew: "/storage/new", // P-02 식자재 등록: 사진
  notifications: "/notifications", // N-01 알림함
  collection: "/collection", // K-01 식자재 도감
};
