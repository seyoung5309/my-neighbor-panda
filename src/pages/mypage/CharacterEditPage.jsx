import { useState } from "react";
import { useNavigate } from "react-router-dom";
import MobileLayout from "../../layouts/MobileLayout";
import PandaCharacter from "../../components/signup/PandaCharacter";
import ColorPicker from "../../components/signup/ColorPicker";
import { Button, TopBar } from "../../components/common";
import { useAuth } from "../../context/authContext";
import { DEFAULT_APRON, DEFAULT_CHEEK, findColor } from "../../constants/pandaColors";
import { updateCharacter } from "../../services/mock/mypageApi";
import { PATHS } from "../../routes/paths";
import "../../styles/Signup.css"; // 회원가입 4/4와 같은 화면 틀을 써요

/**
 * M-02 캐릭터 수정. 회원가입 4/4(캐릭터 꾸미기)와 같은 모양이고, 지금 내 색이 골라진 채로 열려요.
 * 저장하면 로그인 정보의 색도 바꿔서 탭바 · 내 상점 · 마이페이지 판다가 바로 바뀌어요.
 */
function CharacterEditPage() {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const [cheekColor, setCheekColor] = useState(user?.cheekColor ?? DEFAULT_CHEEK);
  const [apronColor, setApronColor] = useState(user?.apronColor ?? DEFAULT_APRON);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const changed = cheekColor !== (user?.cheekColor ?? DEFAULT_CHEEK) || apronColor !== (user?.apronColor ?? DEFAULT_APRON);

  const handleSave = async () => {
    setSubmitting(true);
    setError("");
    try {
      // TODO(API 연결): updateCharacter를 실제 백엔드 호출로 바꿔요
      const { user: saved } = await updateCharacter({ cheekColor, apronColor });
      updateUser({ cheekColor: saved.cheekColor, apronColor: saved.apronColor });
      navigate(PATHS.mypage, { replace: true });
    } catch (err) {
      setError(err.message || "저장하지 못했어요. 잠시 후 다시 시도해 주세요.");
      setSubmitting(false);
    }
  };

  return (
    <MobileLayout background="var(--color-ivory)">
      <div className="signup-character">
        <TopBar title="캐릭터 수정" />
        <div className="signup-character__preview">
          <h2 className="signup-character__title text-heading">내 캐릭터를 바꿔요</h2>
          <PandaCharacter className="signup-character__panda" cheekColor={cheekColor} apronColor={apronColor} />
          <p className="signup-character__caption">
            {user?.nickname || "이웃"} · {findColor(cheekColor).name} 볼 · {findColor(apronColor).name} 앞치마
          </p>
        </div>

        <section className="signup-character__sheet">
          <ColorPicker label="색상 1 · 볼 색" value={cheekColor} onChange={setCheekColor} />
          <ColorPicker label="색상 2 · 앞치마 색상" value={apronColor} onChange={setApronColor} />
          {error && (
            <p className="signup-character__error text-caption" role="alert">
              {error}
            </p>
          )}
          <Button className="signup-character__start" onClick={handleSave} disabled={submitting || !changed}>
            {submitting ? "저장하는 중…" : "저장하기"}
          </Button>
        </section>
      </div>
    </MobileLayout>
  );
}

export default CharacterEditPage;
