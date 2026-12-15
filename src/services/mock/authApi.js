// 로그인용 가짜 API.
// TODO(4단계): 백엔드(MySQL + Node) 로그인 API가 나오면 이 함수 안만 fetch 호출로 바꿔요.
// 화면(LoginPage)은 "성공하면 { token, user } 반환, 실패하면 Error를 던진다"는 약속만 알고 있어요.
// 실제로 바꿀 때 예) return api.post("/auth/login", { email, password }, { auth: false });

const wait = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms));

// 실패 화면을 확인해 보고 싶을 때 쓰는 테스트용 비밀번호
const WRONG_PASSWORD_FOR_TEST = "wrong1234";

/**
 * 이메일 로그인 → { token, user: { id, email, nickname, cheekColor, apronColor } }
 * @throws {Error} 이메일이나 비밀번호가 틀리면
 */
export async function login({ email, password }) {
  await wait();
  if (password === WRONG_PASSWORD_FOR_TEST) {
    throw new Error("이메일 또는 비밀번호가 맞지 않아요.");
  }
  // 가짜 로그인은 저장된 색이 없어서 기본색을 줘요. 실제 서버는 회원가입 때 고른 색을 돌려줘야 해요.
  return {
    token: "mock-token",
    user: { id: "mock-user-1", email, nickname: "이웃", cheekColor: "yellow", apronColor: "green" },
  };
}
