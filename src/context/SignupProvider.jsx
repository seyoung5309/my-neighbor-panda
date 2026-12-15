import { useMemo, useState } from "react";
import { Outlet } from "react-router-dom";
import { SignupContext } from "./signupContext";
import { DEFAULT_APRON, DEFAULT_CHEEK } from "../constants/pandaColors";

const INITIAL_FORM = {
  email: "",
  password: "",
  nickname: "",
  address: null, // { id, sido, sigungu, dong, road }
  village: null, // { id, name, neighborCount, storeCount }
  cheekColor: DEFAULT_CHEEK,
  apronColor: DEFAULT_APRON,
};

/**
 * 회원가입 화면들을 감싸서, 단계를 넘나들어도 입력값이 유지되게 해요.
 * App.jsx에서 회원가입 라우트들의 부모(layout route)로 써요. 자식 화면은 <Outlet />에 그려져요.
 */
function SignupProvider() {
  const [form, setForm] = useState(INITIAL_FORM);

  const value = useMemo(
    () => ({
      form,
      // 일부만 바꾸기: updateForm({ nickname: "서현" })
      updateForm: (patch) => setForm((prev) => ({ ...prev, ...patch })),
      resetForm: () => setForm(INITIAL_FORM),
    }),
    [form]
  );

  return (
    <SignupContext.Provider value={value}>
      <Outlet />
    </SignupContext.Provider>
  );
}

export default SignupProvider;
