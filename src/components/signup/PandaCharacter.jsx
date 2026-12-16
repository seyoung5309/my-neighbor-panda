import { useMemo } from "react";
import { findColor } from "../../constants/pandaColors";

// 서 있는 판다 SVG를 글자(raw)로 불러와서, 볼·앞치마 색만 바꿔 그려요.
// src/assets/standingPanda.svg 를 넣으면 자동으로 쓰여요.
const raw = import.meta.glob("../../assets/standingPanda.svg", {
  eager: true,
  query: "?raw",
  import: "default",
});
const pandaSvg = raw["../../assets/standingPanda.svg"];

// 피그마 원본 SVG 안에서 볼·앞치마에 칠해진 색. 이 값을 골라진 색으로 바꿔 끼워요.
// (standingPanda.svg에서 확인: 볼 2곳 #FFF36B, 앞치마 2곳 #B3E820)
const ORIGINAL_CHEEK = /#FFF36B/gi;
const ORIGINAL_APRON = /#B3E820/gi;

/**
 * 회원가입 4/4 캐릭터 미리보기.
 *
 * @param {string} cheekColor 볼 색 key (pandaColors.js)
 * @param {string} apronColor 앞치마 색 key
 * @param {string} [label] 화면 읽기 프로그램이 읽는 이름 (이웃 판다일 때 바꿔요)
 */
function PandaCharacter({ cheekColor, apronColor, className = "", label = "내 판다 캐릭터" }) {
  const cheek = findColor(cheekColor).hex;
  const apron = findColor(apronColor).hex;

  const svg = useMemo(() => {
    if (!pandaSvg) return null;
    // 한 번에 바꾸면 노란→녹색 바꾼 뒤 다시 녹색을 바꾸는 꼬임이 생겨서, 임시 표시를 거쳐요.
    return pandaSvg
      .replace(ORIGINAL_CHEEK, "__CHEEK__")
      .replace(ORIGINAL_APRON, "__APRON__")
      .replaceAll("__CHEEK__", cheek)
      .replaceAll("__APRON__", apron);
  }, [cheek, apron]);

  if (!svg) {
    // SVG가 아직 없을 때: 색만 보이는 간단한 자리표시
    return (
      <div className={`panda-character panda-character--placeholder ${className}`}>
        <span style={{ background: cheek }} />
        <span style={{ background: apron }} />
      </div>
    );
  }

  return (
    <div
      className={`panda-character ${className}`}
      role="img"
      aria-label={label}
      // 우리 프로젝트 assets 폴더의 SVG만 넣기 때문에 안전해요
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}

export default PandaCharacter;
