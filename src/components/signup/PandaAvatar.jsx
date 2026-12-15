import { useMemo } from "react";
import "../../styles/components/PandaAvatar.css";

// 동그라미 + 판다 얼굴 SVG (src/assets/pandaFace.svg). 원 색만 바꿔서 그려요.
const raw = import.meta.glob("../../assets/pandaFace.svg", {
  eager: true,
  query: "?raw",
  import: "default",
});
const faceSvg = raw["../../assets/pandaFace.svg"];

// 피그마 원본 SVG에서 동그라미에 칠해진 색 (노란 원)
const ORIGINAL_CIRCLE = /#FFEE2E/gi;

/**
 * 색 동그라미 + 판다 얼굴 (피그마: 닉네임 화면 노란 원, 마을 카드 연두 원).
 *
 * @param {number} size 지름(px)
 * @param {string} color 동그라미 색 (#으로 시작하는 색 값)
 * @param {string} [className] 테두리 등 화면별 꾸밈을 더할 때
 */
function PandaAvatar({ size = 78, color = "#FFEE2E", className = "" }) {
  const svg = useMemo(
    () => faceSvg?.replace(ORIGINAL_CIRCLE, color),
    [color]
  );

  if (!svg) {
    // pandaFace.svg가 없을 때 자리표시
    return (
      <div
        className={`panda-avatar panda-avatar--placeholder ${className}`}
        style={{ "--avatar-size": `${size}px`, background: color }}
        aria-hidden="true"
      >
        🐼
      </div>
    );
  }

  return (
    <div
      className={`panda-avatar ${className}`}
      style={{ "--avatar-size": `${size}px` }}
      aria-hidden="true"
      // 우리 프로젝트 assets 폴더의 SVG만 넣기 때문에 안전해요
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}

export default PandaAvatar;
