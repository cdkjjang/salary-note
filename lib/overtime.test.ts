import { describe, expect, it } from "vitest";
import {
  HOLIDAY_BASE_HOURS,
  MONTHLY_STANDARD_HOURS,
  PREMIUM,
  calcOvertime,
  hourlyFromMonthly,
} from "./overtime";

describe("가산률 고정 (근로기준법 제56조)", () => {
  it("연장·야간 50%, 휴일 8시간까지 50% · 초과 100%", () => {
    expect(PREMIUM).toEqual({ overtime: 0.5, holidayWithin8: 0.5, holidayOver8: 1.0, night: 0.5 });
    expect(HOLIDAY_BASE_HOURS).toBe(8);
    expect(MONTHLY_STANDARD_HOURS).toBe(209);
  });
});

describe("hourlyFromMonthly", () => {
  it("월 300만원 ÷ 209시간", () => {
    expect(hourlyFromMonthly(3_000_000)).toBe(14_354);
  });
  it("0이나 음수는 0", () => {
    expect(hourlyFromMonthly(0)).toBe(0);
    expect(hourlyFromMonthly(-1)).toBe(0);
  });
});

describe("calcOvertime — 5인 이상", () => {
  it("시급 10,320원 · 연장 10 · 야간 4 · 휴일 10시간", () => {
    const r = calcOvertime({
      hourly: 10_320,
      overtimeHours: 10,
      nightHours: 4,
      holidayHours: 10,
      fivePlus: true,
    });
    expect(r.overtimePay).toBe(154_800); // 10,320 × 1.5 × 10
    expect(r.holidayPay).toBe(165_120); // 10,320 × (1.5 × 8 + 2 × 2)
    expect(r.nightPremium).toBe(20_640); // 10,320 × 0.5 × 4
    expect(r.total).toBe(340_560);
    expect(r.premiumTotal).toBe(51_600 + 61_920 + 20_640);
  });

  it("휴일 8시간 이하는 전부 1.5배", () => {
    const r = calcOvertime({ hourly: 10_000, overtimeHours: 0, nightHours: 0, holidayHours: 8, fivePlus: true });
    expect(r.holidayPay).toBe(120_000);
  });

  it("밤 10시 이후 연장은 연장 1.5배 + 야간 0.5배 = 2배", () => {
    const r = calcOvertime({ hourly: 10_000, overtimeHours: 2, nightHours: 2, holidayHours: 0, fivePlus: true });
    expect(r.total).toBe(40_000);
  });
});

describe("calcOvertime — 5인 미만 (제56조 미적용)", () => {
  it("가산 없이 일한 시간만큼 1배, 야간 가산 0", () => {
    const r = calcOvertime({
      hourly: 10_320,
      overtimeHours: 10,
      nightHours: 4,
      holidayHours: 10,
      fivePlus: false,
    });
    expect(r.overtimePay).toBe(103_200);
    expect(r.holidayPay).toBe(103_200);
    expect(r.nightPremium).toBe(0);
    expect(r.premiumTotal).toBe(0);
  });
});

describe("잘못된 입력", () => {
  it("음수·NaN 시간은 0으로", () => {
    const r = calcOvertime({ hourly: 10_000, overtimeHours: -3, nightHours: NaN, holidayHours: 0, fivePlus: true });
    expect(r.total).toBe(0);
  });
});
