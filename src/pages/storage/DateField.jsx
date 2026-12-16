import { useEffect, useRef, useState } from "react";
import { addDays, formatDotDate, toDateString, today } from "../../utils/date";
import closeIcon from "../../assets/icons/close.svg";
import "../../styles/ShelfItemSheet.css"; // .sheet-dim · 닫기 버튼을 같이 써요
import "../../styles/Storage.css";

const WHEEL_ITEM = 40; // 휠 한 칸 높이(px). Storage.css의 --wheel-item과 같아요
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);

/**
 * 날짜 입력칸 + 날짜 고르기 시트.
 * 브라우저 기본 달력(<input type="date">)은 모양을 바꿀 수 없어서 직접 그려요.
 * 입력칸을 누르면 아래에서 시트가 올라오고, 연도·월·일을 위아래로 밀어서 고른 뒤 "선택하기"를 눌러요.
 *
 * @param {string} label 입력칸 위 제목이자 시트 제목 ("구매 날짜")
 * @param {string} value "YYYY-MM-DD" (비어 있으면 "")
 * @param {(value: string) => void} onChange
 * @param {string} [min] 고를 수 있는 첫날 "YYYY-MM-DD"
 * @param {string} [max] 고를 수 있는 마지막 날
 * @param {Array<{ label: string, days: number }>} [quickPicks] 빠른 선택 칩 (오늘 기준 days일 뒤, 누르면 바로 골라져요)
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
        <DateWheelSheet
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

function DateWheelSheet({ title, value, min, max, quickPicks, onClose, onPick }) {
  // 처음 값: 고른 날짜가 있으면 그 날, 없으면 오늘 (고를 수 있는 범위 안으로 맞춰요)
  const [date, setDate] = useState(() => {
    let start = value || today();
    if (min && start < min) start = min;
    if (max && start > max) start = max;
    const [y, m, d] = start.split("-").map(Number);
    return { year: y, month: m, day: d };
  });

  // 연도 휠: 올해 기준 5년 전 ~ 10년 뒤 (고른 해는 꼭 들어가게)
  const thisYear = Number(today().slice(0, 4));
  const firstYear = Math.min(thisYear - 5, date.year);
  const lastYear = Math.max(thisYear + 10, date.year);
  const years = Array.from({ length: lastYear - firstYear + 1 }, (_, i) => firstYear + i);
  const daysInMonth = new Date(date.year, date.month, 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const toString = ({ year, month, day }) => toDateString(new Date(year, month - 1, day));
  const outOfRange = (dateString) => (min && dateString < min) || (max && dateString > max);

  // 월·연도를 바꿔서 그 달에 없는 날(예: 2월 31일)이 되면 마지막 날로 맞춰요
  const update = (patch) =>
    setDate((prev) => {
      const next = { ...prev, ...patch };
      const last = new Date(next.year, next.month, 0).getDate();
      return { ...next, day: Math.min(next.day, last) };
    });

  const picked = toString(date);
  const invalid = outOfRange(picked);
  const rangeMessage = invalid
    ? min && picked < min
      ? `${formatDotDate(min)}부터 고를 수 있어요.`
      : `${formatDotDate(max)}까지 고를 수 있어요.`
    : "";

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
              const quick = addDays(pick.days);
              return (
                <button
                  key={pick.label}
                  type="button"
                  className={`pantry-chip${value === quick ? " pantry-chip--active" : ""}`}
                  onClick={() => onPick(quick)}
                  disabled={outOfRange(quick)}
                >
                  {pick.label}
                </button>
              );
            })}
          </div>
        )}

        <div className="wheel-picker__columns">
          <span className="wheel-picker__band" aria-hidden="true" />
          <WheelColumn
            label="연도"
            items={years}
            value={date.year}
            format={(y) => `${y}년`}
            onChange={(year) => update({ year })}
          />
          <WheelColumn
            label="월"
            items={MONTHS}
            value={date.month}
            format={(m) => `${m}월`}
            onChange={(month) => update({ month })}
          />
          <WheelColumn
            label="일"
            items={days}
            value={date.day}
            format={(d) => `${d}일`}
            onChange={(day) => update({ day })}
            isDimmed={(day) => outOfRange(toString({ ...date, day }))}
          />
        </div>

        <p className="calendar-sheet__hint" role={invalid ? "alert" : undefined}>
          {rangeMessage || " "}
        </p>

        <button
          type="button"
          className="pantry-button pantry-button--main"
          onClick={() => onPick(picked)}
          disabled={invalid}
        >
          {formatDotDate(picked)} 선택하기
        </button>
      </section>
    </div>
  );
}

function WheelColumn({ label, items, value, format, onChange, isDimmed }) {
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
          className={[
            "wheel-picker__item",
            i === index && "wheel-picker__item--selected",
            isDimmed?.(item) && "wheel-picker__item--dim",
          ]
            .filter(Boolean)
            .join(" ")}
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

export default DateField;
