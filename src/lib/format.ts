/** 원화 금액을 "12,900원" 형식으로 표시한다. */
export function formatKRW(amount: number): string {
  return `${Math.round(amount).toLocaleString("ko-KR")}원`;
}
