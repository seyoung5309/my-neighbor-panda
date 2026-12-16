/** 오른쪽 꺾쇠 ">" (목록 줄 끝에 붙여요). 색은 글자색(currentColor)을 따라가요. */
function ChevronIcon({ size = 20, className = "" }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="m8 5 5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default ChevronIcon;
