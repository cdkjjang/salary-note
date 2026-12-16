import { describe, expect, it } from "vitest";
import {
  BASE_DAYS,
  MAX_DAYS,
  MAX_MONTHLY_DAYS,
  MONTHLY_STANDARD_HOURS,
  calcAnnualLeave,
  calcUnusedLeavePay,
  daysForAnniversary,
} from "./annual-leave";

function run(joinDate: string, asOfDate: string) {
  const out = calcAnnualLeave({ joinDate, asOfDate });
  if (!out.ok) throw new Error("invalid");
  return out.result;
}

describe("법정 기준값 (근로기준법 제60조) — 리터럴 고정", () => {
  it("15일 · 25일 한도 · 1년 미만 최대 11일 · 209시간", () => {
    expect(BASE_DAYS).toBe(15);
    expect(MAX_DAYS).toBe(25);
    expect(MAX_MONTHLY_DAYS).toBe(11);
    expect(MONTHLY_STANDARD_HOURS).toBe(209);
  });

  it("주년별 일수 — 3년부터 2년마다 1일, 21년에 25일로 멈춘다", () => {
    const table = [1, 2, 3, 4, 5, 6, 10, 20, 21, 22, 30].map(daysForAnniversary);
    expect(table).toEqual([15, 15, 16, 16, 17, 17, 19, 24, 25, 25, 25]);
    expect(daysForAnniversary(0)).toBe(0);
  });
});

describe("1년 미만 — 1개월 개근 시 1일", () => {
  it("입사 당일과 한 달 전날에는 0일", () => {
    expect(run("2026-01-01", "2026-01-01").availableDays).toBe(0);
    expect(run("2026-01-01", "2026-01-31").availableDays).toBe(0);
  });

  it("한 달을 마친 다음 날 1일이 생긴다", () => {
    const r = run("2026-01-01", "2026-02-01");
    expect(r.availableDays).toBe(1);
    expect(r.activeGrants[0]).toEqual({
      date: "2026-02-01",
      days: 1,
      expires: "2026-12-31",
      kind: "monthly",
    });
  });

  it("11개월을 채우면 11일, 12개월째 전날까지 11일에서 멈춘다", () => {
    expect(run("2026-01-01", "2026-12-01").availableDays).toBe(11);
    expect(run("2026-01-01", "2026-12-31").availableDays).toBe(11);
  });

  it("다음 발생일을 알려 준다", () => {
    expect(run("2026-03-15", "2026-06-20").next).toMatchObject({
      date: "2026-07-15",
      days: 1,
      kind: "monthly",
    });
  });
});

describe("1년 이상 — 주년마다 발생", () => {
  it("1주년 당일: 15일이 생기고 월 단위 11일은 전날 소멸했다", () => {
    const r = run("2026-01-01", "2027-01-01");
    expect(r.completedYears).toBe(1);
    expect(r.availableDays).toBe(15);
    expect(r.totalGranted).toBe(26); // 11 + 15 — 366일째 근로관계가 있으면 최대 26일
    expect(r.activeGrants).toEqual([
      { date: "2027-01-01", days: 15, expires: "2027-12-31", kind: "annual" },
    ]);
  });

  it("365일만 채운 날(1주년 전날)에는 15일이 아직 없다", () => {
    const r = run("2026-01-01", "2026-12-31");
    expect(r.completedYears).toBe(0);
    expect(r.totalGranted).toBe(11);
  });

  it("3주년에 16일, 다음은 4주년 16일", () => {
    const r = run("2023-09-04", "2026-12-16");
    expect(r.completedYears).toBe(3);
    expect(r.availableDays).toBe(16);
    expect(r.next).toMatchObject({ date: "2027-09-04", days: 16 });
    expect(r.totalGranted).toBe(11 + 15 + 15 + 16);
  });

  it("21년 이상은 25일에서 멈춘다", () => {
    expect(run("2000-05-01", "2026-12-16").availableDays).toBe(25);
  });

  it("윤일 입사 — 평년에는 2월 28일에 발생한다", () => {
    const r = run("2024-02-29", "2025-02-28");
    expect(r.completedYears).toBe(1);
    expect(r.activeGrants[0].date).toBe("2025-02-28");
  });
});

describe("입력 오류", () => {
  it("기준일이 입사일보다 앞서거나 형식이 틀리면 거른다", () => {
    expect(calcAnnualLeave({ joinDate: "2026-05-01", asOfDate: "2026-04-30" }).ok).toBe(false);
    expect(calcAnnualLeave({ joinDate: "2026-02-30", asOfDate: "2026-04-30" }).ok).toBe(false);
    expect(calcAnnualLeave({ joinDate: "", asOfDate: "2026-04-30" }).ok).toBe(false);
  });
});

describe("미사용 연차수당", () => {
  it("월 통상임금 313.5만원 · 5일 → 시급 15,000원 · 1일 12만원 · 60만원", () => {
    expect(calcUnusedLeavePay(3_135_000, 5)).toEqual({
      hourly: 15_000,
      daily: 120_000,
      pay: 600_000,
    });
  });

  it("0일이면 0원, 잘못된 값은 null", () => {
    expect(calcUnusedLeavePay(3_000_000, 0)?.pay).toBe(0);
    expect(calcUnusedLeavePay(0, 5)).toBeNull();
    expect(calcUnusedLeavePay(3_000_000, -1)).toBeNull();
  });
});
