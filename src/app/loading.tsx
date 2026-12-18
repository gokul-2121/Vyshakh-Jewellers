import Image from "next/image";

export default function Loading() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 py-16 bg-[#FFF8EF]">
      <div className="relative h-16 w-16 overflow-hidden rounded-full border-2 border-[#D4AF37] bg-[#38090D] shadow-md animate-pulse">
        <Image
          src="/images/vj-emblem-circle.png"
          alt="Loading Vyshakh Jewellers"
          fill
          sizes="64px"
          className="object-cover"
        />
      </div>
      <p className="mt-4 font-[family-name:var(--font-cinzel)] text-xs uppercase tracking-[0.28em] text-[#A67C32]">
        Vyshakh Jewellers
      </p>
    </div>
  );
}
