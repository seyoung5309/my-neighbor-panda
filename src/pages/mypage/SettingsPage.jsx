import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import MobileLayout from "../../layouts/MobileLayout";
import { TopBar } from "../../components/common";
import MyPandaAvatar from "../../components/MyPandaAvatar";
import { useAuth } from "../../context/authContext";
import { getSettings } from "../../services/mock/mypageApi";
import { PATHS } from "../../routes/paths";
import { loadTheme, saveTheme } from "../../utils/theme";
import villageIcon from "../../assets/icons/village.svg";
import bellIcon from "../../assets/icons/bell.svg";
import sparkIcon from "../../assets/sparkSmall.svg";
import closeIcon from "../../assets/icons/close.svg";
import MenuRow from "./MenuRow";
import LogoutPopup from "./LogoutPopup";
import "../../styles/MyPage.css";

const THEMES = [
  { key: "light", label: "라이트" },
  { key: "dark", label: "다크" },
];

/**
 * M-04 설정. 마을 변경(M-05) · 알림 설정(M-06) · 화면 모드 · 로그아웃(M-07 팝업) · 회원 탈퇴(M-08)
 */
function SettingsPage() {
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const [summary, setSummary] = useState(null); // 불러오기 전 null (오른쪽 값만 비어 보여요)
  const [theme, setTheme] = useState(loadTheme);
  const [logoutOpen, setLogoutOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    // TODO(API 연결): getSettings를 실제 백엔드 호출로 바꿔요
    getSettings()
      .then((data) => !cancelled && setSummary(data))
      .catch(() => {}); // 오른쪽 요약 글자만 안 보이고 메뉴는 그대로 쓸 수 있어요
    return () => {
      cancelled = true;
    };
  }, []);

  const changeTheme = (key) => {
    setTheme(key);
    saveTheme(key);
  };

  const handleLogout = () => {
    signOut();
    navigate(PATHS.splash, { replace: true });
  };

  return (
    <MobileLayout>
      <div className="settings">
        <TopBar title="설정" onBack={() => navigate(PATHS.mypage)} />
        <div className="settings__content">
          <section className="settings__group">
            <h2 className="settings__group-title">마을</h2>
            <MenuRow icon={villageIcon} label="마을(지역) 변경" value={summary?.villageDong} to={PATHS.settingsVillage} />
          </section>

          <section className="settings__group">
            <h2 className="settings__group-title">알림</h2>
            <MenuRow
              icon={bellIcon}
              label="알림 설정"
              value={summary ? `임박 ${summary.expiryDays}일 전` : undefined}
              to={PATHS.settingsNotifications}
            />
          </section>

          <section className="settings__group">
            <h2 className="settings__group-title">화면</h2>
            <MenuRow icon={sparkIcon} label="화면 모드">
              <span className="settings__themes" role="radiogroup" aria-label="화면 모드">
                {THEMES.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    role="radio"
                    aria-checked={theme === t.key}
                    className={`chip${theme === t.key ? " chip--active" : ""}`}
                    onClick={() => changeTheme(t.key)}
                  >
                    {t.label}
                  </button>
                ))}
              </span>
            </MenuRow>
          </section>

          <section className="settings__group">
            <h2 className="settings__group-title">계정</h2>
            <MenuRow icon={<MyPandaAvatar size={32} />} label="로그아웃" onClick={() => setLogoutOpen(true)} />
            <MenuRow icon={closeIcon} label="회원 탈퇴" tone="danger" to={PATHS.withdraw} />
          </section>

          <p className="settings__version">이웃집 판다 · 버전 0.1 (프로토타입)</p>
        </div>
      </div>

      {logoutOpen && <LogoutPopup onCancel={() => setLogoutOpen(false)} onConfirm={handleLogout} />}
    </MobileLayout>
  );
}

export default SettingsPage;
