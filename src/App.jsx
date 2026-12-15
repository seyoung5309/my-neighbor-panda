import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { PATHS } from "./routes/paths";
import SplashPage from "./pages/SplashPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import SignupProvider from "./context/SignupProvider.jsx";
import SignupAccountPage from "./pages/signup/SignupAccountPage.jsx";
import SignupNicknamePage from "./pages/signup/SignupNicknamePage.jsx";
import SignupLocationPage from "./pages/signup/SignupLocationPage.jsx";
import SignupCharacterPage from "./pages/signup/SignupCharacterPage.jsx";
import SignupWelcomePage from "./pages/signup/SignupWelcomePage.jsx";
import PlaceholderPage from "./pages/placeholder/PlaceholderPage.jsx";
import ComponentsPreview from "./pages/placeholder/ComponentsPreview.jsx";

// 각 화면을 만들면 PlaceholderPage를 실제 페이지 컴포넌트로 바꿔 주세요.
function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* 인증 */}
        <Route path={PATHS.splash} element={<SplashPage />} />
        <Route path={PATHS.login} element={<LoginPage />} />

        {/* 회원가입 1~4단계: SignupProvider가 감싸서 단계 사이 입력값을 유지해요 */}
        <Route element={<SignupProvider />}>
          <Route path="/signup" element={<Navigate to={PATHS.signup.account} replace />} />
          <Route path={PATHS.signup.account} element={<SignupAccountPage />} />
          <Route path={PATHS.signup.nickname} element={<SignupNicknamePage />} />
          <Route path={PATHS.signup.location} element={<SignupLocationPage />} />
          <Route path={PATHS.signup.character} element={<SignupCharacterPage />} />
          <Route path={PATHS.signup.welcome} element={<SignupWelcomePage />} />
        </Route>

        {/* 하단 탭 화면 (다른 파트) */}
        <Route path={PATHS.home} element={<PlaceholderPage title="메인" />} />
        <Route path={PATHS.storage} element={<PlaceholderPage title="보관함" />} />
        <Route path={PATHS.village} element={<PlaceholderPage title="마을 시장" />} />
        <Route path={PATHS.chat} element={<PlaceholderPage title="채팅" />} />
        <Route path={PATHS.mypage} element={<PlaceholderPage title="마이페이지" />} />

        {/* 개발용: 공통 컴포넌트 미리보기 */}
        <Route path="/dev/components" element={<ComponentsPreview />} />

        <Route path="*" element={<Navigate to={PATHS.splash} replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
