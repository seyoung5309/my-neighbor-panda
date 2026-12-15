import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import MobileLayout from "../../layouts/MobileLayout";
import { TopBar } from "../../components/common";
import { getStorageItem, updateStorageItem } from "../../services/mock/storageApi";
import { PATHS } from "../../routes/paths";
import StorageForm from "./StorageForm";
import "../../styles/Storage.css";

/**
 * P-06 식자재 수정 (주소 /storage/:id/edit).
 * 저장하면 보관함으로 돌아가서 고친 식자재의 상세 시트(P-05)를 다시 열어요.
 */
function StorageEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    // TODO(API 연결): getStorageItem을 실제 식자재 상세 API로 바꿔요
    getStorageItem(id)
      .then((data) => !cancelled && setItem(data))
      .catch(() => !cancelled && setLoadError(true));
    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleSubmit = async (values) => {
    setSubmitting(true);
    setError("");
    try {
      // TODO(API 연결): updateStorageItem을 실제 수정 API로 바꿔요
      await updateStorageItem(id, values);
      navigate(PATHS.storage, { replace: true, state: { openItemId: id } });
    } catch {
      setError("저장하지 못했어요. 잠시 후 다시 시도해 주세요.");
      setSubmitting(false);
    }
  };

  return (
    <MobileLayout>
      <div className="pantry-page">
        <TopBar title="식자재 수정" />
        {item ? (
          <StorageForm
            initial={item}
            photoUrl={item.photoUrl}
            submitLabel="저장하기"
            submitting={submitting}
            error={error}
            onSubmit={handleSubmit}
          />
        ) : (
          <p className="storage__message pantry-page__status" role={loadError ? "alert" : "status"}>
            {loadError ? "식자재 정보를 불러오지 못했어요." : "식자재 정보를 불러오는 중이에요…"}
          </p>
        )}
      </div>
    </MobileLayout>
  );
}

export default StorageEditPage;
