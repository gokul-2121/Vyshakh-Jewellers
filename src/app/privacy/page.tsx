import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy & Data Protection",
  description:
    "How Vyshakh Jewellers collects, protects, and manages customer enquiry, appointment, and repair tracking information.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 space-y-6">
      <h1 className="font-[family-name:var(--font-cormorant)] text-4xl font-semibold text-[#650D16]">
        Privacy Policy &amp; Customer Data Protection
      </h1>
      <p className="text-sm text-[#291811]/85 leading-relaxed">
        Vyshakh Jewellers (Puthenparakkal Building, M C Road, Cross Junction, Thiruvalla, Kerala – 689101) respects your privacy. We do not require you to create an account to browse our jewellery collections, use our price calculator, or submit an enquiry.
      </p>
      <div className="space-y-4 text-sm text-[#291811]/85 leading-relaxed">
        <section>
          <h2 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold text-[#650D16]">
            1. Information We Collect
          </h2>
          <p>
            When you submit a product enquiry, service request, custom design brief, or appointment booking with your explicit consent, we collect your name, phone number, optional email address, and any jewellery details or reference images you choose to share.
          </p>
        </section>
        <section>
          <h2 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold text-[#650D16]">
            2. Private Storage &amp; Security
          </h2>
          <p>
            Customer-uploaded photographs (such as repair items or custom design sketches) are stored in private, access-controlled storage accessible only to authorised Vyshakh Jewellers staff. Repair tracking requires both your unique job reference and the last 4 digits of your registered mobile number.
          </p>
        </section>
        <section>
          <h2 className="font-[family-name:var(--font-cormorant)] text-2xl font-semibold text-[#650D16]">
            3. Data Retention &amp; Deletion
          </h2>
          <p>
            You may request correction or deletion of your enquiry or appointment records at any time by emailing{" "}
            <a href="mailto:info@vyshakhjewellers.com" className="underline text-[#650D16]">
              info@vyshakhjewellers.com
            </a>{" "}
            or calling +91 469 2604236.
          </p>
        </section>
      </div>
    </div>
  );
}
