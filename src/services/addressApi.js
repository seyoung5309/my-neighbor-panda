// 행정안전부 도로명주소 검색 API (https://business.juso.go.kr)
// 우리 백엔드가 아니라 공공 API라서, 백엔드 없이 프론트에서 바로 불러요.
// 승인키는 .env.local의 VITE_JUSO_API_KEY에 넣어요. (.env.local은 깃에 안 올라가요)
// 키가 없으면 가짜 주소 목록으로 검색해서, 키 없는 팀원도 화면을 볼 수 있어요.
import { searchAddress as searchMockAddress } from "./mock/signupApi";

const JUSO_URL = "https://business.juso.go.kr/addrlink/addrLinkApi.do";
const API_KEY = import.meta.env.VITE_JUSO_API_KEY;
const PER_PAGE = 20;

// juso API는 특수문자와 일부 SQL 예약어가 들어가면 에러를 돌려줘서 미리 지워요
const FORBIDDEN_CHARS = /[%=><[\]{}()'";\\]/g;
const SQL_WORDS = /\b(OR|SELECT|INSERT|DELETE|UPDATE|CREATE|DROP|EXEC|UNION|FETCH|DECLARE|TRUNCATE)\b/gi;

function cleanKeyword(keyword) {
  return keyword.replace(FORBIDDEN_CHARS, "").replace(SQL_WORDS, "").trim();
}

/** juso 응답 한 줄 → 화면에서 쓰는 주소 모양 */
function toAddress(juso) {
  return {
    id: juso.bdMgtSn, // 건물관리번호: 건물마다 다른 값이라 key로 써요
    sido: juso.siNm,
    sigungu: juso.sggNm,
    dong: juso.emdNm,
    road: juso.roadAddrPart1.replace(`${juso.siNm} ${juso.sggNm} `, ""),
    roadAddress: juso.roadAddr,
    jibunAddress: juso.jibunAddr,
    zipCode: juso.zipNo,
    buildingName: juso.bdNm,
  };
}

/**
 * 주소 검색 → 주소 배열
 * @param {string} keyword 도로명, 건물명, 지번 (예: "신림동", "호암로 462")
 * @param {AbortSignal} [signal] 새 검색이 시작되면 이전 요청을 끊을 때 써요
 */
export async function searchAddress(keyword, signal) {
  const q = cleanKeyword(keyword);
  if (!q) return [];

  if (!API_KEY) return searchMockAddress(q);

  const params = new URLSearchParams({
    confmKey: API_KEY,
    keyword: q,
    currentPage: "1",
    countPerPage: String(PER_PAGE),
    resultType: "json",
  });

  const res = await fetch(`${JUSO_URL}?${params}`, { signal });
  if (!res.ok) throw new Error("주소 검색 서버에 연결하지 못했어요");

  const { results } = await res.json();
  // errorCode "0"이 정상. 그 외에는 juso가 준 에러 문구를 그대로 보여 줘요
  if (results.common.errorCode !== "0") {
    throw new Error(results.common.errorMessage);
  }
  return (results.juso ?? []).map(toAddress);
}
