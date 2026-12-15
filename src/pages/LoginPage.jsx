import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import MobileLayout from "../layouts/MobileLayout";
import BrandLogo from "../components/auth/BrandLogo";
import SocialLoginButtons from "../components/SocialLoginButtons";
import { Button, TextField } from "../components/common";
import { pandaImage } from "../constants/brandAssets";
import { login } from "../services/mock/authApi";
import { useAuth } from "../context/authContext";
import { PATHS } from "../routes/paths";
import "../styles/LoginPage.css";

const EMAIL_RULE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * 로그인 (피그마 "로그인").
 * 위쪽은 스플래시와 같은 하늘 배경, 아래는 흰 시트 위에 로그인 폼.
 */
function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault(); // 폼 제출 시 페이지 새로고침 막기
    if (submitting) return; // 버튼 연타로 요청이 여러 번 가지 않게

    if (!email.trim() || !password) {
      setError("이메일과 비밀번호를 입력해 주세요.");
      return;
    }
    if (!EMAIL_RULE.test(email.trim())) {
      setError("이메일 형식이 올바르지 않아요.");
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      // TODO(4단계): authApi.login을 실제 백엔드 호출로 바꿔요
      const session = await login({ email: email.trim(), password });
      signIn(session); // 토큰과 내 정보를 저장해요
      // 로그인이 필요해서 넘어온 거면 원래 가려던 화면으로, 아니면 내 상점으로
      // replace: 뒤로가기로 로그인 화면에 돌아오지 않게
      navigate(location.state?.from ?? PATHS.home, { replace: true });
    } catch (err) {
      setError(err.message || "로그인하지 못했어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSocialLogin = (provider) => {
    // TODO(4단계): SNS 로그인 연결
    console.log(`${provider} 로그인은 아직 연결 전이에요.`);
  };

  return (
    <MobileLayout>
      <div className="login">
        <div className="login__hero">
          <div className="login__logo">
            <BrandLogo size="small" />
          </div>
          {pandaImage && (
            <img src={pandaImage} alt="" className="login__panda" aria-hidden="true" />
          )}
        </div>

        <section className="login__sheet">
          <div className="login__greeting">
            <h2 className="text-display">
              반가워요, <span className="login__highlight">이웃</span>님
            </h2>
            <p className="login__subtitle text-caption">
              로그인하고 우리 동네 상점을 열어보세요
            </p>
          </div>

          <form className="login__form" onSubmit={handleSubmit} noValidate>
            <div className="login__fields">
              <TextField
                variant="pill"
                type="email"
                placeholder="이메일"
                autoComplete="email"
                aria-label="이메일"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError(""); // 다시 입력하기 시작하면 에러 문구를 지워요
                }}
              />
              <TextField
                variant="pill"
                type="password"
                placeholder="비밀번호"
                autoComplete="current-password"
                aria-label="비밀번호"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
                error={error || undefined}
              />
            </div>
            <Button type="submit" disabled={submitting}>
              {submitting ? "로그인하는 중…" : "로그인"}
            </Button>
          </form>

          <SocialLoginButtons onSelect={handleSocialLogin} />

          <nav className="login__links text-body">
            <Link to={PATHS.signup.account}>회원가입</Link>
            {/* 비밀번호 찾기 화면은 피그마에 없어서 아직 연결 안 함 */}
            <button type="button">비밀번호를 잊으셨나요?</button>
          </nav>
        </section>
      </div>
    </MobileLayout>
  );
}

export default LoginPage;
