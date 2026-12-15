import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import SignupStepLayout from "../../components/signup/SignupStepLayout";
import PandaAvatar from "../../components/signup/PandaAvatar";
import { TextField } from "../../components/common";
import { useSignup } from "../../context/signupContext";
import { searchAddress } from "../../services/addressApi";
import { findVillage } from "../../services/mock/signupApi";
import { PATHS } from "../../routes/paths";
import "../../styles/Signup.css";

/** 회원가입 3/4: 주소 검색 → 주소 선택 → 들어갈 마을 표시 */
function SignupLocationPage() {
  const navigate = useNavigate();
  const { form, updateForm } = useSignup();
  const [keyword, setKeyword] = useState(form.address?.dong ?? "");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [selected, setSelected] = useState(form.address);
  const [village, setVillage] = useState(form.village);

  // 검색어가 바뀌고 0.3초 동안 더 입력이 없으면 검색해요 (글자마다 요청하지 않게)
  // 새 검색이 시작되면 이전 요청은 끊어서, 늦게 온 옛날 결과가 덮어쓰지 않게 해요
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      if (!keyword.trim()) {
        setResults([]);
        setSearchError("");
        setSearching(false);
        return;
      }
      setSearching(true);
      try {
        const list = await searchAddress(keyword, controller.signal);
        setResults(list);
        setSearchError("");
      } catch (error) {
        if (error.name === "AbortError") return;
        setResults([]);
        setSearchError(error.message || "주소를 찾지 못했어요. 잠시 후 다시 시도해 주세요");
      } finally {
        if (!controller.signal.aborted) setSearching(false);
      }
    }, 300);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [keyword]);

  const handleSelect = async (address) => {
    setSelected(address);
    setVillage(null);
    setVillage(await findVillage(address));
  };

  const handleNext = () => {
    updateForm({ address: selected, village });
    navigate(PATHS.signup.character);
  };

  return (
    <SignupStepLayout
      title="우리 동네를 알려 주세요"
      step={3}
      nextDisabled={!selected || !village}
      onNext={handleNext}
    >
      <div className="signup-location">
        <TextField
          aria-label="주소 검색"
          placeholder="신림동"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          helper="도로명, 건물명, 지번으로 찾아요"
          prefix={<SearchIcon />}
        />

        {results.length > 0 && (
          <ul className="address-list">
            {results.map((address) => {
              const isSelected = selected?.id === address.id;
              return (
                <li key={address.id}>
                  <button
                    type="button"
                    className={`address-item${isSelected ? " address-item--selected" : ""}`}
                    onClick={() => handleSelect(address)}
                    aria-pressed={isSelected}
                  >
                    <LocationIcon />
                    <span className="address-item__text">
                      <span className="address-item__main">
                        {address.sido} {address.sigungu} {address.dong}
                      </span>
                      <span className="address-item__sub">{address.road}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {searching && results.length === 0 && (
          <p className="signup-location__empty text-caption">주소를 찾고 있어요…</p>
        )}

        {searchError && (
          <p className="signup-location__empty signup-location__empty--error text-caption" role="alert">
            {searchError}
          </p>
        )}

        {keyword.trim() && !searching && !searchError && results.length === 0 && (
          <p className="signup-location__empty text-caption">검색 결과가 없어요</p>
        )}
      </div>

      {selected && village && (
        <section className="village-card-section">
          <h3 className="village-card-section__title">들어갈 마을</h3>
          <div className="village-card">
            <PandaAvatar size={78} color="#B3E820" />
            <div className="village-card__info">
              <p className="village-card__region">
                <span>{selected.sido}</span>
                <span>{selected.sigungu}</span>
                <span className="village-card__dong">{selected.dong}</span>
              </p>
              <p className="village-card__name">{village.name}</p>
              <p className="village-card__count">
                {village.neighborCount > 0
                  ? `이웃 ${village.neighborCount}명 · 상점 ${village.storeCount}곳이 있어요`
                  : "첫 번째 이웃이 되어 주세요"}
              </p>
            </div>
          </div>
        </section>
      )}
    </SignupStepLayout>
  );
}

// 피그마 "charm:search" 아이콘
function SearchIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.25" stroke="currentColor" strokeWidth="2" />
      <path d="M15.5 15.5 20 20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

// 피그마 "Location (Iconly Bold)" 아이콘
function LocationIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2c-4.14 0-7.5 3.4-7.5 7.6 0 4.6 4.3 9.3 6.5 11.6.56.58 1.44.58 2 0 2.2-2.3 6.5-7 6.5-11.6C19.5 5.4 16.14 2 12 2Zm0 10.25a2.75 2.75 0 1 1 0-5.5 2.75 2.75 0 0 1 0 5.5Z" />
    </svg>
  );
}

export default SignupLocationPage;
