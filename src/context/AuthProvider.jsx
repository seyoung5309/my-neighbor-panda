import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthContext } from "./authContext";
import { clearSession, loadSession, saveSession } from "../services/authStorage";
import { AUTH_EXPIRED_EVENT } from "../services/apiClient";

/**
 * 앱 전체를 감싸서 "지금 누가 로그인했는지"를 알려줘요.
 * 처음 열 때 저장된 로그인 정보를 읽어 오고, API가 401을 받으면 로그아웃해요.
 */
function AuthProvider({ children }) {
  const [session, setSession] = useState(loadSession);

  const signIn = useCallback(({ token, user }) => {
    const next = { token, user };
    saveSession(next);
    setSession(next);
  }, []);

  // 내 정보 일부만 바꿀 때 (M-02 캐릭터 수정 → 탭바·내 상점 판다 색이 바로 바뀌어요)
  const updateUser = useCallback((changes) => {
    setSession((prev) => {
      if (!prev) return prev;
      const next = { ...prev, user: { ...prev.user, ...changes } };
      saveSession(next);
      return next;
    });
  }, []);

  const signOut = useCallback(() => {
    // TODO(API 연결): 백엔드에 로그아웃 API가 있으면 여기서 같이 불러요
    clearSession();
    setSession(null);
  }, []);

  // 토큰이 만료돼서 apiClient가 401을 받으면 로그아웃 상태로 바꿔요
  // (그러면 RequireAuth가 로그인 화면으로 보내요)
  useEffect(() => {
    const handleExpired = () => setSession(null);
    window.addEventListener(AUTH_EXPIRED_EVENT, handleExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, handleExpired);
  }, []);

  const value = useMemo(
    () => ({ user: session?.user ?? null, isLoggedIn: !!session, signIn, signOut, updateUser }),
    [session, signIn, signOut, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
