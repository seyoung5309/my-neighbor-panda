import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import MobileLayout from "../../layouts/MobileLayout";
import { Button, StepProgress, TopBar } from "../../components/common";
import { createStorageItem, recognizePhoto } from "../../services/mock/storageApi";
import { findCatalogItem } from "../../constants/foodCatalog";
import { today } from "../../utils/date";
import { PATHS } from "../../routes/paths";
import cameraIcon from "../../assets/icons/cameraLine.svg";
import StorageForm from "./StorageForm";
import { toSuggestions } from "./suggestions";
import "../../styles/Storage.css";

/**
 * 식자재 등록: P-02 사진 → P-03 정보 입력.
 * 두 단계가 사진을 같이 써서 한 화면(주소 /storage/new) 안에서 step만 바꿔요.
 * 다 넣으면 보관함으로 돌아가 P-04 등록 완료 팝업을 띄워요.
 */
function StorageNewPage() {
  const navigate = useNavigate();
  const cameraInput = useRef(null);
  const albumInput = useRef(null);
  const [step, setStep] = useState(1);
  const [photo, setPhoto] = useState(null); // { file, url }
  const [reading, setReading] = useState(false); // 사진 읽는 중
  const [initial, setInitial] = useState(null); // P-03 처음 값
  const [suggestions, setSuggestions] = useState([]); // AI 추천 품목 이름 (품목 고르기 칩)
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // 같은 사진을 다시 골라도 onChange가 오게
    if (!file) return;
    // 미리보기 주소. 가짜 API는 보관함 카드에서도 이 주소를 써서 따로 지우지 않아요
    // TODO(API 연결): 서버에 사진을 올린 뒤에는 서버 주소를 쓰고 URL.revokeObjectURL로 지워요
    setPhoto({ file, url: URL.createObjectURL(file) });
  };

  const goInfo = async () => {
    setReading(true);
    let result;
    try {
      // TODO(API 연결): recognizePhoto를 실제 사진 인식 API로 바꿔요 (실패해도 직접 입력하면 돼요)
      result = await recognizePhoto(photo.file);
    } catch {
      result = null;
    }
    const suggestion = toSuggestions(result);
    const match = suggestion.best ? findCatalogItem(suggestion.best) : null;
    setInitial({
      name: suggestion.best ?? "",
      category: match?.category ?? "",
      sub: match?.sub ?? "",
      quantity: 1,
      storage: "냉장",
      purchasedAt: today(),
      expiresAt: suggestion.expiresAt,
    });
    setSuggestions(suggestion.names);
    setReading(false);
    setStep(2);
  };

  const handleSubmit = async (values) => {
    setSubmitting(true);
    setError("");
    try {
      // TODO(API 연결): createStorageItem을 실제 등록 API로 바꿔요
      const item = await createStorageItem({ ...values, photoUrl: photo?.url ?? null });
      navigate(PATHS.storage, { replace: true, state: { registeredId: item.id } });
    } catch {
      setError("보관함에 넣지 못했어요. 잠시 후 다시 시도해 주세요.");
      setSubmitting(false);
    }
  };

  if (step === 2) {
    return (
      <MobileLayout>
        <div className="pantry-page">
          <TopBar title="식자재 정보" onBack={() => setStep(1)} />
          <StorageForm
            initial={initial}
            suggestions={suggestions}
            photoUrl={photo?.url ?? null}
            submitLabel="보관함에 넣기"
            progress={{ current: 2, total: 2 }}
            submitting={submitting}
            error={error}
            onSubmit={handleSubmit}
          />
        </div>
      </MobileLayout>
    );
  }

  return (
    <MobileLayout>
      <div className="pantry-page">
        <TopBar title="식자재 등록" />
        <main className="photo-step">
          <h2 className="photo-step__title">식자재 사진을 올려 주세요</h2>

          <div className={`photo-step__frame${photo ? " photo-step__frame--filled" : ""}`}>
            {photo ? (
              <img src={photo.url} alt="고른 식자재 사진" className="photo-step__preview" />
            ) : (
              <>
                <img src={cameraIcon} alt="" className="photo-step__camera" />
                <p className="photo-step__placeholder">사진이 여기에 보여요</p>
              </>
            )}
          </div>

          <div className="photo-step__buttons">
            <button
              type="button"
              className="pantry-button pantry-button--outline"
              onClick={() => cameraInput.current.click()}
            >
              카메라 촬영
            </button>
            <button
              type="button"
              className="pantry-button pantry-button--ghost"
              onClick={() => albumInput.current.click()}
            >
              앨범 업로드
            </button>
            {/* capture: 휴대폰에서는 바로 카메라가 열려요 (PC에서는 파일 고르기) */}
            <input
              ref={cameraInput}
              type="file"
              accept="image/*"
              capture="environment"
              hidden
              onChange={handleFile}
            />
            <input ref={albumInput} type="file" accept="image/*" hidden onChange={handleFile} />
          </div>

          <p className="photo-step__tip">
            라벨과 소비기한이 보이게 찍으면 다음 단계 입력이 쉬워져요. 이 사진은 상점 상세에
            &quot;실제 사진&quot;으로 보여요.
          </p>
        </main>

        <div className="pantry-form__footer">
          <StepProgress current={1} total={2} />
          <Button onClick={goInfo} disabled={!photo || reading}>
            {reading ? "사진을 읽는 중…" : "다음: 정보 입력"}
          </Button>
        </div>
      </div>
    </MobileLayout>
  );
}

export default StorageNewPage;
