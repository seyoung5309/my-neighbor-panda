import { useEffect, useRef, useState } from "react";
import { addDays, formatDotDate, toDateString, today } from "../../utils/date";
import closeIcon from "../../assets/icons/close.svg";
import "../../styles/ShelfItemSheet.css"; // .sheet-dim · 닫기 버튼을 같이 써요
import "../../styles/Storage.css";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];
const MONTHS = Array.from({ length: 12 }, (_, i) => i); // 0 = 1월
const WHEEL_ITEM = 40; // 휠 한 칸 높이(px). Storage.css의 --wheel-item과 같아요

/**
 * 날짜 입력칸 + 앱 스타일 달력 시트.
 * 브라우저 기본 달력(<input type="date">)은 모양을 바꿀 수 없어서 직접 그려요.
 * 입력칸을 누르면 아래에서 달력이 올라오고, 날짜를 누르면 바로 닫혀요.
 *
 * @param {string} label 입력칸 위 제목이자 달력 제목 ("구매 날짜")
 * @param {string} value "YYYY-MM-DD" (비어 있으면 "")
 * @param {(value: string) => void} onChange
 * @param {string} [min] 고를 수 있는 첫날 "YYYY-MM-DD"
 * @param {string} [max] 고를 수 있는 마지막 날
 * @param {Array<{ label: string, days: number }>} [quickPicks] 빠른 선택 칩 (오늘 기준 days일 뒤)
 */
function DateField({ label, value, onChange, min, max, quickPicks = [] }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="pantry-form__group">
      <span className="pantry-form__label">{label}</span>
      <button
        type="button"
        className={`pantry-input date-field${value ? "" : " date-field--empty"}`}
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={`${label} ${value ? formatDotDate(value) : "고르기"}`}
      >
        <span>{value ? formatDotDate(value) : "날짜를 골라 주세요"}</span>
        <CalendarIcon />
      </button>

      {open && (
        <CalendarSheet
          title={label}
          value={value}
          min={min}
          max={max}
          quickPicks={quickPicks}
          onClose={() => setOpen(false)}
          onPick={(date) => {
            onChange(date);
            setOpen(false);
          }}
        />
      )}
    </div>
  );
}

function CalendarSheet({ title, value, min, max, quickPicks, onClose, onPick }) {
  const todayString = today();
  // 처음 보여줄 달: 고른 날짜가 있으면 그 달, 없으면 이번 달
  const [month, setMonth] = useState(() => {
    const [y, m] = (value || todayString).split("-").map(Number);
    return { year: y, month: m - 1 };
  });
  // "days": 날짜 고르기 / "wheel": 연월을 눌러 연도·월을 휠로 고르기
  const [view, setView] = useState("days");
  // 휠에 보여줄 연도: 올해 기준 앞뒤로, 지금 보고 있는 해는 꼭 들어가게
  const thisYear = Number(todayString.slice(0, 4));
  const firstYear = Math.min(thisYear - 5, month.year);
  const lastYear = Math.max(thisYear + 10, month.year);
  const years = Array.from({ length: lastYear - firstYear + 1 }, (_, i) => firstYear + i);

  const first = new Date(month.year, month.month, 1);
  const daysInMonth = new Date(month.year, month.month + 1, 0).getDate();
  const blanks = first.getDay(); // 1일 앞의 빈칸 수 (일요일 시작)
  const cells = [
    ...Array.from({ length: blanks }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) =>
      toDateString(new Date(month.year, month.month, i + 1))
    ),
  ];

  const isDisabled = (date) => (min && date < min) || (max && date > max);
  const moveMonth = (delta) =>
    setMonth(({ year, month: m }) => {
      const next = new Date(year, m + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });

  return (
    <div className="sheet-dim" onClick={onClose}>
      <section
        className="calendar-sheet"
        role="dialog"
        aria-modal="true"
        aria-label={`${title} 고르기`}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="calendar-sheet__header">
          <h2 className="calendar-sheet__title">{title}</h2>
          <button type="button" className="item-sheet__close" onClick={onClose} aria-label="닫기">
            <img src={closeIcon} alt="" />
          </button>
        </header>

        {quickPicks.length > 0 && (
          <div className="calendar-sheet__quick">
            {quickPicks.map((pick) => {
              const date = addDays(pick.days);
              return (
                <button
                  key={pick.label}
                  type="button"
                  className={`pantry-chip${value === date ? " pantry-chip--active" : ""}`}
                  onClick={() => onPick(date)}
                  disabled={isDisabled(date)}
                >
                  {pick.label}
                </button>
              );
            })}
          </div>
        )}

        <div className="calendar-sheet__month">
          <button
            type="button"
            className="calendar-sheet__nav"
            onClick={() => moveMonth(-1)}
            aria-label="이전 달"
          >
            <ChevronIcon />
          </button>
          {/* 연월을 누르면 연도·월 휠과 날짜 화면이 바뀌어요 */}
          <button
            type="button"
            className="calendar-sheet__month-label"
            onClick={() => setView((v) => (v === "days" ? "wheel" : "days"))}
            aria-expanded={view === "wheel"}
            aria-live="polite"
          >
            {month.year}년 {month.month + 1}월
            <span className={`calendar-sheet__caret${view === "wheel" ? " calendar-sheet__caret--open" : ""}`}>
              <ChevronIcon />
            </span>
          </button>
          <button
            type="button"
            className="calendar-sheet__nav calendar-sheet__nav--next"
            onClick={() => moveMonth(1)}
            aria-label="다음 달"
          >
            <ChevronIcon />
          </button>
        </div>

        {view === "wheel" ? (
          <div className="wheel-picker">
            <div className="wheel-picker__columns">
              <span className="wheel-picker__band" aria-hidden="true" />
              <WheelColumn
                label="연도"
                items={years}
                value={month.year}
                format={(y) => `${y}년`}
                onChange={(year) => setMonth((prev) => ({ ...prev, year }))}
              />
              <WheelColumn
                label="월"
                items={MONTHS}
                value={month.month}
                format={(m) => `${m + 1}월`}
                onChange={(m) => setMonth((prev) => ({ ...prev, month: m }))}
              />
            </div>
            <button
              type="button"
              className="pantry-button pantry-button--main"
              onClick={() => setView("days")}
            >
              이 달 보기
            </button>
          </div>
        ) : (
          <div className="calendar-grid" role="grid">
            {WEEKDAYS.map((day, i) => (
              <span
                key={day}
                className={`calendar-grid__weekday${i === 0 ? " calendar-grid__weekday--sun" : ""}`}
              >
                {day}
              </span>
            ))}
            {cells.map((date, i) =>
              date ? (
                <button
                  key={date}
                  type="button"
                  className={[
                    "calendar-grid__day",
                    date === value && "calendar-grid__day--selected",
                    date === todayString && "calendar-grid__day--today",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onClick={() => onPick(date)}
                  disabled={isDisabled(date)}
                  aria-pressed={date === value}
                  aria-label={formatDotDate(date)}
                >
                  {Number(date.slice(8))}
                </button>
              ) : (
                <span key={`blank-${i}`} />
              )
            )}
          </div>
        )}
      </section>
    </div>
  );
}

/**
 * 위아래로 밀어서 고르는 휠 한 줄 (가운데 칸이 고른 값).
 * 스크롤이 멈추면 가운데 칸 값을 onChange로 알려주고, 칸을 눌러도 그 값으로 움직여요.
 * value가 바깥에서 바뀌면(양옆 화살표) 그 칸으로 스크롤해요.
 */
function WheelColumn({ label, items, value, format, onChange }) {
  const listRef = useRef(null);
  const timerRef = useRef(null);
  const index = Math.max(0, items.indexOf(value));

  // 고른 값이 가운데 오도록 스크롤 (처음 열 때는 바로, 그다음은 부드럽게)
  const firstRef = useRef(true);
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const target = index * WHEEL_ITEM;
    if (Math.abs(list.scrollTop - target) < 2) return;
    list.scrollTo({ top: target, behavior: firstRef.current ? "auto" : "smooth" });
    firstRef.current = false;
  }, [index]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const handleScroll = () => {
    clearTimeout(timerRef.current);
    // 손을 떼고 스크롤이 멈춘 뒤에 값을 정해요
    timerRef.current = setTimeout(() => {
      const list = listRef.current;
      if (!list) return;
      const next = Math.min(items.length - 1, Math.max(0, Math.round(list.scrollTop / WHEEL_ITEM)));
      if (items[next] !== value) onChange(items[next]);
    }, 120);
  };

  return (
    <div
      ref={listRef}
      className="wheel-picker__column"
      onScroll={handleScroll}
      role="listbox"
      aria-label={label}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowUp" && index > 0) onChange(items[index - 1]);
        if (e.key === "ArrowDown" && index < items.length - 1) onChange(items[index + 1]);
      }}
    >
      {items.map((item, i) => (
        <button
          key={item}
          type="button"
          role="option"
          aria-selected={i === index}
          tabIndex={-1}
          className={`wheel-picker__item${i === index ? " wheel-picker__item--selected" : ""}`}
          onClick={() => onChange(item)}
        >
          {format(item)}
        </button>
      ))}
    </div>
  );
}

function CalendarIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <rect x="2.5" y="4" width="17" height="15.5" rx="4" stroke="currentColor" strokeWidth="2" />
      <path d="M2.5 9h17M7 2v4M15 2v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M12.5 4.5L7 10l5.5 5.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default DateField;
