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
  village: "/village", // V-01 마을
  chat: "/chat", // C-01 채팅 목록
  mypage: "/mypage",

  // 메인에서 이동하는 화면들 (아직 자리만 있어요)
  shop: {
    display: "/shop/display", // S-02 진열할 식자재 고르기 (+ S-03 가격 정하기 팝업)
    // S-04 내 진열 상품 상세 / S-05 받은 PICK / S-06 진열 취소는 내 상점(/home) 위 시트·팝업이라 주소가 없어요
    growth: "/shop/growth", // S-07 상점 성장 정보
  },
  storageNew: "/storage/new", // P-02 식자재 등록: 사진 → P-03 정보 입력 (한 화면 안에서 단계가 바뀌어요)
  storageEdit: "/storage/:id/edit", // P-06 식자재 수정 (주소를 만들 때는 storageEditPath(id))
  // P-01 보관함 위의 P-04 등록 완료 · P-05 상세 · P-07 삭제 확인은 팝업·시트라 주소가 없어요
  villageShops: "/village/shops", // V-06 이웃 상점 전체 보기
  villageShop: "/village/shops/:id", // V-02 이웃 상점 (주소를 만들 때는 villageShopPath(id))
  // V-03 상품 상세 · V-04 PICK 확인 · V-05 PICK 보냄은 이웃 상점 위 시트·팝업이라 주소가 없어요
  chatRoom: "/chat/:id", // C-02 채팅방 (주소를 만들 때는 chatRoomPath(id)). C-03 거래 완료 · C-04 순환 보상은 이 위 팝업이에요
  // 마이페이지 M-02~08 (M-01은 탭 mypage). M-07 로그아웃 확인은 설정 위 팝업이라 주소가 없어요
  mypageCharacter: "/mypage/character", // M-02 캐릭터 수정
  trades: "/mypage/trades", // M-03 거래 내역
  settings: "/mypage/settings", // M-04 설정
  settingsVillage: "/mypage/settings/village", // M-05 마을 변경
  settingsNotifications: "/mypage/settings/notifications", // M-06 알림 설정
  withdraw: "/mypage/settings/withdraw", // M-08 회원 탈퇴
  notifications: "/notifications", // N-01 알림함
  collection: "/collection", // K-01 식자재 도감
  achievements: "/collection/achievements", // K-03 업적
};

/** P-06 식자재 수정 주소 만들기: storageEditPath("f-2") → "/storage/f-2/edit" */
export function storageEditPath(id) {
  return PATHS.storageEdit.replace(":id", encodeURIComponent(id));
}

/** V-02 이웃 상점 주소 만들기: villageShopPath("s-1") → "/village/shops/s-1" */
export function villageShopPath(id) {
  return PATHS.villageShop.replace(":id", encodeURIComponent(id));
}

/** C-02 채팅방 주소 만들기: chatRoomPath("room-p-1") → "/chat/room-p-1" */
export function chatRoomPath(id) {
  return PATHS.chatRoom.replace(":id", encodeURIComponent(id));
}
