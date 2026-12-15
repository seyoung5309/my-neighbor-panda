import MobileLayout from "../../layouts/MobileLayout";
import { Button, StepProgress, TopBar } from "../common";
import "../../styles/components/SignupStepLayout.css";

/**
 * 회원가입 1~3단계 공통 틀.
 * 위: "회원가입" 상단바 + 큰 제목 / 가운데: 각 단계 내용 / 아래: 진행바 + 다음 버튼
 * 화면 높이에 딱 맞추고, 내용이 길면 가운데만 스크롤돼요.
 *
 * @param {string} title 큰 제목 (예: "계정 정보를 입력해 주세요")
 * @param {number} step 현재 단계 (1~4)
 * @param {boolean} nextDisabled 다음 버튼 비활성화
 * @param {() => void} onNext 다음 버튼
 * @param {string} [nextLabel] 버튼 글자 (기본: 다음으로)
 */
function SignupStepLayout({
  title,
  step,
  nextDisabled,
  onNext,
  nextLabel = "다음으로",
  children,
}) {
  const handleSubmit = (e) => {
    e.preventDefault(); // 엔터로 제출해도 새로고침 안 되게
    if (!nextDisabled) onNext();
  };

  return (
    <MobileLayout>
      <form className="signup-step" onSubmit={handleSubmit} noValidate>
        <TopBar title="회원가입" />
        <main className="signup-step__body">
          <h2 className="signup-step__title text-heading">{title}</h2>
          {children}
        </main>
        <footer className="signup-step__footer">
          <StepProgress current={step} total={4} />
          <Button type="submit" disabled={nextDisabled}>
            {nextLabel}
          </Button>
        </footer>
      </form>
    </MobileLayout>
  );
}

export default SignupStepLayout;
