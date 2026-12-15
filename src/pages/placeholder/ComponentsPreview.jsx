import { useState } from "react";
import MobileLayout from "../../layouts/MobileLayout";
import { Button, StepProgress, TextField, TopBar } from "../../components/common";
import "../../styles/components/PlaceholderPage.css";

/**
 * 공통 컴포넌트 미리보기 (/dev/components). 개발 중 확인용이에요.
 */
function ComponentsPreview() {
  const [nickname, setNickname] = useState("");

  return (
    <MobileLayout>
      <TopBar title="공통 컴포넌트" />
      <main className="components-preview">
        <h2 className="text-heading">계정 정보를 입력해 주세요</h2>

        <TextField label="이메일" placeholder="seohyun@gmail.com" type="email" />
        <TextField
          label="비밀번호"
          type="password"
          placeholder="비밀번호"
          helper="8자 이상, 영문과 숫자를 함께 써주세요"
        />
        <TextField
          label="비밀번호 확인"
          type="password"
          defaultValue="abcd1234"
          error="비밀번호가 일치하지 않아요."
        />
        <TextField
          label="닉네임"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          placeholder="닉네임"
          success={nickname ? "사용할 수 있는 닉네임이에요" : undefined}
          suffix={
            <button type="button" className="components-preview__small-button text-label">
              중복 확인
            </button>
          }
        />
        <TextField variant="pill" placeholder="이메일" />

        <StepProgress current={1} total={4} />
        <Button>로그인</Button>
        <Button disabled>다음으로</Button>
      </main>
    </MobileLayout>
  );
}

export default ComponentsPreview;
