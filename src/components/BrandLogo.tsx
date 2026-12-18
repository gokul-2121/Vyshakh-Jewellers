"use client";

import React from "react";
import Image from "next/image";

interface BrandLogoProps {
  variant?: "desktop" | "mobile" | "footer" | "emblem";
  className?: string;
}

export function BrandLogo({ variant = "desktop", className = "" }: BrandLogoProps) {
  if (variant === "emblem") {
    return (
      <div
        className={`relative inline-block overflow-hidden border-2 border-[#D4AF37] bg-[#F2DDC3] shadow-lg select-none ${className}`}
      >
        <Image
          src="/images/vyshakh-emblem.jpg"
          alt="Vyshakh Jewellers Official Emblem — VJ Monogram and Weighing Scale"
          width={360}
          height={360}
          className="block h-auto w-full object-cover"
        />
      </div>
    );
  }

  const sizePx =
    variant === "footer" ? 54 : variant === "mobile" ? 40 : 48;
  const isLightText = variant === "footer";

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      {/* Circular Medallion from the official VJ Emblem */}
      <div
        style={{ width: sizePx, height: sizePx }}
        className="relative shrink-0 overflow-hidden rounded-full border border-[#D4AF37] bg-[#38090D] shadow-sm"
      >
        <Image
          src="/images/vj-emblem-circle.png"
          alt="Vyshakh Jewellers VJ Emblem"
          fill
          sizes={`${sizePx * 2}px`}
          className="object-cover"
        />
      </div>

      <div className="flex flex-col leading-none">
        <div className="relative inline-flex items-baseline">
          <span
            className={`font-[family-name:var(--font-cinzel)] font-semibold tracking-[0.14em] uppercase ${
              variant === "mobile" ? "text-sm" : "text-lg md:text-xl"
            } ${isLightText ? "text-[#F2DDC3]" : "text-[#650D16]"}`}
          >
            VYSHAK
          </span>
          {/* Final H with subtle four-point sparkle */}
          <span className="relative inline-block">
            <span
              className={`font-[family-name:var(--font-cinzel)] font-semibold tracking-[0.14em] uppercase ${
                variant === "mobile" ? "text-sm" : "text-lg md:text-xl"
              } ${isLightText ? "text-[#F2DDC3]" : "text-[#650D16]"}`}
            >
              H
            </span>
            <svg
              viewBox="0 0 24 24"
              className="vj-final-h-sparkle pointer-events-none absolute -top-2 -right-2.5 h-3.5 w-3.5 text-[#D4AF37]"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M12 0 L14.4 9.6 L24 12 L14.4 14.4 L12 24 L9.6 14.4 L0 12 L9.6 9.6 Z" />
            </svg>
          </span>
        </div>
        <span
          className={`mt-0.5 font-[family-name:var(--font-jost)] uppercase tracking-[0.28em] ${
            variant === "mobile" ? "text-[8px]" : "text-[10px]"
          } ${isLightText ? "text-[#D4AF37]" : "text-[#A67C32]"}`}
        >
          Jewellers • Thiruvalla
        </span>
      </div>
    </div>
  );
}
