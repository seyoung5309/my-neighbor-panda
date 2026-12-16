// 가짜 API들이 같이 쓰는 내 마일리지 지갑 (실제 서버의 DB 역할).
// 내 상점 · 마을 · 채팅 화면이 모두 여기 값을 보여줘서, 거래를 완료하면 모든 화면의 마일리지가 같이 바뀌어요.
// TODO(API 연결): 실제 서버에서는 이 파일이 없어지고, 각 API 응답의 coins/balance 값을 그대로 써요.
// 새로고침하면 처음 값(120)으로 돌아가요.

let balance = 120;
const history = []; // 오간 기록 (최근 것이 앞). 마이페이지 거래 내역을 만들 때 쓸 수 있어요

/** 지금 내 마일리지 */
export function getBalance() {
  return balance;
}

/**
 * 마일리지 넣고 빼기 (+ 받음, - 냄)
 * @param {number} amount
 * @param {string} reason "계란 4개 거래 완료"
 * @returns {number} 바뀐 뒤 잔액
 */
export function changeBalance(amount, reason) {
  if (balance + amount < 0) throw new Error("마일리지가 부족해요.");
  balance += amount;
  history.unshift({ amount, reason, balance, at: new Date().toISOString() });
  return balance;
}

/** 오간 기록 복사본 */
export function getWalletHistory() {
  return structuredClone(history);
}
