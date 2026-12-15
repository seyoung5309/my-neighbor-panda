import { useMemo, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { SignupContext } from "./signupContext";
import { DEFAULT_APRON, DEFAULT_CHEEK } from "../constants/pandaColors";
import { PATHS } from "../routes/paths";

const INITIAL_FORM = {
  email: "",
  password: "",
  nickname: "",
  address: null, // { id, sido, sigungu, dong, road }
  village: null, // { id, name, neighborCount, storeCount }
  cheekColor: DEFAULT_CHEEK,
  apronColor: DEFAULT_APRON,
  completed: false, // 가입 요청이 성공했는지 (마을 입주 화면은 이게 true일 때만 보여요)
};

// 단계 순서와, 그 단계를 "끝냈다"고 볼 조건
const STEPS = [
  { path: PATHS.signup.account, done: (f) => !!f.email && !!f.password },
  { path: PATHS.signup.nickname, done: (f) => !!f.nickname },
  { path: PATHS.signup.location, done: (f) => !!f.address && !!f.village },
  { path: PATHS.signup.character, done: (f) => f.completed },
  { path: PATHS.signup.welcome, done: () => true },
];

/** 아직 안 끝낸 첫 단계의 경로 */
function firstUnfinishedPath(form) {
  return (STEPS.find((step) => !step.done(form)) ?? STEPS[STEPS.length - 1]).path;
}

/**
 * 회원가입 화면들을 감싸서, 단계를 넘나들어도 입력값이 유지되게 해요.
 * App.jsx에서 회원가입 라우트들의 부모(layout route)로 써요. 자식 화면은 <Outlet />에 그려져요.
 */
function SignupProvider() {
  const [form, setForm] = useState(INITIAL_FORM);
  const { pathname } = useLocation();

  const value = useMemo(
    () => ({
      form,
      // 일부만 바꾸기: updateForm({ nickname: "서현" })
      updateForm: (patch) => setForm((prev) => ({ ...prev, ...patch })),
      resetForm: () => setForm(INITIAL_FORM),
    }),
    [form]
  );

  // 앞 단계를 건너뛰고 주소창으로 바로 들어오거나, 새로고침해서 입력값이 사라졌으면
  // 아직 안 끝낸 첫 단계로 돌려보내요. (비밀번호가 있어서 입력값을 브라우저에 저장하지 않아요)
  const currentIndex = STEPS.findIndex((step) => step.path === pathname);
  const allowedIndex = STEPS.findIndex((step) => step.path === firstUnfinishedPath(form));
  if (currentIndex > allowedIndex) {
    return <Navigate to={STEPS[allowedIndex].path} replace />;
  }

  return (
    <SignupContext.Provider value={value}>
      <Outlet />
    </SignupContext.Provider>
  );
}

export default SignupProvider;
