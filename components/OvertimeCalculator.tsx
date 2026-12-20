"use client";

import { useState } from "react";
import { MoneyField, ResultCard, parseMoney } from "./fields";
import { formatWon } from "@/lib/date";
import { MONTHLY_STANDARD_HOURS, calcOvertime, hourlyFromMonthly } from "@/lib/overtime";

type WageMode = "monthly" | "hourly";

function Toggle<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <fieldset className="mb-5">
      <legend className="mb-1.5 font-bold">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}
            className={`rounded-xl border px-4 py-2 text-sm font-bold transition-colors ${
              value === o.value
                ? "border-accent bg-accent/10 text-accent-strong"
                : "border-border-soft bg-card text-muted"
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export default function OvertimeCalculator() {
  const [mode, setMode] = useState<WageMode>("monthly");
  const [wage, setWage] = useState(""); // 월급: 만원 / 시급: 원
  const [overtime, setOvertime] = useState("");
  const [night, setNight] = useState("");
  const [holiday, setHoliday] = useState("");
  const [size, setSize] = useState<"five" | "small">("five");

  const wageNum = parseMoney(wage);
  const hourly =
    wageNum === null || wageNum <= 0
      ? 0
      : mode === "monthly"
        ? hourlyFromMonthly(wageNum * 10_000)
        : Math.round(wageNum);

  const hours = {
    overtime: parseMoney(overtime) ?? 0,
    night: parseMoney(night) ?? 0,
    holiday: parseMoney(holiday) ?? 0,
  };
  const anyHours = hours.overtime + hours.night + hours.holiday > 0;

  const r =
    hourly > 0 && anyHours
      ? calcOvertime({
          hourly,
          overtimeHours: hours.overtime,
          nightHours: hours.night,
          holidayHours: hours.holiday,
          fivePlus: size === "five",
        })
      : null;

  return (
    <section className="rounded-2xl border border-border-soft bg-card p-5 shadow-sm">
      <Toggle
        label="임금 기준"
        value={mode}
        onChange={(v) => {
          setMode(v);
          setWage("");
        }}
        options={[
          { value: "monthly", label: "월급(통상임금)" },
          { value: "hourly", label: "시급" },
        ]}
      />
      <MoneyField
        label={mode === "monthly" ? "월 통상임금" : "통상시급"}
        hint="세전 · 기본급과 고정수당"
        unit={mode === "monthly" ? "만원" : "원"}
        value={wage}
        onChange={setWage}
        placeholder={mode === "monthly" ? "예: 300" : "예: 10320"}
      />
      {mode === "monthly" && hourly > 0 && (
        <p className="-mt-3 mb-5 text-sm text-muted">
          통상시급 {formatWon(hourly)} (월 ÷ {MONTHLY_STANDARD_HOURS}시간, 주 40시간 기준)
        </p>
      )}

      <div className="grid grid-cols-3 gap-3">
        <MoneyField label="연장" hint="휴일 제외" unit="시간" value={overtime} onChange={setOvertime} placeholder="예: 10" />
        <MoneyField label="야간" hint="22~06시" unit="시간" value={night} onChange={setNight} placeholder="예: 4" />
        <MoneyField label="휴일" hint="하루치" unit="시간" value={holiday} onChange={setHoliday} placeholder="예: 8" />
      </div>
      <p className="-mt-2 mb-5 text-sm text-muted">
        밤 10시 이후 연장근로는 <b>연장</b>과 <b>야간</b>에 모두 넣으세요. 휴일근로는 8시간을
        넘는 부분이 2배라서, 휴일이 여러 날이면 하루씩 나눠 계산해야 정확합니다.
      </p>

      <Toggle
        label="사업장 규모"
        value={size}
        onChange={setSize}
        options={[
          { value: "five", label: "상시 5명 이상" },
          { value: "small", label: "5명 미만" },
        ]}
      />

      {!r && <p className="text-sm text-muted">임금과 일한 시간을 넣으면 바로 계산됩니다.</p>}

      {r && (
        <ResultCard title="이번에 받을 수당 (세전)">
          <p className="text-3xl font-extrabold text-accent-strong">{formatWon(r.total)}</p>
          <p className="mt-1 text-sm text-muted">그중 가산분 {formatWon(r.premiumTotal)}</p>
          <dl className="mt-3 space-y-1.5 text-[15px]">
            <div className="flex justify-between gap-3">
              <dt>연장근로수당 ({size === "five" ? "1.5배" : "1배"})</dt>
              <dd className="font-bold">{formatWon(r.overtimePay)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt>휴일근로수당 ({size === "five" ? "8시간까지 1.5배 · 초과 2배" : "1배"})</dt>
              <dd className="font-bold">{formatWon(r.holidayPay)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt>야간 가산 ({size === "five" ? "0.5배" : "없음"})</dt>
              <dd className="font-bold">{formatWon(r.nightPremium)}</dd>
            </div>
          </dl>
          <p className="mt-4 border-t border-border-soft pt-4 text-sm leading-relaxed text-muted">
            {size === "five"
              ? "근로기준법 제56조의 최소 기준입니다. 회사 규정이 더 많이 주면 그 기준을 따릅니다. 월급제라면 소정근로시간 안의 야간근로는 기본 임금이 월급에 이미 들어 있어 가산분만 더해집니다."
              : "5명 미만 사업장은 제56조 가산이 적용되지 않아 일한 시간만큼의 통상임금만 계산했습니다. 근로계약서나 취업규칙에 가산을 정해 두었다면 그 약정을 따릅니다."}{" "}
            소득세와 4대보험이 공제되기 전 금액입니다.
          </p>
        </ResultCard>
      )}
    </section>
  );
}
