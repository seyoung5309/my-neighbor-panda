import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import MobileLayout from "../../layouts/MobileLayout";
import { Button, TopBar } from "../../components/common";
import { getNotificationSettings, saveNotificationSettings } from "../../services/mock/mypageApi";
import { PATHS } from "../../routes/paths";
import pinIcon from "../../assets/icons/pin.svg";
import villageIcon from "../../assets/icons/village.svg";
import chatIcon from "../../assets/icons/chat.svg";
import fridgeIcon from "../../assets/icons/fridge.svg";
import sproutIcon from "../../assets/icons/sprout.svg";
import trophyIcon from "../../assets/icons/trophy.svg";
import "../../styles/MyPage.css";

// 알림 종류 (피그마 M-06 순서)
const ITEMS = [
  { key: "pick", icon: pinIcon, title: "PICK 받음", desc: "내 상품을 이웃이 PICK하면" },
  { key: "pickResult", icon: villageIcon, title: "PICK 결과", desc: "보낸 PICK이 수락·거절되면" },
  { key: "message", icon: chatIcon, title: "새 메시지", desc: "채팅방에 새 메시지가 오면" },
  { key: "expiry", icon: fridgeIcon, title: "소비기한 임박", desc: "보관함 식자재가 임박하면" },
  { key: "levelUp", icon: sproutIcon, title: "레벨업", desc: "상점이 성장하면" },
  { key: "achievement", icon: trophyIcon, title: "업적 달성", desc: "새 업적을 달성하면" },
];
const EXPIRY_DAYS = [1, 3, 5, 7];

/** M-06 알림 설정. 종류별 켜고 끄기 + 소비기한 임박 기준(며칠 전) → 저장하기 */
function NotificationSettingsPage() {
  const navigate = useNavigate();
  const [settings, setSettings] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    // TODO(API 연결): getNotificationSettings를 실제 백엔드 호출로 바꿔요
    getNotificationSettings()
      .then((data) => !cancelled && setSettings(data))
      .catch(() => !cancelled && setLoadError(true));
    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  const update = (changes) => setSettings((prev) => ({ ...prev, ...changes }));

  const handleSave = async () => {
    setSaving(true);
    setError("");
    try {
      // TODO(API 연결): saveNotificationSettings를 실제 백엔드 호출로 바꿔요
      await saveNotificationSettings(settings);
      navigate(PATHS.settings, { replace: true });
    } catch (err) {
      setError(err.message || "저장하지 못했어요. 잠시 후 다시 시도해 주세요.");
      setSaving(false);
    }
  };

  return (
    <MobileLayout>
      <div className="noti-settings">
        <TopBar title="알림 설정" />
        <div className="noti-settings__content">
          {!settings && !loadError && (
            <p className="mypage-status" role="status">
              알림 설정을 불러오는 중이에요…
            </p>
          )}
          {loadError && (
            <div className="mypage-status" role="alert">
              <p>알림 설정을 불러오지 못했어요.</p>
              <Button
                onClick={() => {
                  setLoadError(false);
                  setRetryCount((n) => n + 1);
                }}
              >
                다시 시도
              </Button>
            </div>
          )}

          {settings && (
            <>
              <ul className="noti-settings__list">
                {ITEMS.map((item) => (
                  <li key={item.key} className="noti-setting">
                    <span className="noti-setting__icon">
                      <img src={item.icon} alt="" />
                    </span>
                    <span className="noti-setting__text">
                      <span className="noti-setting__title" id={`noti-${item.key}`}>
                        {item.title}
                      </span>
                      <span className="noti-setting__desc">{item.desc}</span>
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={settings[item.key]}
                      aria-labelledby={`noti-${item.key}`}
                      className={`toggle${settings[item.key] ? " toggle--on" : ""}`}
                      onClick={() => update({ [item.key]: !settings[item.key] })}
                    >
                      <span className="toggle__knob" />
                    </button>
                  </li>
                ))}
              </ul>

              <section className={`expiry-days${settings.expiry ? "" : " expiry-days--off"}`}>
                <h2 className="expiry-days__title">소비기한 임박 기준</h2>
                <div className="expiry-days__chips" role="radiogroup" aria-label="소비기한 임박 기준">
                  {EXPIRY_DAYS.map((days) => (
                    <button
                      key={days}
                      type="button"
                      role="radio"
                      aria-checked={settings.expiryDays === days}
                      className={`chip${settings.expiryDays === days ? " chip--active" : ""}`}
                      onClick={() => update({ expiryDays: days })}
                    >
                      {days}일 전
                    </button>
                  ))}
                </div>
                <p className="expiry-days__desc">
                  <span className="mypage-line">소비기한이 {settings.expiryDays}일 남으면 알림을 보내고,</span>
                  <span className="mypage-line">보관함에서 "임박"으로 표시해요.</span>
                </p>
              </section>
            </>
          )}
        </div>

        {settings && (
          <div className="noti-settings__footer">
            {error && (
              <p className="mypage-error" role="alert">
                {error}
              </p>
            )}
            <Button onClick={handleSave} disabled={saving}>
              {saving ? "저장하는 중…" : "저장하기"}
            </Button>
          </div>
        )}
      </div>
    </MobileLayout>
  );
}

export default NotificationSettingsPage;
