import PandaAvatar from "./signup/PandaAvatar";
import { useAuth } from "../context/authContext";
import { DEFAULT_CHEEK, findColor } from "../constants/pandaColors";

/**
 * 내 판다 얼굴 아이콘. 회원가입 때 고른 볼 색을 배경과 볼에 써요.
 * (탭바 "마이", 내 상점 프로필 등 "나"를 나타내는 곳에 써요)
 *
 * @param {number} size 지름(px)
 * @param {string} [className]
 */
function MyPandaAvatar({ size, className }) {
  const { user } = useAuth();
  const cheek = (findColor(user?.cheekColor) ?? findColor(DEFAULT_CHEEK)).hex;
  return <PandaAvatar size={size} color={cheek} cheek={cheek} className={className} />;
}

export default MyPandaAvatar;
