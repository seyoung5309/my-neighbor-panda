import KakaoLogo from "../assets/KakaoLogo.png";
import NaverLogo from "../assets/NaverLogo.png";
import GoogleLogo from "../assets/GoogleLogo.png";

const SOCIAL_PROVIDERS = [
  { key: "kakao", label: "카카오로 로그인", logo: KakaoLogo },
  { key: "naver", label: "네이버로 로그인", logo: NaverLogo },
  { key: "google", label: "구글로 로그인", logo: GoogleLogo },
];

/**
 * SNS 로그인 버튼 3개 (카카오, 네이버, 구글).
 *
 * @param {(provider: "kakao" | "naver" | "google") => void} [onSelect] 버튼을 눌렀을 때
 */
function SocialLoginButtons({ onSelect }) {
  return (
    <div className="social-login">
      <p className="social-login__title text-body">SNS 계정으로 시작하기</p>
      <div className="social-login__list">
        {SOCIAL_PROVIDERS.map(({ key, label, logo }) => (
          <button
            key={key}
            type="button"
            className={`social-login__button social-login__button--${key}`}
            aria-label={label}
            onClick={() => onSelect?.(key)}
          >
            <img src={logo} alt="" />
          </button>
        ))}
      </div>
    </div>
  );
}

export default SocialLoginButtons;
