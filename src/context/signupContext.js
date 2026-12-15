import { createContext, useContext } from "react";

// 회원가입 1~4단계가 같이 쓰는 입력값 저장소.
// Provider는 SignupProvider.jsx에, 꺼내 쓰는 훅은 여기에 둬요.
export const SignupContext = createContext(null);

export function useSignup() {
  const value = useContext(SignupContext);
  if (!value) {
    throw new Error("useSignup은 SignupProvider 안에서만 쓸 수 있어요.");
  }
  return value;
}
