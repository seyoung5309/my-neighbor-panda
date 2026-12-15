import { useState } from "react";
import { useNavigate } from "react-router-dom";
import SignupStepLayout from "../../components/signup/SignupStepLayout";
import { TextField } from "../../components/common";
import { useSignup } from "../../context/signupContext";
import { PATHS } from "../../routes/paths";
import "../../styles/Signup.css";

const EMAIL_RULE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_RULE = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/; // 8자 이상, 영문+숫자

/** 회원가입 1/4: 이메일, 비밀번호 */
function SignupAccountPage() {
  const navigate = useNavigate();
  const { form, updateForm } = useSignup();
  const [email, setEmail] = useState(form.email);
  const [password, setPassword] = useState(form.password);
  const [confirm, setConfirm] = useState(form.password);
  // 한 번이라도 입력창을 벗어난 뒤에만 에러를 보여줘요 (입력 중에 빨간색이 뜨면 불편해서)
  const [touched, setTouched] = useState({});

  const emailValid = EMAIL_RULE.test(email);
  const passwordValid = PASSWORD_RULE.test(password);
  const confirmValid = confirm.length > 0 && confirm === password;
  const allValid = emailValid && passwordValid && confirmValid;

  const touch = (name) => () => setTouched((prev) => ({ ...prev, [name]: true }));

  const handleNext = () => {
    updateForm({ email: email.trim(), password });
    navigate(PATHS.signup.nickname);
  };

  return (
    <SignupStepLayout
      title="계정 정보를 입력해 주세요"
      step={1}
      nextDisabled={!allValid}
      onNext={handleNext}
    >
      <div className="signup-fields">
        <TextField
          label="이메일"
          type="email"
          placeholder="seohyun@gmail.com"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onBlur={touch("email")}
          error={touched.email && email && !emailValid ? "이메일 형식이 올바르지 않아요." : undefined}
        />
        <div className="signup-fields__group">
          <TextField
            label="비밀번호"
            type="password"
            placeholder="비밀번호"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onBlur={touch("password")}
            helper="8자 이상, 영문과 숫자를 함께 써주세요"
            error={
              touched.password && password && !passwordValid
                ? "8자 이상, 영문과 숫자를 함께 써주세요"
                : undefined
            }
          />
          <TextField
            label="비밀번호 확인"
            type="password"
            placeholder="비밀번호 확인"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            onBlur={touch("confirm")}
            error={
              (touched.confirm || confirm.length >= password.length) &&
              confirm &&
              !confirmValid
                ? "비밀번호가 일치하지 않아요."
                : undefined
            }
          />
        </div>
      </div>
    </SignupStepLayout>
  );
}

export default SignupAccountPage;
