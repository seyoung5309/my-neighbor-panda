import { useId } from "react";
import "../../styles/components/TextField.css";

/**
 * 입력창 (피그마 "Input").
 *
 * - variant="rounded" (기본): 회원가입 화면. 위에 연두색 라벨, 모서리 16px
 * - variant="pill": 로그인 화면. 라벨 없이 placeholder만, 알약 모양
 * - error 문구가 있으면 빨간 테두리 + 빨간 안내문, 없으면 helper 문구를 회색으로 보여줘요.
 * - success 문구는 연두색으로 보여줘요 (예: "사용할 수 있는 닉네임이에요")
 * - suffix 자리에 "중복 확인" 같은 버튼을 넣을 수 있어요.
 * - prefix 자리에 검색 돋보기 같은 아이콘을 넣을 수 있어요 (입력창 안 왼쪽).
 * - 나머지 props(value, onChange, type, placeholder 등)는 <input>에 그대로 전달돼요.
 */
function TextField({
  label,
  helper,
  error,
  success,
  suffix,
  prefix,
  variant = "rounded",
  id,
  ...inputProps
}) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const message = error || success || helper;
  const tone = error ? "error" : success ? "success" : "helper";

  return (
    <div className="text-field">
      {label && (
        <label className="text-field__label text-label" htmlFor={inputId}>
          {label}
        </label>
      )}
      <div className="text-field__row">
        <div
          className={`text-field__box text-field__box--${variant}${
            error ? " text-field__box--error" : ""
          }`}
        >
          {prefix && <span className="text-field__prefix">{prefix}</span>}
          <input
            id={inputId}
            className={`text-field__input text-field__input--${variant} ${
              variant === "pill" ? "text-input-large" : "text-input"
            }`}
            aria-invalid={!!error}
            {...inputProps}
          />
        </div>
        {suffix}
      </div>
      {message && (
        <p className={`text-field__message text-field__message--${tone} text-caption`}>
          {message}
        </p>
      )}
    </div>
  );
}

export default TextField;
