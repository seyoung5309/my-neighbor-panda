import { useNavigate } from "react-router-dom";
import MobileLayout from "../../layouts/MobileLayout";
import PandaAvatar from "../../components/signup/PandaAvatar";
import PandaCharacter from "../../components/signup/PandaCharacter";
import { Button } from "../../components/common";
import { useSignup } from "../../context/signupContext";
import { PATHS } from "../../routes/paths";
import villageBackground from "../../assets/villageBackground.png";
import spark from "../../assets/spark.svg";
import sparkSmall from "../../assets/sparkSmall.svg";
import "../../styles/Signup.css";

/**
 * 가입 완료 · 마을 입주 (피그마 "E-07 마을 입주").
 * 위: 마을 하늘 배경 + 방금 꾸민 내 판다 / 아래: 들어간 마을 안내 시트
 */
function SignupWelcomePage() {
  const navigate = useNavigate();
  const { form } = useSignup();
  const { address, village } = form;

  // 회원가입 화면을 벗어나면 SignupProvider가 사라지면서 입력값도 같이 지워져요.
  // replace: 뒤로가기로 회원가입 화면에 다시 들어오지 않게
  const goHome = () => navigate(PATHS.home, { replace: true });
  const goVillage = () => navigate(PATHS.village, { replace: true });

  return (
    <MobileLayout>
      <div className="signup-welcome" style={{ "--village-bg": `url(${villageBackground})` }}>
        <div className="signup-welcome__hero">
          <div className="signup-welcome__stage">
            <img src={spark} alt="" className="signup-welcome__spark signup-welcome__spark--left" />
            <PandaCharacter
              className="signup-welcome__panda"
              cheekColor={form.cheekColor}
              apronColor={form.apronColor}
            />
            <img
              src={sparkSmall}
              alt=""
              className="signup-welcome__spark signup-welcome__spark--right"
            />
          </div>
        </div>

        <section className="signup-welcome__sheet">
          <div className="signup-welcome__intro">
            <div className="signup-welcome__heading">
              <p className="signup-welcome__eyebrow">입주를 환영해요!</p>
              <h2 className="signup-welcome__title">{village.name}</h2>
            </div>

            <div className="signup-welcome__card-wrap">
              <div className="village-card village-card--welcome">
                <PandaAvatar size={64} color="#B3E820" />
                <div className="village-card__info">
                  <p className="village-card__address">
                    {address.sido} {address.sigungu} {address.dong}
                  </p>
                  <p className="village-card__name">{village.name}</p>
                  <p className="village-card__count">
                    {village.neighborCount > 0
                      ? `이웃 ${village.neighborCount}명 · 상점 ${village.storeCount}곳이 있어요`
                      : "첫 번째 이웃이 되어 주세요"}
                  </p>
                </div>
              </div>
              <p className="signup-welcome__note">내 상점은 마을 광장 앞에 열려요.</p>
            </div>
          </div>

          <div className="signup-welcome__actions">
            <Button className="signup-welcome__start" onClick={goHome}>
              내 상점 열기
            </Button>
            <button type="button" className="signup-welcome__browse" onClick={goVillage}>
              마을 먼저 둘러보기
            </button>
          </div>
        </section>
      </div>
    </MobileLayout>
  );
}

export default SignupWelcomePage;
