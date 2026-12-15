import { useState } from "react";
import { useNavigate } from "react-router-dom";
import SignupStepLayout from "../../components/signup/SignupStepLayout";
import PandaAvatar from "../../components/signup/PandaAvatar";
import { InlineButton, TextField } from "../../components/common";
import { useSignup } from "../../context/signupContext";
import { checkNickname } from "../../services/mock/signupApi";
import { PATHS } from "../../routes/paths";
import "../../styles/Signup.css";

const MIN = 2;
const MAX = 10;

/** 회원가입 2/4: 닉네임 + 중복 확인 */
function SignupNicknamePage() {
  const navigate = useNavigate();
  const { form, updateForm } = useSignup();
  const [nickname, setNickname] = useState(form.nickname);
  // idle(확인 전) → checking → available / taken / failed(연결 실패)
  const [status, setStatus] = useState(form.nickname ? "available" : "idle");

  const trimmed = nickname.trim();
  const lengthOk = trimmed.length >= MIN && trimmed.length <= MAX;

  const handleChange = (e) => {
    setNickname(e.target.value);
    setStatus("idle"); // 글자를 바꾸면 다시 확인해야 해요
  };

  const handleCheck = async () => {
    setStatus("checking");
    try {
      // TODO(4단계): checkNickname을 실제 백엔드 중복 확인 API로 바꿔요
      const { available } = await checkNickname(trimmed);
      setStatus(available ? "available" : "taken");
    } catch {
      setStatus("failed");
    }
  };

  const handleNext = () => {
    updateForm({ nickname: trimmed });
    navigate(PATHS.signup.location);
  };

  let error;
  let success;
  let helper = `${MIN}~${MAX}자로 정해 주세요`;
  if (nickname && !lengthOk) error = `${MIN}~${MAX}자로 정해 주세요`;
  else if (status === "taken") error = "이미 쓰고 있는 닉네임이에요";
  else if (status === "failed") error = "확인하지 못했어요. 다시 눌러 주세요";
  else if (status === "available") success = "사용할 수 있는 닉네임이에요";
  else if (status === "checking") helper = "확인하고 있어요…";

  return (
    <SignupStepLayout
      title="이웃들이 부를 이름을 정해요"
      step={2}
      nextDisabled={status !== "available"}
      onNext={handleNext}
    >
      <div className="signup-nickname">
        <PandaAvatar size={175} color="#FFEE2E" />
        <TextField
          label="닉네임"
          placeholder="서현"
          maxLength={MAX}
          value={nickname}
          onChange={handleChange}
          helper={helper}
          error={error}
          success={success}
          suffix={
            <InlineButton
              onClick={handleCheck}
              disabled={!lengthOk || status === "checking" || status === "available"}
            >
              중복 확인
            </InlineButton>
          }
        />
      </div>
    </SignupStepLayout>
  );
}

export default SignupNicknamePage;
