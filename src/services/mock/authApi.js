// 로그인용 가짜 API.
// TODO(4단계): 백엔드(MySQL + Node) 로그인 API가 나오면 이 함수 안만 fetch 호출로 바꿔요.
// 화면(LoginPage)은 "성공하면 { user } 반환, 실패하면 Error를 던진다"는 약속만 알고 있어요.

const wait = (ms = 500) => new Promise((resolve) => setTimeout(resolve, ms));

// 실패 화면을 확인해 보고 싶을 때 쓰는 테스트용 비밀번호
const WRONG_PASSWORD_FOR_TEST = "wrong1234";

/**
 * 이메일 로그인 → { user: { id, email, nickname } }
 * @throws {Error} 이메일이나 비밀번호가 틀리면
 */
export async function login({ email, password }) {
  await wait();
  if (password === WRONG_PASSWORD_FOR_TEST) {
    throw new Error("이메일 또는 비밀번호가 맞지 않아요.");
  }
  return { user: { id: "mock-user-1", email, nickname: "이웃" } };
}
