// 백엔드 API를 부르는 공통 함수.
// 서버 주소, 로그인 토큰, 에러 처리를 여기서 한 번에 해요.
// 가짜 API(services/mock)를 실제로 바꿀 때 이렇게 써요:
//   const { user } = await api.get("/users/me");
//   await api.post("/shop/display", { itemId, quantity, price });
//
// 서버 주소는 .env.local의 VITE_API_BASE_URL (예: http://localhost:3000/api)

import { clearSession, getToken } from "./authStorage";

const BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");

// 로그인이 풀렸을 때(401) AuthProvider가 듣고 로그인 화면으로 보내요
export const AUTH_EXPIRED_EVENT = "auth:expired";

/** 서버가 실패로 답했을 때 던지는 에러. 화면에서는 err.message를 그대로 보여주면 돼요. */
export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = "ApiError";
    this.status = status; // HTTP 상태 코드 (네트워크 오류면 0)
    this.data = data; // 서버가 보낸 본문
  }
}

const DEFAULT_MESSAGES = {
  0: "인터넷 연결을 확인해 주세요.",
  401: "로그인이 필요해요.",
  403: "권한이 없어요.",
  404: "찾을 수 없어요.",
  500: "서버에 문제가 생겼어요. 잠시 후 다시 시도해 주세요.",
};

/**
 * @param {string} path "/users/me"처럼 BASE_URL 뒤에 붙는 경로
 * @param {{ method?: string, body?: any, query?: Record<string, any>, auth?: boolean, signal?: AbortSignal }} [options]
 *   auth: false면 토큰을 안 붙여요 (로그인, 회원가입처럼 로그인 전에 부르는 API)
 */
export async function request(path, { method = "GET", body, query, auth = true, signal } = {}) {
  const url = new URL(`${BASE_URL}${path}`, window.location.origin);
  Object.entries(query ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null) url.searchParams.set(key, value);
  });

  const headers = {};
  const isFormData = body instanceof FormData; // 사진 업로드는 FormData로 보내요
  if (body !== undefined && !isFormData) headers["Content-Type"] = "application/json";
  const token = auth ? getToken() : null;
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
      signal,
    });
  } catch (err) {
    if (err.name === "AbortError") throw err; // 화면을 떠나서 취소한 요청
    throw new ApiError(DEFAULT_MESSAGES[0], 0);
  }

  const text = await response.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text; // JSON이 아닌 응답
  }

  if (!response.ok) {
    if (response.status === 401 && auth) {
      clearSession();
      window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT));
    }
    // TODO(API 연결): 백엔드 에러 본문 모양이 정해지면 message 꺼내는 곳을 맞춰요
    const message =
      data?.message ?? DEFAULT_MESSAGES[response.status] ?? DEFAULT_MESSAGES[500];
    throw new ApiError(message, response.status, data);
  }
  return data;
}

export const api = {
  get: (path, options) => request(path, { ...options, method: "GET" }),
  post: (path, body, options) => request(path, { ...options, method: "POST", body }),
  put: (path, body, options) => request(path, { ...options, method: "PUT", body }),
  patch: (path, body, options) => request(path, { ...options, method: "PATCH", body }),
  delete: (path, options) => request(path, { ...options, method: "DELETE" }),
};
