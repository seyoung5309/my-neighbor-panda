import { logoImage } from "../../constants/brandAssets";
import "../../styles/components/BrandLogo.css";

/**
 * "이웃집 판다" 흰색 로고.
 * logo.svg가 있으면 이미지로, 없으면 망고또박체 글자로 보여줘요.
 *
 * @param {"large" | "small"} size large: 스플래시(230px), small: 로그인(144px)
 */
function BrandLogo({ size = "large" }) {
  if (logoImage) {
    return (
      <img
        src={logoImage}
        alt="이웃집 판다"
        className={`brand-logo brand-logo--${size}`}
      />
    );
  }

  return (
    <h1 className={`brand-logo brand-logo--${size} brand-logo--text`}>
      이웃집
      <br />
      판다
    </h1>
  );
}

export default BrandLogo;
