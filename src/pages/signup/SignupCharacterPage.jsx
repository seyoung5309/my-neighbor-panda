import { useState } from "react";
import { useNavigate } from "react-router-dom";
import MobileLayout from "../../layouts/MobileLayout";
import PandaCharacter from "../../components/signup/PandaCharacter";
import { Button, TopBar } from "../../components/common";
import { useSignup } from "../../context/signupContext";
import { useAuth } from "../../context/authContext";
import { PANDA_COLORS, findColor } from "../../constants/pandaColors";
import { signUp } from "../../services/mock/signupApi";
import { PATHS } from "../../routes/paths";
import "../../styles/Signup.css";

/** 회원가입 4/4: 볼 색, 앞치마 색 고르기 → 가입 완료 */
function SignupCharacterPage() {
  const navigate = useNavigate();
  const { form, updateForm } = useSignup();
  const { signIn } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const cheek = findColor(form.cheekColor);
  const apron = findColor(form.apronColor);

  const handleStart = async () => {
    setSubmitting(true);
    setError("");
    try {
      // TODO(4단계): signUp을 실제 백엔드 회원가입 API로 바꿔요
      const session = await signUp(form);
      signIn(session); // 가입하면 바로 로그인된 상태로
      updateForm({ completed: true });
      navigate(PATHS.signup.welcome, { replace: true }); // 마을 입주 화면으로
    } catch (err) {
      setError(err.message || "가입하지 못했어요. 잠시 후 다시 시도해 주세요.");
      setSubmitting(false);
    }
  };

  return (
    <MobileLayout background="var(--color-ivory)">
      <div className="signup-character">
        <TopBar title="회원가입" />
        <div className="signup-character__preview">
          <h2 className="signup-character__title text-heading">캐릭터를 꾸며요</h2>
          <PandaCharacter
            className="signup-character__panda"
            cheekColor={form.cheekColor}
            apronColor={form.apronColor}
          />
          <p className="signup-character__caption">
            {form.nickname || "이웃"} · {cheek.name} 볼 · {apron.name} 앞치마
          </p>
        </div>

        <section className="signup-character__sheet">
          <ColorPicker
            label="색상 1 · 볼 색"
            value={form.cheekColor}
            onChange={(key) => updateForm({ cheekColor: key })}
          />
          <ColorPicker
            label="색상 2 · 앞치마 색상"
            value={form.apronColor}
            onChange={(key) => updateForm({ apronColor: key })}
          />
          {error && (
            <p className="signup-character__error text-caption" role="alert">
              {error}
            </p>
          )}
          <Button
            className="signup-character__start"
            onClick={handleStart}
            disabled={submitting}
          >
            {submitting ? "가입하는 중…" : "시작하기"}
          </Button>
        </section>
      </div>
    </MobileLayout>
  );
}

/** 색 동그라미 5개 중 하나 고르기 (라디오 버튼처럼 동작) */
function ColorPicker({ label, value, onChange }) {
  return (
    <fieldset className="color-picker">
      <legend className="color-picker__label">{label}</legend>
      <div className="color-picker__list">
        {PANDA_COLORS.map((color) => (
          <button
            key={color.key}
            type="button"
            className={`color-picker__swatch${value === color.key ? " color-picker__swatch--selected" : ""}`}
            style={{ background: color.hex }}
            onClick={() => onChange(color.key)}
            aria-label={`${color.name}색`}
            aria-pressed={value === color.key}
          />
        ))}
      </div>
    </fieldset>
  );
}

export default SignupCharacterPage;
