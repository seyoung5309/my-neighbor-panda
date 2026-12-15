import { useNavigate } from "react-router-dom";
import MobileLayout from "../layouts/MobileLayout";
import BrandLogo from "../components/auth/BrandLogo";
import { pandaImage } from "../constants/brandAssets";
import { PATHS } from "../routes/paths";
import "../styles/SplashPage.css";

/**
 * 스플래시 (피그마 "스플래쉬").
 * 하늘 배경 + 로고 + 손 흔드는 판다 + "시작하기" 버튼 → 로그인 화면으로 이동
 */
function SplashPage() {
  const navigate = useNavigate();

  return (
    <MobileLayout>
      <div className="splash">
        <div className="splash__logo">
          <BrandLogo size="large" />
        </div>

        {pandaImage && (
          <img src={pandaImage} alt="" className="splash__panda" aria-hidden="true" />
        )}

        <button
          type="button"
          className="splash__start"
          onClick={() => navigate(PATHS.login)}
        >
          시작하기
        </button>
      </div>
    </MobileLayout>
  );
}

export default SplashPage;
