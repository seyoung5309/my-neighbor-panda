import { createContext, useContext } from "react";

// 로그인 상태 저장소. Provider는 AuthProvider.jsx에 있어요.
export const AuthContext = createContext(null);

/**
 * const { user, isLoggedIn, signIn, signOut, updateUser } = useAuth();
 * - signIn({ token, user }): 로그인/회원가입 API가 성공하면 불러요
 * - signOut(): 로그아웃 (마이페이지 등에서)
 * - updateUser(changes): 내 정보 일부 바꾸기 (예: { cheekColor: "red" })
 */
export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error("useAuth는 AuthProvider 안에서만 쓸 수 있어요.");
  }
  return value;
}
