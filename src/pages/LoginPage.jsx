import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import MobileLayout from "../layouts/MobileLayout";
import BrandLogo from "../components/auth/BrandLogo";
import SocialLoginButtons from "../components/SocialLoginButtons";
import { Button, TextField } from "../components/common";
import { pandaImage } from "../constants/brandAssets";
import { PATHS } from "../routes/paths";
import "../styles/LoginPage.css";

/**
 * 로그인 (피그마 "로그인").
 * 위쪽은 스플래시와 같은 하늘 배경, 아래는 흰 시트 위에 로그인 폼.
 */
function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault(); // 폼 제출 시 페이지 새로고침 막기

    if (!email.trim() || !password) {
      setError("이메일과 비밀번호를 입력해 주세요.");
      return;
    }

    setError("");
    // TODO(4단계): 백엔드 로그인 API 연결. 지금은 바로 메인으로 이동해요.
    navigate(PATHS.home);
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
                onChange={(e) => setEmail(e.target.value)}
              />
              <TextField
                variant="pill"
                type="password"
                placeholder="비밀번호"
                autoComplete="current-password"
                aria-label="비밀번호"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={error || undefined}
              />
            </div>
            <Button type="submit">로그인</Button>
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
