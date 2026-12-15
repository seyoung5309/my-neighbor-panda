// 로그인 정보(토큰 + 내 정보)를 브라우저에 보관해요.
// 새로고침하거나 앱을 다시 열어도 로그인이 유지되게 localStorage에 둬요.
// 화면에서는 직접 쓰지 말고 useAuth()를 써 주세요. (apiClient만 토큰을 꺼내 써요)

const KEY = "neighborPanda.session";

/** @returns {{ token: string, user: { id: string, email: string, nickname: string } } | null} */
export function loadSession() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return saved?.token ? saved : null;
  } catch {
    return null; // 저장된 값이 깨져 있으면 로그아웃 상태로 봐요
  }
}

export function saveSession(session) {
  localStorage.setItem(KEY, JSON.stringify(session));
}

export function clearSession() {
  localStorage.removeItem(KEY);
}

export function getToken() {
  return loadSession()?.token ?? null;
}
