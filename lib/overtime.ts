// 연장·야간·휴일근로 수당 계산 (2026-12-20, /calc/overtime)
//
// 근거 (2026-12-20 국가법령정보센터 원문 확인)
// - 근로기준법 제56조 ① 연장근로: 통상임금의 100분의 50 이상 가산
//                    ② 휴일근로: 8시간 이내 100분의 50, 8시간 초과 100분의 100 가산
//                    ③ 야간근로(오후 10시 ~ 다음 날 오전 6시): 100분의 50 이상 가산
// - 근로기준법 시행령 제6조 제2항 제4호: 월급의 시간급 = 월급 ÷ 월 통상임금 산정 기준시간 수
//   (주 소정근로 + 유급 주휴를 합친 시간 × 1년 평균 주 수 ÷ 12 — 주 40시간이면 209시간)
// - 근로기준법 제11조 · 시행령 제7조 [별표 1](2026.12.7 개정본): 상시 4명 이하 사업장에
//   적용되는 제4장 규정은 제54조·제55조 제1항·제63조뿐이다. 제56조(가산)는 적용되지 않는다.
//   → 5인 미만이면 일한 시간만큼의 통상임금(1배)만 계산하고 가산분은 0으로 둔다.
//
// 야간 시간은 **다른 시간과 겹쳐 셀 수 있다.** 밤 10시 이후 연장근로는 연장 1.5배에
// 야간 0.5배가 더해져 2배가 된다. 그래서 야간은 "그 시간의 기본 임금"을 다시 더하지 않고
// 가산분 0.5배만 따로 계산한다(기본 임금은 월급·연장수당·휴일수당에 이미 들어 있다).
//
// 휴일근로는 2018년 개정 이후 연장근로와 따로 계산한다(제56조 ②가 별도 기준).

import { MONTHLY_STANDARD_HOURS } from "./annual-leave";

/** 가산률 — 근로기준법 제56조 */
export const PREMIUM = {
  overtime: 0.5, // ①
  holidayWithin8: 0.5, // ② 1호
  holidayOver8: 1.0, // ② 2호
  night: 0.5, // ③
} as const;

/** 휴일근로 가산이 100분의 50에서 100분의 100으로 바뀌는 시간 */
export const HOLIDAY_BASE_HOURS = 8;

export { MONTHLY_STANDARD_HOURS };

export interface OvertimeInput {
  /** 통상시급(원) */
  hourly: number;
  /** 연장근로 시간 (휴일근로 제외) */
  overtimeHours: number;
  /** 야간근로 시간 (오후 10시 ~ 오전 6시, 소정·연장·휴일 어느 쪽이든) */
  nightHours: number;
  /** 휴일근로 시간 — 휴일 하루 단위로 넣는다 */
  holidayHours: number;
  /** 상시 근로자 5명 이상 사업장인가 */
  fivePlus: boolean;
}

export interface OvertimeResult {
  hourly: number;
  /** 연장근로수당 (기본 1배 + 가산) */
  overtimePay: number;
  /** 휴일근로수당 (기본 1배 + 가산) */
  holidayPay: number;
  /** 야간근로 가산분 (0.5배만) */
  nightPremium: number;
  total: number;
  /** total 중 가산분 합계 */
  premiumTotal: number;
}

/** 월 통상임금 → 통상시급 (원 단위 반올림) */
export function hourlyFromMonthly(monthly: number, baseHours = MONTHLY_STANDARD_HOURS): number {
  if (!(monthly > 0) || !(baseHours > 0)) return 0;
  return Math.round(monthly / baseHours);
}

function nonNeg(n: number): number {
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export function calcOvertime(input: OvertimeInput): OvertimeResult {
  const h = nonNeg(input.hourly);
  const ot = nonNeg(input.overtimeHours);
  const night = nonNeg(input.nightHours);
  const hol = nonNeg(input.holidayHours);
  const holWithin = Math.min(hol, HOLIDAY_BASE_HOURS);
  const holOver = Math.max(0, hol - HOLIDAY_BASE_HOURS);

  const p = input.fivePlus
    ? PREMIUM
    : { overtime: 0, holidayWithin8: 0, holidayOver8: 0, night: 0 };

  const overtimeBase = h * ot;
  const overtimePremium = h * ot * p.overtime;
  const holidayBase = h * hol;
  const holidayPremium = h * (holWithin * p.holidayWithin8 + holOver * p.holidayOver8);
  const nightPremium = h * night * p.night;

  const overtimePay = Math.round(overtimeBase + overtimePremium);
  const holidayPay = Math.round(holidayBase + holidayPremium);
  const nightRounded = Math.round(nightPremium);

  return {
    hourly: h,
    overtimePay,
    holidayPay,
    nightPremium: nightRounded,
    total: overtimePay + holidayPay + nightRounded,
    premiumTotal: Math.round(overtimePremium + holidayPremium + nightPremium),
  };
}
