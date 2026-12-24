import type { Metadata } from "next";
import CalcGuides from "@/components/CalcGuides";
import NextStep from "@/components/NextStep";
import RelatedTools from "@/components/RelatedTools";
import Link from "@/components/AppLink";
import OvertimeCalculator from "@/components/OvertimeCalculator";
import AdSlot from "@/components/AdSlot";
import CalcNotes from "@/components/CalcNotes";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { jsonLdScript } from "@/lib/json-ld";
import { formatWon } from "@/lib/date";
import { MONTHLY_STANDARD_HOURS, calcOvertime, hourlyFromMonthly } from "@/lib/overtime";

export const metadata: Metadata = {
  title: "야간수당·연장근로수당 계산기 — 휴일근로수당까지 한 번에",
  description:
    "월급이나 시급과 일한 시간을 넣으면 근로기준법 제56조 기준 연장근로수당(1.5배), 야간 가산(0.5배), 휴일근로수당(8시간까지 1.5배·초과 2배)을 계산합니다. 5인 미만 사업장 기준도 함께 확인하세요.",
  alternates: { canonical: "/calc/overtime" },
};

// 풀이 예시는 엔진으로 계산한다 — 손으로 쓴 숫자는 규칙이 바뀌면 혼자 낡는다.
const EX1 = calcOvertime({ hourly: 10_320, overtimeHours: 10, nightHours: 4, holidayHours: 10, fivePlus: true });
const EX2_HOURLY = hourlyFromMonthly(3_000_000);
const EX2 = calcOvertime({ hourly: EX2_HOURLY, overtimeHours: 12, nightHours: 0, holidayHours: 0, fivePlus: true });
const EX3 = calcOvertime({ hourly: 10_320, overtimeHours: 10, nightHours: 4, holidayHours: 10, fivePlus: false });

const faq = [
  {
    q: "연장근로수당은 어떻게 계산하나요?",
    a: `통상시급 × 1.5 × 연장근로 시간입니다. 월급제라면 기본급과 고정수당을 더한 월 통상임금을 ${MONTHLY_STANDARD_HOURS}시간으로 나눠 통상시급을 구합니다. 주 40시간 근무 기준이며, 근무시간이 다르면 나누는 시간도 달라집니다.`,
  },
  {
    q: "밤 10시 넘어서 야근하면 몇 배를 받나요?",
    a: "2배입니다. 연장근로로 1.5배가 붙고, 오후 10시부터 다음 날 오전 6시 사이라 야간 가산 0.5배가 더해집니다. 이 계산기에서는 그 시간을 연장과 야간에 모두 넣으면 됩니다.",
  },
  {
    q: "휴일에 10시간 일하면 수당이 얼마인가요?",
    a: "8시간까지는 통상시급의 1.5배, 8시간을 넘는 2시간은 2배입니다. 시급 10,320원이면 8시간분 123,840원과 2시간분 41,280원을 더해 165,120원입니다. 월급제이고 그날이 유급휴일이면 월급에 이미 들어 있는 그날 몫은 따로 받습니다.",
  },
  {
    q: "직원이 5명이 안 되는 회사도 가산수당을 받나요?",
    a: "법으로는 받지 못합니다. 상시 4명 이하 사업장에 적용되는 근로기준법 규정은 시행령 별표 1에 정해져 있는데, 가산수당을 정한 제56조는 들어 있지 않습니다. 다만 일한 시간만큼의 임금은 당연히 받아야 하고, 계약서나 취업규칙에 가산을 정해 두었다면 그 약정을 따릅니다.",
  },
  {
    q: "포괄임금제라 야근수당이 없다고 합니다.",
    a: "포괄임금으로 미리 준 금액이 실제 일한 시간으로 계산한 법정 수당보다 적으면 그 차액을 청구할 수 있습니다. 이 계산기로 법정 수당을 먼저 구해 보고, 계약서에 포함된 시간과 금액을 비교해 보세요.",
  },
];

export default function OvertimePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FAQPage",
        mainEntity: faq.map(({ q, a }) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: a },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "야간·연장·휴일수당 계산기" },
        ],
      },
    ],
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(jsonLd) }}
      />
      <h1 className="mb-2 text-2xl font-extrabold">야간·연장·휴일수당 계산기</h1>
      <p className="mb-6 text-muted">
        월급이나 시급, 그리고 이번 달에 더 일한 시간을 넣으면 연장근로수당과 야간 가산,
        휴일근로수당이 얼마인지 나눠서 보여 드립니다.
      </p>
      <OvertimeCalculator />

      <AdSlot slot="overtime-below-tool" />

      <NextStep calc="/calc/overtime" />

      <section className="mt-10 space-y-4 text-[15px] leading-relaxed">
        <h2 className="text-xl font-bold">몇 배를 더 받나</h2>
        <p>
          근로기준법 제56조는 세 가지 근로에 통상임금의 일정 비율을 더해 주라고 정합니다.
          법이 정한 것은 최소 기준이라, 회사가 더 많이 주기로 했다면 그쪽이 우선합니다.
        </p>
        <div className="overflow-x-auto rounded-xl border border-border-soft">
          <table className="w-full text-left text-[15px]">
            <thead className="bg-border-soft/40">
              <tr>
                <th className="px-4 py-2 font-bold">근로</th>
                <th className="px-4 py-2 font-bold">가산</th>
                <th className="px-4 py-2 font-bold">받는 배수</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-border-soft">
                <th className="px-4 py-2 font-bold">연장근로</th>
                <td className="px-4 py-2">50%</td>
                <td className="px-4 py-2">1.5배</td>
              </tr>
              <tr className="border-t border-border-soft">
                <th className="px-4 py-2 font-bold">휴일 8시간까지</th>
                <td className="px-4 py-2">50%</td>
                <td className="px-4 py-2">1.5배</td>
              </tr>
              <tr className="border-t border-border-soft">
                <th className="px-4 py-2 font-bold">휴일 8시간 초과</th>
                <td className="px-4 py-2">100%</td>
                <td className="px-4 py-2">2배</td>
              </tr>
              <tr className="border-t border-border-soft">
                <th className="px-4 py-2 font-bold">야간 (22~06시)</th>
                <td className="px-4 py-2">50%</td>
                <td className="px-4 py-2">다른 배수에 0.5배 추가</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-sm text-muted">
          근로기준법 제56조 제1항~제3항 기준. 상시 5명 이상 사업장에 적용됩니다.
        </p>

        <h2 className="mt-8 text-xl font-bold">야간은 겹쳐서 붙습니다</h2>
        <p>
          야간 가산은 다른 근로와 따로 떨어진 시간이 아니라, 그 시간대에 붙는 웃돈입니다.
          밤 11시까지 야근했다면 오후 10시부터 11시까지의 1시간은 연장근로이면서 야간근로라
          1.5배에 0.5배가 더해져 2배가 됩니다. 휴일에 밤까지 일했다면 휴일 배수에 0.5배가
          더해집니다.
        </p>
        <p>
          처음부터 밤에 일하기로 한 근무자는 그 시간의 기본 임금이 월급에 이미 들어 있습니다.
          그래서 소정근로시간 안의 야간근로는 가산분 0.5배만 더 받습니다. 이 계산기의 야간
          칸이 가산분만 계산하는 이유입니다.
        </p>

        <h2 className="mt-8 text-xl font-bold">통상시급부터 맞아야 합니다</h2>
        <p>
          모든 수당은 통상시급에서 시작합니다. 월급제라면 기본급만이 아니라 매달 정기적으로
          받는 고정수당까지 더한 금액을 {MONTHLY_STANDARD_HOURS}시간으로 나눕니다. 이 시간은
          주 40시간과 유급 주휴 8시간을 한 달로 환산한 값입니다(근로기준법 시행령 제6조).
          어떤 수당이 통상임금에 들어가는지 헷갈리면 아래 통상임금 가이드를 먼저 보세요.
        </p>

        <AdSlot slot="calc-mid" />

        <h2 className="mt-8 text-xl font-bold">자주 묻는 질문</h2>
        <dl className="space-y-4">
          {faq.map(({ q, a }) => (
            <div
              key={q}
              className="rounded-xl border border-border-soft bg-card p-4 shadow-sm"
            >
              <dt className="font-bold">
                <span className="text-accent">Q.</span> {q}
              </dt>
              <dd className="mt-2 text-muted">{a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <CalcNotes
        updated="2026-12-20"
        basis={[
          {
            law: "근로기준법 제56조 제1항",
            detail: "연장근로에는 통상임금의 100분의 50 이상을 가산해 지급해야 합니다.",
          },
          {
            law: "근로기준법 제56조 제2항",
            detail:
              "휴일근로에는 8시간 이내는 통상임금의 100분의 50, 8시간을 초과한 부분은 100분의 100 이상을 가산합니다.",
          },
          {
            law: "근로기준법 제56조 제3항",
            detail:
              "오후 10시부터 다음 날 오전 6시 사이의 야간근로에는 통상임금의 100분의 50 이상을 가산합니다.",
          },
          {
            law: "근로기준법 시행령 제6조 제2항",
            detail:
              "월급의 시간급은 월급을 월 통상임금 산정 기준시간 수로 나눈 금액입니다. 기준시간은 1주 소정근로시간과 유급 처리되는 시간을 합해 1년 평균 주 수를 곱하고 12로 나눈 값으로, 주 40시간이면 209시간입니다.",
          },
          {
            law: "근로기준법 제11조 · 시행령 제7조 별표 1",
            detail:
              "상시 4명 이하 사업장에 적용되는 제4장 규정은 제54조, 제55조 제1항, 제63조입니다(2026년 12월 7일 개정 별표 기준). 제56조는 적용되지 않습니다.",
          },
        ]}
        note="휴일근로는 하루 단위로 8시간을 넘는지 봅니다. 휴일이 여러 날이면 하루씩 계산해 더하세요. 연장근로 시간에는 휴일근로를 넣지 않습니다. 보상휴가제(제57조)로 수당 대신 휴가를 받는 경우는 계산하지 않습니다."
        examples={[
          {
            title: "시급 10,320원 · 연장 10시간 · 야간 4시간 · 휴일 10시간 (5인 이상)",
            steps: [
              `연장 = 10,320 × 1.5 × 10 = ${formatWon(EX1.overtimePay)}`,
              `휴일 = 10,320 × (1.5 × 8 + 2 × 2) = ${formatWon(EX1.holidayPay)}`,
              `야간 가산 = 10,320 × 0.5 × 4 = ${formatWon(EX1.nightPremium)}`,
            ],
            result: `수당 합계 ${formatWon(EX1.total)} (세전)`,
          },
          {
            title: "월 통상임금 300만원 · 연장 12시간",
            steps: [
              `통상시급 = 3,000,000 ÷ ${MONTHLY_STANDARD_HOURS} = ${formatWon(EX2_HOURLY)}`,
              `연장 = ${formatWon(EX2_HOURLY)} × 1.5 × 12`,
            ],
            result: `연장근로수당 ${formatWon(EX2.overtimePay)} (세전)`,
          },
          {
            title: "같은 시간을 5인 미만 사업장에서 일했다면",
            steps: [
              `연장 = 10,320 × 10 = ${formatWon(EX3.overtimePay)}`,
              `휴일 = 10,320 × 10 = ${formatWon(EX3.holidayPay)}`,
              "야간 가산 = 없음",
            ],
            result: `합계 ${formatWon(EX3.total)} — 가산분 ${formatWon(EX1.total - EX3.total)}이 빠집니다`,
          },
        ]}
        pitfalls={[
          {
            heading: "통상시급을 기본급만으로 나누면 적게 나옵니다",
            body:
              "매달 고정으로 받는 직책수당·자격수당 같은 것도 통상임금입니다. 기본급만 209시간으로 나누면 모든 수당이 실제보다 작게 계산됩니다.",
          },
          {
            heading: "휴일 8시간 초과분을 1.5배로 계산하는 실수",
            body:
              "휴일근로는 8시간을 넘는 순간부터 2배입니다. 휴일 10시간을 모두 1.5배로 계산하면 시급 1만원 기준 1만원이 덜 나옵니다.",
          },
          {
            heading: "직원 수는 아르바이트까지 셉니다",
            body:
              "상시 근로자 수는 한 달 동안 사용한 근로자의 연인원을 가동 일수로 나눠 셉니다(시행령 제7조의2). 단시간 아르바이트도 포함되므로 정규직이 4명이어도 5명 이상 사업장일 수 있습니다.",
          },
        ]}
        sources={[
          {
            label: "근로기준법 제56조 (국가법령정보센터)",
            href: "https://www.law.go.kr/법령/근로기준법/제56조",
          },
          {
            label: "근로기준법 시행령 제6조·제7조·별표 1 (국가법령정보센터)",
            href: "https://www.law.go.kr/법령/근로기준법시행령/제6조",
          },
        ]}
      />

      <section className="mt-10 rounded-2xl border border-border-soft bg-card p-5">
        <h2 className="mb-3 font-bold">함께 확인하세요</h2>
        <ul className="space-y-2 text-[15px]">
          <li>
            <Link href="/guide/ordinary-wage" className="text-accent underline-offset-4 hover:underline">
              통상임금에 들어가는 수당 가이드 →
            </Link>
          </li>
          <li>
            <Link href="/guide/inclusive-wage" className="text-accent underline-offset-4 hover:underline">
              포괄임금제와 야근수당 가이드 →
            </Link>
          </li>
          <li>
            <Link href="/calc/hourly" className="text-accent underline-offset-4 hover:underline">
              시급·주휴수당 계산기 →
            </Link>
          </li>
        </ul>
      </section>
      <CalcGuides calcHref="/calc/overtime" />
      <RelatedTools calc="/calc/overtime" />
    </div>
  );
}
