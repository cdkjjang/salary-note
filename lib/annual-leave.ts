// 연차 유급휴가 일수 — 근로기준법 제60조 (입사일 기준)
//
//  ① 1년간 80% 이상 출근 → 15일
//  ② 계속근로 1년 미만(또는 1년간 80% 미만 출근) → 1개월 개근 시 1일
//  ④ 3년 이상 계속근로 → 최초 1년을 초과하는 계속근로연수 매 2년에 1일 가산, 총 25일 한도
//  소멸: 1년간 행사하지 않으면 소멸. 1년 미만 기간의 월 단위 연차는
//        최초 1년의 근로가 끝날 때까지 (2026-12 현재 제7항, 2027-06-10 시행 개정법에서는 제8항)
//
// [발생 시점]
//   15일은 1년의 근로를 마친 **다음 날**(입사 1주년이 되는 날)에 근로관계가 있어야 생긴다.
//   월 단위 1일도 그 1개월을 마친 다음 날 근로관계가 있어야 한다.
//   (고용노동부 2021-12-16 행정해석 변경, 대법원 2021-10-14 판결을 따른 것)
//   그래서 "기준일"에 재직 중이라고 보고, 기준일 ≥ 발생일인 것만 센다.
//
// [이 계산이 가정하는 것]
//   - 매달 개근, 매년 80% 이상 출근. 출근율은 입력받지 않는다.
//   - 상시 5명 이상 사업장(제11조), 4주 평균 주 15시간 이상(제18조 제3항).
//   - 회계연도 기준(1월 1일 일괄 부여)은 회사마다 첫해 비례 방식이 달라 계산하지 않는다.
//     퇴직할 때는 입사일 기준보다 적으면 그 차이를 정산받아야 한다(고용노동부 행정해석).

import { addMonths, daysBetween, formatDate, parseDate } from "./date";

/** 1년 80% 이상 출근 시 기본 일수 — 제60조 제1항 */
export const BASE_DAYS = 15;
/** 가산휴가를 포함한 총 한도 — 제60조 제4항 */
export const MAX_DAYS = 25;
/** 1년 미만 기간에 쌓이는 월 단위 연차의 최대치 (1~11개월 개근) */
export const MAX_MONTHLY_DAYS = 11;
/** 월 통상임금을 시급으로 바꿀 때 쓰는 월 소정근로시간 — 주 40시간·주휴 포함 */
export const MONTHLY_STANDARD_HOURS = 209;

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** 입사 n주년(n ≥ 1)에 새로 생기는 연차 일수 */
export function daysForAnniversary(n: number): number {
  if (!Number.isInteger(n) || n < 1) return 0;
  return Math.min(MAX_DAYS, BASE_DAYS + Math.floor((n - 1) / 2));
}

export interface AnnualLeaveInput {
  joinDate: string; // 입사일 YYYY-MM-DD
  asOfDate: string; // 기준일 YYYY-MM-DD (이 날 재직 중이라고 본다)
}

export interface LeaveGrant {
  date: string; // 발생일
  days: number; // 그날 생기는 일수
  expires: string; // 쓸 수 있는 마지막 날
  kind: "monthly" | "annual";
}

export interface AnnualLeaveResult {
  completedYears: number; // 기준일까지 채운 만 근속연수
  completedMonths: number; // 1년 미만일 때 채운 개월 수 (1년 이상이면 11로 고정)
  /** 지금 쓸 수 있는 연차 — 기준일에 살아 있는(소멸 전) 발생분의 합. 사용한 일수는 빼지 않는다 */
  availableDays: number;
  /** 그 내역 */
  activeGrants: LeaveGrant[];
  /** 입사 후 기준일까지 발생한 연차 전부 */
  totalGranted: number;
  /** 다음 발생 */
  next: LeaveGrant;
}

function addDays(d: Date, n: number): Date {
  return new Date(d.getTime() + n * MS_PER_DAY);
}

/** 입사일 기준으로 발생 일정을 순서대로 만든다 (1년 미만 월 단위 11번 + n주년) */
function grantAt(join: Date, index: number): LeaveGrant {
  // index 1..11 → 월 단위, 12 이상 → (index - 11)주년
  if (index <= MAX_MONTHLY_DAYS) {
    return {
      date: formatDate(addMonths(join, index)),
      days: 1,
      // 최초 1년의 근로가 끝날 때까지 = 입사 1주년 전날
      expires: formatDate(addDays(addMonths(join, 12), -1)),
      kind: "monthly",
    };
  }
  const n = index - MAX_MONTHLY_DAYS;
  return {
    date: formatDate(addMonths(join, 12 * n)),
    days: daysForAnniversary(n),
    // 발생한 날부터 1년간 = 다음 주년 전날
    expires: formatDate(addDays(addMonths(join, 12 * (n + 1)), -1)),
    kind: "annual",
  };
}

export function calcAnnualLeave(
  input: AnnualLeaveInput
): { ok: true; result: AnnualLeaveResult } | { ok: false; error: "INVALID_INPUT" } {
  const join = parseDate(input.joinDate);
  const asOf = parseDate(input.asOfDate);
  if (!join || !asOf || daysBetween(join, asOf) < 0) {
    return { ok: false, error: "INVALID_INPUT" };
  }
  // 100년을 넘는 근속은 입력 실수로 본다
  if (daysBetween(join, asOf) > 366 * 100) {
    return { ok: false, error: "INVALID_INPUT" };
  }

  const granted: LeaveGrant[] = [];
  let index = 1;
  let next = grantAt(join, index);
  while (daysBetween(parseDate(next.date)!, asOf) >= 0) {
    granted.push(next);
    index += 1;
    next = grantAt(join, index);
  }

  const annualCount = granted.filter((g) => g.kind === "annual").length;
  const monthlyCount = granted.filter((g) => g.kind === "monthly").length;
  const activeGrants = granted.filter(
    (g) => daysBetween(asOf, parseDate(g.expires)!) >= 0
  );

  return {
    ok: true,
    result: {
      completedYears: annualCount,
      completedMonths: monthlyCount,
      availableDays: activeGrants.reduce((s, g) => s + g.days, 0),
      activeGrants,
      totalGranted: granted.reduce((s, g) => s + g.days, 0),
      next,
    },
  };
}

/**
 * 미사용 연차수당 = 1일 통상임금 × 남은 일수.
 * 1일 통상임금은 월 통상임금 ÷ 209시간 × 1일 소정근로시간(기본 8시간)으로 환산한다.
 * 주 40시간이 아닌 근로자는 월 소정근로시간이 달라 이 환산이 맞지 않는다.
 */
export function calcUnusedLeavePay(
  monthlyOrdinaryWage: number,
  unusedDays: number,
  dailyHours = 8
): { hourly: number; daily: number; pay: number } | null {
  if (
    !Number.isFinite(monthlyOrdinaryWage) ||
    monthlyOrdinaryWage <= 0 ||
    !Number.isFinite(unusedDays) ||
    unusedDays < 0 ||
    !Number.isFinite(dailyHours) ||
    dailyHours <= 0
  ) {
    return null;
  }
  const hourly = monthlyOrdinaryWage / MONTHLY_STANDARD_HOURS;
  const daily = hourly * dailyHours;
  return {
    hourly: Math.round(hourly),
    daily: Math.round(daily),
    pay: Math.round(daily * unusedDays),
  };
}
