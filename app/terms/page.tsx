import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "이용약관·면책조항",
  description: `${SITE_NAME}의 이용약관과 면책조항입니다.`,
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <div className="space-y-6 text-[15px] leading-relaxed">
      <h1 className="text-2xl font-extrabold">이용약관·면책조항</h1>
      <p className="text-sm text-muted">시행일: 2026-07-19</p>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">1. 서비스의 성격</h2>
        <p>
          {SITE_NAME}는 급여·4대보험·퇴직금·최저임금과 관련된 계산기와 정보
          콘텐츠를 무료로 제공하는 서비스입니다. 회원가입 없이 누구나 이용할 수
          있습니다.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">2. 정보의 한계 (면책조항)</h2>
        <p>
          본 사이트의 계산 결과와 콘텐츠는 공개된 법령·공공기관 고시를 정리한
          <strong> 일반적인 참고 정보이며, 세무·노무 자문이 아닙니다</strong>. 매월
          실제 원천징수액은 근로소득 간이세액표에 따라 다를 수 있고, 요율·상한은
          매년 바뀌며, 각종 세액공제와 상여 비중에 따라 실제 금액은 달라집니다.
        </p>
        <p>
          운영자는 정보의 정확성을 위해 노력하지만, 본 사이트의 정보를 근거로 한
          의사결정의 결과에 대해 법적 책임을 지지 않습니다. 정확한 4대보험료는 각
          공단, 세금은 국세청 홈택스에서 확인하시기 바랍니다.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">3. 광고 게재</h2>
        <p>
          본 사이트는 Google 애드센스 등 광고와 쿠팡 파트너스 제휴 광고를 게재할 수 있으며, 광고 수익으로
          무료 서비스를 유지합니다. 광고 내용은 광고주가 제공하는 것으로, 본
          사이트가 해당 상품·서비스를 보증하지 않습니다.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">4. 저작권</h2>
        <p>
          본 사이트의 콘텐츠(글, 계산 로직, 디자인)의 저작권은 운영자에게
          있습니다. 출처를 밝힌 인용·링크는 자유롭게 하실 수 있으나, 전체
          복제·상업적 무단 이용은 금지됩니다.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">5. 문의</h2>
        <p>
          약관·서비스 관련 문의는{" "}
          <a href="mailto:lifebanjang1004@naver.com" className="text-accent underline-offset-4 hover:underline">
            lifebanjang1004@naver.com
          </a>
          으로 보내주세요. 관련 문서:{" "}
          <Link href="/privacy" className="text-accent underline-offset-4 hover:underline">
            개인정보처리방침
          </Link>
        </p>
      </section>
    </div>
  );
}
