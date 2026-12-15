import "../../styles/components/Button.css";

/**
 * 메인 버튼 (피그마 "BTN").
 * disabled면 회색(#E0E3DA), 아니면 메인 연두색으로 보여요.
 *
 * 사용 예) <Button onClick={next} disabled={!valid}>다음으로</Button>
 */
function Button({ type = "button", className = "", children, ...rest }) {
  return (
    <button type={type} className={`button text-button ${className}`} {...rest}>
      {children}
    </button>
  );
}

export default Button;
