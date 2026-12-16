import { PANDA_COLORS } from "../../constants/pandaColors";
import "../../styles/Signup.css"; // .color-picker 스타일 (회원가입 4/4와 M-02 캐릭터 수정이 같이 써요)

/** 색 동그라미 5개 중 하나 고르기 (라디오 버튼처럼 동작) */
function ColorPicker({ label, value, onChange }) {
  return (
    <fieldset className="color-picker">
      <legend className="color-picker__label">{label}</legend>
      <div className="color-picker__list">
        {PANDA_COLORS.map((color) => (
          <button
            key={color.key}
            type="button"
            className={`color-picker__swatch${value === color.key ? " color-picker__swatch--selected" : ""}`}
            style={{ background: color.hex }}
            onClick={() => onChange(color.key)}
            aria-label={`${color.name}색`}
            aria-pressed={value === color.key}
          />
        ))}
      </div>
    </fieldset>
  );
}

export default ColorPicker;
