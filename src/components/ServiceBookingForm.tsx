"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, MessageCircle, Upload } from "lucide-react";
import { JEWELLERY_SERVICES } from "@/lib/constants";
import { buildWhatsAppUrl } from "@/lib/security";

export function ServiceBookingForm({
  whatsappNumber = "916238907889",
  defaultService = "",
}: {
  whatsappNumber?: string;
  defaultService?: string;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [serviceType, setServiceType] = useState(
    defaultService || JEWELLERY_SERVICES[0].title
  );
  const [jewelleryType, setJewelleryType] = useState("Gold Necklace / Mala");
  const [description, setDescription] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);

    try {
      const fd = new FormData();
      fd.append("customer_name", name);
      fd.append("customer_phone", phone);
      fd.append("customer_email", email);
      fd.append("service_type", serviceType);
      fd.append("jewellery_type", jewelleryType);
      fd.append("issue_description", description);
      if (preferredDate) fd.append("preferred_date", preferredDate);
      fd.append("consent_given", String(consent));
      if (file) fd.append("image", file);

      const res = await fetch("/api/enquiries/service", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setResult({ type: "err", text: data.error || "Submission failed." });
      } else {
        setResult({
          type: "ok",
          text: "Service enquiry received! Our Thiruvalla workshop team will review your request and confirm an assessment appointment.",
        });
        setName("");
        setPhone("");
        setEmail("");
        setDescription("");
        setFile(null);
      }
    } catch {
      setResult({
        type: "err",
        text: "Network error. Please reach us directly via WhatsApp.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const waLink = buildWhatsAppUrl(
    whatsappNumber,
    `Hello Vyshakh Jewellers, I would like to enquire about ${serviceType} for my ${jewelleryType}.`
  );

  return (
    <form
      onSubmit={handleSubmit}
      className="border border-[#A67C32]/40 bg-[#FFF8EF] p-6 sm:p-8 space-y-5"
    >
      <div>
        <h3 className="font-[family-name:var(--font-cormorant)] text-2xl sm:text-3xl font-semibold text-[#650D16]">
          Book a Repair or Service Assessment
        </h3>
        <p className="mt-1 text-xs text-[#291811]/75">
          All repair timelines and cost estimates are confirmed after physical inspection by our master craftsmen.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs uppercase tracking-wider text-[#291811]/80 mb-1">
            Customer Name *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs uppercase tracking-wider text-[#291811]/80 mb-1">
            Mobile Number *
          </label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2.5 text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs uppercase tracking-wider text-[#291811]/80 mb-1">
            Service Type *
          </label>
          <select
            value={serviceType}
            onChange={(e) => setServiceType(e.target.value)}
            className="w-full border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2.5 text-sm"
          >
            {JEWELLERY_SERVICES.map((s) => (
              <option key={s.slug} value={s.title}>
                {s.title}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs uppercase tracking-wider text-[#291811]/80 mb-1">
            Jewellery Type *
          </label>
          <select
            value={jewelleryType}
            onChange={(e) => setJewelleryType(e.target.value)}
            className="w-full border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2.5 text-sm"
          >
            <option>Gold Ring / Wedding Band</option>
            <option>Gold Chain / Necklace / Mala</option>
            <option>Gold Bangle / Bracelet</option>
            <option>Gold Earrings / Jhumka</option>
            <option>Silver Ornament / Anklet</option>
            <option>Gemstone Jewellery</option>
            <option>Other Ornament</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs uppercase tracking-wider text-[#291811]/80 mb-1">
            Email (Optional)
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs uppercase tracking-wider text-[#291811]/80 mb-1">
            Preferred Appointment Date
          </label>
          <input
            type="date"
            value={preferredDate}
            onChange={(e) => setPreferredDate(e.target.value)}
            className="w-full border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2.5 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs uppercase tracking-wider text-[#291811]/80 mb-1">
          Description of Issue or Requirement *
        </label>
        <textarea
          rows={3}
          required
          minLength={10}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe the repair, resizing, or restoration needed..."
          className="w-full border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2.5 text-sm"
        />
      </div>

      <div>
        <label className="block text-xs uppercase tracking-wider text-[#291811]/80 mb-1">
          Optional Jewellery Photograph (JPG/PNG/WebP, max 5MB — stored privately)
        </label>
        <label className="flex items-center gap-2 border border-dashed border-[#A67C32]/50 bg-[#F2DDC3]/25 px-4 py-3 text-xs text-[#291811]/80 cursor-pointer hover:border-[#650D16]">
          <Upload className="h-4 w-4 text-[#650D16]" />
          <span>{file ? file.name : "Choose photo to upload"}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="hidden"
          />
        </label>
      </div>

      <label className="flex items-start gap-2 text-xs text-[#291811]/80">
        <input
          type="checkbox"
          required
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 accent-[#650D16]"
        />
        <span>
          I consent to Vyshakh Jewellers storing my enquiry and uploaded photo privately for service assessment in line with our{" "}
          <Link href="/privacy" className="underline text-[#650D16]">
            Privacy Policy
          </Link>
          .
        </span>
      </label>

      {result && (
        <div
          className={`p-3 text-xs flex items-center gap-2 ${
            result.type === "ok"
              ? "bg-emerald-50 text-emerald-900 border border-emerald-200"
              : "bg-red-50 text-red-900 border border-red-200"
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{result.text}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="flex-1 bg-[#650D16] py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#FFF8EF] hover:bg-[#38090D] disabled:opacity-60"
        >
          {submitting ? "Submitting..." : "Submit Service Enquiry"}
        </button>
        <a
          href={waLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 border border-[#650D16] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[#650D16] hover:bg-[#650D16] hover:text-[#FFF8EF]"
        >
          <MessageCircle className="h-4 w-4" />
          <span>WhatsApp Service Desk</span>
        </a>
      </div>
    </form>
  );
}
