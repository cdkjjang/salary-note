"use client";

import { useEffect, useState } from "react";
import { DateField, MoneyField, ResultCard, parseMoney } from "./fields";
import { formatDate, formatWon, today } from "@/lib/date";
import { calcAnnualLeave, calcUnusedLeavePay } from "@/lib/annual-leave";

function koDate(s: string): string {
  const [y, m, d] = s.split("-").map(Number);
  return `${y}년 ${m}월 ${d}일`;
}

export default function AnnualLeaveCalculator() {
  const [join, setJoin] = useState("");
  const [asOf, setAsOf] = useState("");
  const [wage, setWage] = useState(""); // 만원
  const [unused, setUnused] = useState(""); // 일

  // 오늘 날짜를 렌더 중에 넣으면 빌드 시점과 조회 시점이 어긋나 hydration 오류가 난다.
  // 화면이 뜬 뒤에 채운다.
  useEffect(() => {
    setAsOf((v) => (v === "" ? formatDate(today()) : v));
  }, []);

  const outcome =
    join !== "" && asOf !== "" ? calcAnnualLeave({ joinDate: join, asOfDate: asOf }) : null;

  const wageMan = parseMoney(wage);
  const unusedDays = parseMoney(unused);
  const pay =
    wageMan !== null && wageMan > 0 && unusedDays !== null
      ? calcUnusedLeavePay(wageMan * 10_000, unusedDays)
      : null;

  return (
    <section className="rounded-2xl border border-border-soft bg-card p-5 shadow-sm">
      <div className="grid grid-cols-2 gap-3">
        <DateField label="입사일" value={join} onChange={setJoin} />
        <DateField label="기준일" value={asOf} onChange={setAsOf} />
      </div>
      <p className="-mt-1 mb-4 text-sm text-muted">
        기준일에 재직 중이라고 보고, 그날까지 생긴 연차를 셉니다. 기본값은 오늘입니다.
      </p>

      {!outcome && (
        <p className="text-sm text-muted">입사일을 넣으면 바로 계산됩니다.</p>
      )}

      {outcome && !outcome.ok && (
        <p className="rounded-lg bg-accent/10 p-3 text-sm text-accent-strong">
          기준일이 입사일보다 앞서 있습니다. 날짜를 다시 확인해 주세요.
        </p>
      )}

      {outcome && outcome.ok && (
        <ResultCard title="입사일 기준 연차">
          <p className="text-3xl font-extrabold text-accent-strong">
            {outcome.result.availableDays}일
          </p>
          <p className="mt-1 text-sm text-muted">
            기준일에 쓸 수 있는 법정 연차 (이미 쓴 날은 빼지 않은 수)
          </p>
          <dl className="mt-3 space-y-1.5 text-[15px]">
            <div className="flex justify-between gap-3">
              <dt>근속</dt>
              <dd className="font-bold">
                {outcome.result.completedYears >= 1
                  ? `만 ${outcome.result.completedYears}년`
                  : `1년 미만 (${outcome.result.completedMonths}개월 채움)`}
              </dd>
            </div>
            {outcome.result.activeGrants.length > 0 && (
              <div className="flex justify-between gap-3">
                <dt>사용 기한</dt>
                <dd className="font-bold">
                  {koDate(outcome.result.activeGrants[0].expires)}까지
                </dd>
              </div>
            )}
            <div className="flex justify-between gap-3">
              <dt>다음 발생</dt>
              <dd className="text-right font-bold">
                {koDate(outcome.result.next.date)} · {outcome.result.next.days}일
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt>입사 후 발생한 연차 합계</dt>
              <dd className="font-bold">{outcome.result.totalGranted}일</dd>
            </div>
          </dl>
          <p className="mt-4 border-t border-border-soft pt-4 text-sm leading-relaxed text-muted">
            매달 개근하고 매년 80% 이상 출근했다고 보고 계산합니다. 상시 근로자 5명 이상
            사업장에서 주 15시간 이상 일하는 경우에 적용되며, 회사가 회계연도(1월 1일)
            기준으로 연차를 주면 재직 중 일수는 이와 다를 수 있습니다.
          </p>
        </ResultCard>
      )}

      <div className="mt-6 border-t border-border-soft pt-5">
        <p className="mb-3 font-bold">남은 연차를 수당으로 받으면 (선택)</p>
        <div className="grid grid-cols-2 gap-3">
          <MoneyField
            label="월 통상임금"
            hint="세전"
            unit="만원"
            value={wage}
            onChange={setWage}
            placeholder="예: 300"
          />
          <MoneyField
            label="남은 연차"
            unit="일"
            value={unused}
            onChange={setUnused}
            placeholder="예: 5"
          />
        </div>
        {pay && (
          <ResultCard title="미사용 연차수당 (세전)">
            <p className="text-3xl font-extrabold text-accent-strong">{formatWon(pay.pay)}</p>
            <dl className="mt-3 space-y-1.5 text-[15px]">
              <div className="flex justify-between">
                <dt>통상시급 (월 ÷ 209시간)</dt>
                <dd className="font-bold">{formatWon(pay.hourly)}</dd>
              </div>
              <div className="flex justify-between">
                <dt>1일 통상임금 (8시간)</dt>
                <dd className="font-bold">{formatWon(pay.daily)}</dd>
              </div>
            </dl>
            <p className="mt-4 border-t border-border-soft pt-4 text-sm leading-relaxed text-muted">
              주 40시간·하루 8시간 근무를 기준으로 환산한 값입니다. 회사 취업규칙이
              평균임금으로 정했거나 근로시간이 다르면 금액이 달라지고, 소득세와
              4대보험이 공제됩니다.
            </p>
          </ResultCard>
        )}
      </div>
    </section>
  );
}
