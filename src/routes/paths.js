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
  home: "/home",
  storage: "/storage", // 보관함
  village: "/village", // 마을 시장
  chat: "/chat",
  mypage: "/mypage",
};
