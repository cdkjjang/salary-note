import type { Metadata } from "next";
import CalcGuides from "@/components/CalcGuides";
import NextStep from "@/components/NextStep";
import RelatedTools from "@/components/RelatedTools";
import Link from "@/components/AppLink";
import AnnualLeaveCalculator from "@/components/AnnualLeaveCalculator";
import AdSlot from "@/components/AdSlot";
import CalcNotes from "@/components/CalcNotes";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { jsonLdScript } from "@/lib/json-ld";
import { BASE_DAYS, MAX_DAYS, daysForAnniversary } from "@/lib/annual-leave";

export const metadata: Metadata = {
  title: "연차 계산기 — 입사일로 내 연차 일수·연차수당 계산",
  description:
    "입사일을 넣으면 근로기준법 제60조 기준으로 지금 쓸 수 있는 연차 일수, 사용 기한, 다음 발생일을 계산합니다. 남은 연차를 수당으로 받을 때의 금액도 함께 확인하세요.",
  alternates: { canonical: "/calc/annual-leave" },
};

// 근속별 일수 표 — 엔진에서 뽑는다. 손으로 적으면 본문과 계산이 어긋날 수 있다.
const TABLE_ROWS: { label: string; n: number }[] = [
  { label: "1~2년", n: 1 },
  { label: "3~4년", n: 3 },
  { label: "5~6년", n: 5 },
  { label: "7~8년", n: 7 },
  { label: "9~10년", n: 9 },
  { label: "15~16년", n: 15 },
  { label: "21년 이상", n: 21 },
];

const faq = [
  {
    q: "입사 1년이 안 됐는데 연차가 있나요?",
    a: "있습니다. 계속근로기간이 1년 미만이면 1개월을 개근할 때마다 1일씩, 최대 11일이 생깁니다. 이 연차는 입사 후 1년이 끝나는 날까지 쓸 수 있고, 그때까지 쓰지 못하면 소멸합니다.",
  },
  {
    q: "딱 1년만 일하고 그만두면 연차수당은 며칠분인가요?",
    a: "최대 11일분입니다. 15일의 연차는 1년의 근로를 마친 다음 날에도 근로관계가 있어야 생깁니다. 1년에 하루를 더 일하고 퇴직하면 15일이 더해져 최대 26일분을 청구할 수 있습니다. 고용노동부가 2021년 12월 16일에 바꾼 행정해석입니다.",
  },
  {
    q: "회사는 1월 1일 기준으로 연차를 주는데 계산 결과와 다릅니다.",
    a: "회계연도 기준으로 일괄 부여하는 회사는 재직 중 일수가 입사일 기준과 다르게 보일 수 있습니다. 다만 근로자에게 불리하면 안 되므로, 퇴직할 때 회계연도 기준으로 받은 총 일수가 입사일 기준보다 적으면 그 차이를 수당으로 정산받아야 합니다.",
  },
  {
    q: "육아휴직 기간도 출근한 것으로 보나요?",
    a: "네. 업무상 부상·질병으로 쉰 기간, 출산전후휴가, 육아휴직 기간은 출근한 것으로 봅니다. 육아기·임신기 근로시간 단축으로 줄어든 시간도 같습니다. 그래서 육아휴직을 다녀와도 출근율 80%를 계산할 때 불리해지지 않습니다.",
  },
  {
    q: "연차수당은 어떻게 계산하나요?",
    a: "남은 연차 일수에 1일 통상임금을 곱합니다. 월급제라면 월 통상임금을 209시간으로 나눈 통상시급에 하루 근로시간 8시간을 곱한 값이 1일 통상임금입니다. 취업규칙이 평균임금으로 정한 회사는 평균임금으로 계산합니다.",
  },
];

export default function AnnualLeavePage() {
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
          { "@type": "ListItem", position: 2, name: "연차 계산기" },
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
      <h1 className="mb-2 text-2xl font-extrabold">연차 계산기</h1>
      <p className="mb-6 text-muted">
        입사일만 넣으면 지금 쓸 수 있는 연차가 며칠인지, 언제까지 써야 하는지,
        다음 연차가 언제 생기는지 알려 드립니다. 남은 연차의 수당도 함께 계산할 수 있습니다.
      </p>
      <AnnualLeaveCalculator />

      <AdSlot slot="annual-leave-below-tool" />

      <NextStep calc="/calc/annual-leave" />

      <section className="mt-10 space-y-4 text-[15px] leading-relaxed">
        <h2 className="text-xl font-bold">연차는 며칠이나 생기나</h2>
        <p>
          근로기준법 제60조는 연차를 두 단계로 나눕니다. 입사 후 1년이 되기 전에는
          1개월을 개근할 때마다 1일씩 생기고, 1년간 80% 이상 출근하면 {BASE_DAYS}일이
          한꺼번에 생깁니다. 3년 이상 일하면 최초 1년을 넘는 근속 2년마다 1일이 더해지고,
          {" "}{MAX_DAYS}일에서 멈춥니다.
        </p>
        <div className="overflow-x-auto rounded-xl border border-border-soft">
          <table className="w-full text-left text-[15px]">
            <thead className="bg-border-soft/40">
              <tr>
                <th className="px-4 py-2 font-bold">근속 (입사일 기준)</th>
                <th className="px-4 py-2 font-bold">그해 생기는 연차</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-border-soft">
                <th className="px-4 py-2 font-bold">1년 미만</th>
                <td className="px-4 py-2">1개월 개근마다 1일 (최대 11일)</td>
              </tr>
              {TABLE_ROWS.map(({ label, n }) => (
                <tr key={label} className="border-t border-border-soft">
                  <th className="px-4 py-2 font-bold">{label}</th>
                  <td className="px-4 py-2">{daysForAnniversary(n)}일</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-sm text-muted">
          근로기준법 제60조 제1항·제2항·제4항 기준. 1~2년은 입사 1주년과 2주년에 각각
          생기는 일수입니다.
        </p>

        <h2 className="mt-8 text-xl font-bold">언제까지 써야 하나</h2>
        <p>
          연차는 생긴 날부터 1년 동안 쓸 수 있고, 쓰지 않으면 소멸합니다. 1년 미만
          기간에 매달 생긴 연차는 조금 다릅니다. 생긴 달과 관계없이 입사 후 1년이
          끝나는 날에 한꺼번에 사라집니다. 그래서 입사 1주년 전날에는 최대 11일이
          남아 있고, 다음 날에는 그 11일이 사라지면서 {BASE_DAYS}일이 새로 생깁니다.
        </p>
        <p>
          소멸한 연차는 원칙적으로 미사용 연차수당으로 보상받습니다. 다만 회사가 법에
          정한 연차사용촉진 절차를 제대로 밟았다면 수당 지급 의무가 없어집니다.
        </p>

        <h2 className="mt-8 text-xl font-bold">2027년 6월 10일부터 달라지는 것</h2>
        <p>
          2026년 6월 9일 개정된 근로기준법 제60조가 2027년 6월 10일부터 시행됩니다.
          연차를 대통령령으로 정하는 시간 단위로 나눠 청구할 수 있다는 내용이 법에
          들어가고, 연차를 청구하거나 썼다는 이유로 해고나 불리한 처우를 하지 못한다는
          조항이 새로 생깁니다. 연차가 생기는 일수는 바뀌지 않습니다.
        </p>

        {/* 두 번째 광고 자리 — 해설 끝, 자주 묻는 질문 앞 */}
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
        updated="2026-12-16"
        basis={[
          {
            law: "근로기준법 제60조 제1항·제2항",
            detail:
              "1년간 80% 이상 출근한 근로자에게 15일, 계속근로기간이 1년 미만이거나 1년간 80% 미만 출근한 근로자에게는 1개월 개근 시 1일의 유급휴가를 줍니다.",
          },
          {
            law: "근로기준법 제60조 제4항",
            detail:
              "3년 이상 계속 근로한 근로자에게는 최초 1년을 초과하는 계속근로연수 매 2년에 1일을 더합니다. 가산휴가를 포함한 총 일수는 25일이 한도입니다.",
          },
          {
            law: "근로기준법 제60조 (소멸)",
            detail:
              "연차는 1년간 행사하지 않으면 소멸합니다. 1년 미만 근로자의 월 단위 연차는 최초 1년의 근로가 끝날 때까지입니다. 사용자의 귀책사유로 쓰지 못한 경우는 예외입니다. 현행 제7항이며, 2027년 6월 10일 시행 개정법에서는 제8항으로 옮겨집니다.",
          },
          {
            law: "근로기준법 제11조 · 제18조 제3항",
            detail:
              "근로기준법은 상시 5명 이상 사업장에 적용됩니다. 4주를 평균해 1주 소정근로시간이 15시간 미만인 근로자에게는 제60조가 적용되지 않습니다.",
          },
          {
            law: "고용노동부 행정해석 (2021.12.16 변경)",
            detail:
              "15일의 연차는 1년의 근로를 마친 다음 날 근로관계가 있어야 발생합니다. 이 계산기는 기준일에 재직 중이라고 보고, 입사 1주년이 되는 날부터 15일을 셉니다.",
          },
        ]}
        note="출근율은 입력받지 않습니다. 결근으로 개근하지 못한 달이 있거나 1년 출근율이 80%에 못 미치면 실제 일수는 결과보다 적습니다. 회사 규정이 법보다 유리하면 회사 규정이 우선합니다."
        examples={[
          {
            title: "2025년 3월 10일 입사 · 기준일 2026년 12월 16일",
            steps: [
              "입사 1주년 = 2026-03-10 → 15일 발생",
              "1년 미만 기간의 11일은 2026-03-09에 소멸",
              "15일의 사용 기한 = 다음 주년 전날 2027-03-09",
              "다음 발생 = 2027-03-10 (2주년) 15일",
            ],
            result: "지금 쓸 수 있는 연차 15일 · 입사 후 발생 합계 26일",
          },
          {
            title: "2026년 9월 1일 입사 · 기준일 2026년 12월 16일",
            steps: [
              "10월 1일, 11월 1일, 12월 1일에 1일씩 발생",
              "사용 기한 = 입사 후 1년이 끝나는 2027-08-31",
              "다음 발생 = 2027-01-01 1일",
            ],
            result: "지금 쓸 수 있는 연차 3일",
          },
          {
            title: "월 통상임금 300만원 · 남은 연차 5일의 수당",
            steps: [
              "통상시급 = 3,000,000 ÷ 209 = 14,354원",
              "1일 통상임금 = 통상시급 × 8시간 = 114,833원",
              "연차수당 = 1일 통상임금 × 5일",
            ],
            result: "미사용 연차수당 574,163원 (세전)",
          },
        ]}
        pitfalls={[
          {
            heading: "365일만 채우고 퇴직하면 15일이 생기지 않습니다",
            body:
              "1년 계약직이 계약 만료로 그만두면 받을 수 있는 연차수당은 1년 미만 기간의 최대 11일분입니다. 15일은 하루를 더 일해 입사 1주년이 되는 날에도 근로관계가 있어야 생깁니다.",
          },
          {
            heading: "1년 미만 연차는 한꺼번에 사라집니다",
            body:
              "11개월째에 생긴 1일도 한 달 뒤 입사 1주년 전날이면 소멸합니다. 생긴 날부터 1년이 아니라는 점을 놓치기 쉽습니다.",
          },
          {
            heading: "회계연도 기준 회사는 퇴직할 때 다시 계산해야 합니다",
            body:
              "1월 1일에 일괄 부여하는 회사에서 퇴직한다면, 입사일 기준으로 계산한 총 일수와 실제로 받은 총 일수를 비교해 보세요. 모자라면 그 차이를 수당으로 받을 수 있습니다.",
          },
          {
            heading: "연차사용촉진을 받았다면 수당이 없을 수 있습니다",
            body:
              "회사가 사용 기한 6개월 전을 기준으로 10일 이내에 서면으로 사용 시기를 정하라고 요구하고, 근로자가 정하지 않자 회사가 시기를 지정해 서면으로 통보했다면 미사용 수당 의무가 면제됩니다. 메일 한 통의 권고는 이 절차가 아닙니다.",
          },
        ]}
        sources={[
          {
            label: "근로기준법 제60조 (국가법령정보센터)",
            href: "https://www.law.go.kr/법령/근로기준법/제60조",
          },
          {
            label: "고용노동부 보도자료 — 연차유급휴가 행정해석 변경 (2021.12.16)",
            href: "https://www.moel.go.kr/news/enews/report/enewsView.do?news_seq=13052",
          },
        ]}
      />

      <section className="mt-10 rounded-2xl border border-border-soft bg-card p-5">
        <h2 className="mb-3 font-bold">함께 확인하세요</h2>
        <ul className="space-y-2 text-[15px]">
          <li>
            <Link href="/calc/severance" className="text-accent underline-offset-4 hover:underline">
              퇴직금 계산기 →
            </Link>
          </li>
          <li>
            <Link href="/guide/annual-leave-allowance" className="text-accent underline-offset-4 hover:underline">
              연차수당과 연차촉진제 가이드 →
            </Link>
          </li>
        </ul>
      </section>
      <CalcGuides calcHref="/calc/annual-leave" />
      <RelatedTools calc="/calc/annual-leave" />
    </div>
  );
}
