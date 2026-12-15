import "../styles/components/MobileLayout.css";

/**
 * 모든 화면을 감싸는 모바일 프레임.
 * PC에서는 가운데 402px 폭으로, 휴대폰에서는 꽉 차게 보여요.
 *
 * @param {string} [background] 화면 배경색 (기본: 피그마 배경 #FDFDFC)
 */
function MobileLayout({ background, children }) {
  return (
    <div className="mobile-layout" style={background ? { background } : undefined}>
      {children}
    </div>
  );
}

export default MobileLayout;
