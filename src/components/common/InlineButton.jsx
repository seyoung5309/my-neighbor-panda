import "../../styles/components/InlineButton.css";

/**
 * 입력창 옆에 붙는 작은 버튼 (피그마: 닉네임 "중복 확인").
 * TextField의 suffix 자리에 넣어서 써요.
 */
function InlineButton({ type = "button", className = "", children, ...rest }) {
  return (
    <button type={type} className={`inline-button ${className}`} {...rest}>
      {children}
    </button>
  );
}

export default InlineButton;
