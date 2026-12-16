import { useState } from "react";
import { Button, StepProgress } from "../../components/common";
import {
  CATEGORIES,
  EXPIRY_SOON_DAYS,
  STORAGE_METHODS,
  SUB_CATEGORIES,
  catalogGroup,
  findCatalogItem,
  formatCollectionNo,
} from "../../constants/foodCatalog";
import { findFood } from "../../constants/foods";
import { today } from "../../utils/date";
import { expiryOf } from "./expiry";
import DateField from "./DateField";
import "../../styles/Storage.css";

const MAX_QUANTITY = 99;

// 구매 날짜 달력 위 빠른 선택 칩 (오늘 기준 며칠 뒤)
const PURCHASE_PICKS = [
  { label: "오늘", days: 0 },
  { label: "어제", days: -1 },
];

/**
 * P-03 등록 정보 입력 · P-06 수정이 같이 쓰는 입력 폼.
 * 화면 위쪽(상단바)은 각 페이지가 그리고, 이 컴포넌트는 입력칸과 아래 버튼을 그려요.
 *
 * @param {object} initial 처음 값 { name, category, sub, quantity, storage, purchasedAt, expiresAt }
 * @param {string[]} [suggestions] 사진으로 받은 AI 추천 품목 이름 (등록할 때만. 높은 순)
 * @param {string | null} photoUrl 등록할 때 찍은 사진 (도감 그림이 없을 때 보여요)
 * @param {string} submitLabel 버튼 글자 ("보관함에 넣기" / "저장하기")
 * @param {{ current: number, total: number }} [progress] 진행바 (등록할 때만)
 * @param {boolean} submitting 저장 중이면 true
 * @param {string} [error] 저장 실패 문구
 * @param {(values) => void} onSubmit 검사를 통과한 값 { name, food, collectionNo, category, sub, quantity, storage, purchasedAt, expiresAt }
 */
function StorageForm({ initial, suggestions = [], photoUrl, submitLabel, progress, submitting, error, onSubmit }) {
  const [name, setName] = useState(initial.name ?? "");
  const [category, setCategory] = useState(initial.category ?? "");
  const [sub, setSub] = useState(initial.sub ?? "");
  const [quantity, setQuantity] = useState(initial.quantity ?? 1);
  const [storage, setStorage] = useState(initial.storage ?? "냉장");
  const [purchasedAt, setPurchasedAt] = useState(initial.purchasedAt ?? "");
  const [expiresAt, setExpiresAt] = useState(initial.expiresAt ?? "");

  // 이름이 도감 품목과 같으면 그림·도감 번호를 연결해요
  const catalogItem = findCatalogItem(name);
  const variants = catalogItem ? catalogGroup(catalogItem.group).map((item) => item.name) : [];
  // 품목 고르기 칩: 이름이 비었거나 AI 추천 중 하나면 추천을, 직접 다른 이름을 쓰면 그 묶음 품목을 보여줘요
  const showSuggestions = suggestions.length > 0 && (!name.trim() || suggestions.includes(name.trim()));
  const pickNames = showSuggestions ? suggestions : variants;
  const food = findFood(catalogItem?.food);
  const thumbnail = food.icon ?? photoUrl;

  // 도감 품목을 고르면 분류도 같이 채워요
  const linkCatalog = (item) => {
    setName(item.name);
    setCategory(item.category);
    setSub(item.sub);
  };

  // 칩을 누르면 도감 품목은 분류까지, 도감에 없는 이름은 이름만 채워요
  const pickName = (value) => {
    const match = findCatalogItem(value);
    if (match) linkCatalog(match);
    else setName(value);
  };

  const handleNameChange = (e) => pickName(e.target.value);

  const handleCategory = (value) => {
    setCategory(value);
    // 새 대분류에 없는 소분류는 풀어요
    if (!SUB_CATEGORIES[value].includes(sub)) setSub("");
  };

  const expiry = expiresAt ? expiryOf(expiresAt) : null;
  const dateError =
    purchasedAt && expiresAt && expiresAt < purchasedAt ? "소비기한이 구매 날짜보다 빨라요." : "";
  const valid =
    name.trim() && category && sub && quantity >= 1 && purchasedAt && expiresAt && !dateError;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!valid || submitting) return;
    onSubmit({
      name: name.trim(),
      food: catalogItem?.food ?? null,
      collectionNo: catalogItem?.no ?? null,
      category,
      sub,
      quantity,
      storage,
      purchasedAt,
      expiresAt,
    });
  };

  return (
    <form className="pantry-form" onSubmit={handleSubmit} noValidate>
      <div className="pantry-form__body">
        <div className="pantry-form__name-block">
          <div className="pantry-form__name-row">
            <span className="pantry-form__thumb">
              {thumbnail && (
                <img
                  src={thumbnail}
                  alt=""
                  className={food.icon ? "pantry-form__thumb-icon" : "pantry-form__thumb-photo"}
                />
              )}
            </span>
            <div className="pantry-form__name-field">
              <label className="pantry-form__name-label" htmlFor="pantry-name">
                이름
                {catalogItem?.no && (
                  <span className="pantry-badge pantry-badge--lime">
                    도감 {formatCollectionNo(catalogItem.no)} 연결
                  </span>
                )}
              </label>
              <input
                id="pantry-name"
                className="pantry-input"
                value={name}
                onChange={handleNameChange}
                placeholder="예) 계란"
                maxLength={20}
                autoComplete="off"
              />
            </div>
          </div>

          {(showSuggestions || pickNames.length > 1) && (
            <div className="pantry-form__variants">
              <span className="pantry-form__variants-label">품목 고르기</span>
              {pickNames.map((value) => (
                <Chip key={value} active={value === name.trim()} onClick={() => pickName(value)}>
                  {value}
                </Chip>
              ))}
            </div>
          )}
        </div>

        <fieldset className="pantry-form__group">
          <legend className="pantry-form__label">대분류</legend>
          <div className="pantry-form__chips">
            {CATEGORIES.map((value) => (
              <Chip key={value} active={category === value} onClick={() => handleCategory(value)}>
                {value}
              </Chip>
            ))}
          </div>
        </fieldset>

        <fieldset className="pantry-form__group">
          <legend className="pantry-form__label">소분류</legend>
          {category ? (
            <div className="pantry-form__chips">
              {SUB_CATEGORIES[category].map((value) => (
                <Chip key={value} active={sub === value} onClick={() => setSub(value)}>
                  {value}
                </Chip>
              ))}
            </div>
          ) : (
            <p className="pantry-form__hint">대분류를 먼저 골라 주세요.</p>
          )}
        </fieldset>

        <fieldset className="pantry-form__group">
          <legend className="pantry-form__label">수량</legend>
          <div className="pantry-stepper">
            <button
              type="button"
              className="pantry-stepper__button"
              onClick={() => setQuantity((n) => n - 1)}
              disabled={quantity <= 1}
              aria-label="하나 빼기"
            >
              <StepIcon />
            </button>
            <span className="pantry-stepper__value" aria-live="polite">
              {quantity}
            </span>
            <button
              type="button"
              className="pantry-stepper__button"
              onClick={() => setQuantity((n) => n + 1)}
              disabled={quantity >= MAX_QUANTITY}
              aria-label="하나 더하기"
            >
              <StepIcon plus />
            </button>
          </div>
        </fieldset>

        <fieldset className="pantry-form__group">
          <legend className="pantry-form__label">보관 방법</legend>
          <div className="pantry-form__chips">
            {STORAGE_METHODS.map((value) => (
              <Chip key={value} active={storage === value} onClick={() => setStorage(value)}>
                {value}
              </Chip>
            ))}
          </div>
        </fieldset>

        <div className="pantry-form__dates">
          <DateField
            label="구매 날짜"
            value={purchasedAt}
            onChange={setPurchasedAt}
            max={today()}
            quickPicks={PURCHASE_PICKS}
          />
          <DateField
            label="소비기한"
            value={expiresAt}
            onChange={setExpiresAt}
            min={purchasedAt || undefined}
          />
        </div>

        <p className="pantry-form__expiry">
          {expiry && (
            <span
              className={`pantry-badge ${expiry.soon || expiry.expired ? "pantry-badge--coral" : "pantry-badge--lime"}`}
            >
              {expiry.expired
                ? "소비기한 지남"
                : expiry.dDay === 0
                  ? "소비기한 오늘까지"
                  : `소비기한까지 ${expiry.dDay}일`}
            </span>
          )}
          임박 기준({EXPIRY_SOON_DAYS}일 전)이 되면 알림을 보내요.
        </p>
        {dateError && (
          <p className="pantry-form__error" role="alert">
            {dateError}
          </p>
        )}
      </div>

      <div className="pantry-form__footer">
        {error && (
          <p className="pantry-form__error" role="alert">
            {error}
          </p>
        )}
        {progress && <StepProgress current={progress.current} total={progress.total} />}
        <Button type="submit" disabled={!valid || submitting}>
          {submitting ? "저장하는 중…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}

/**
 * 수량 −/+ 아이콘. 글자(−, +)는 폰트마다 위아래 여백이 달라 가운데가 안 맞아서 SVG로 그려요.
 */
function StepIcon({ plus = false }) {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M2 7h10" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      {plus && <path d="M7 2v10" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />}
    </svg>
  );
}

/** 고르는 칩 (피그마 "칩": 고르면 연두색) */
function Chip({ active, onClick, children }) {
  return (
    <button
      type="button"
      className={`pantry-chip${active ? " pantry-chip--active" : ""}`}
      onClick={onClick}
      aria-pressed={active}
    >
      {children}
    </button>
  );
}

export default StorageForm;
