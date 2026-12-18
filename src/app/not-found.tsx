import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-24 text-center space-y-6">
      <p className="font-[family-name:var(--font-cinzel)] text-xs uppercase tracking-[0.28em] text-[#A67C32]">
        Vyshakh Jewellers • Thiruvalla
      </p>
      <h1 className="font-[family-name:var(--font-cormorant)] text-4xl sm:text-5xl font-semibold text-[#650D16]">
        Page Not Found
      </h1>
      <p className="text-sm text-[#291811]/80 max-w-md mx-auto">
        The page you requested could not be found. Explore our gold and silver collections or check today&apos;s Kerala gold rates.
      </p>
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Link
          href="/"
          className="bg-[#650D16] px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#FFF8EF] hover:bg-[#38090D]"
        >
          Return Home
        </Link>
        <Link
          href="/collections"
          className="border border-[#650D16] px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#650D16] hover:bg-[#650D16] hover:text-[#FFF8EF]"
        >
          Explore Collections
        </Link>
        <Link
          href="/gold-rates"
          className="border border-[#A67C32] px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#650D16] hover:border-[#650D16]"
        >
          Today&apos;s Gold Rates
        </Link>
      </div>
    </section>
  );
}
