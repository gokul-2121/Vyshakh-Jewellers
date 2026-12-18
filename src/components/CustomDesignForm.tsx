"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Upload } from "lucide-react";

export function CustomDesignForm() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [jewelleryType, setJewelleryType] = useState("Bridal Choker / Mala");
  const [metal, setMetal] = useState<"gold" | "silver">("gold");
  const [purity, setPurity] = useState("22K (916)");
  const [budget, setBudget] = useState("");
  const [description, setDescription] = useState("");
  const [preferredContact, setPreferredContact] = useState<"whatsapp" | "phone" | "email">("whatsapp");
  const [file, setFile] = useState<File | null>(null);
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);
    try {
      const fd = new FormData();
      fd.append("customer_name", name);
      fd.append("customer_phone", phone);
      fd.append("customer_email", email);
      fd.append("jewellery_type", jewelleryType);
      fd.append("preferred_metal", metal);
      fd.append("preferred_purity", purity);
      fd.append("estimated_budget", budget);
      fd.append("design_description", description);
      fd.append("preferred_contact", preferredContact);
      fd.append("consent_given", String(consent));
      if (file) fd.append("reference_image", file);

      const res = await fetch("/api/enquiries/custom-design", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setResult({ type: "err", text: data.error || "Could not submit request." });
      } else {
        setResult({
          type: "ok",
          text: "Your custom design brief has been received. Our master craftsmen will reach out to schedule a design consultation.",
        });
        setName("");
        setPhone("");
        setEmail("");
        setBudget("");
        setDescription("");
        setFile(null);
      }
    } catch {
      setResult({ type: "err", text: "Network error. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="border border-[#A67C32]/40 bg-[#FFF8EF] p-6 sm:p-8 space-y-5"
    >
      <h2 className="font-[family-name:var(--font-cormorant)] text-3xl font-semibold text-[#650D16]">
        Request a Custom Design Consultation
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs uppercase tracking-wider text-[#291811]/80 mb-1">
            Your Name *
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

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs uppercase tracking-wider text-[#291811]/80 mb-1">
            Jewellery Type
          </label>
          <select
            value={jewelleryType}
            onChange={(e) => setJewelleryType(e.target.value)}
            className="w-full border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2.5 text-sm"
          >
            <option>Bridal Choker / Mala</option>
            <option>Gold Ring / Wedding Band</option>
            <option>Gold Bangles / Bracelet</option>
            <option>Earrings / Jhumkas</option>
            <option>Custom Pendant</option>
            <option>Silver Ornament</option>
          </select>
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider text-[#291811]/80 mb-1">
            Preferred Metal
          </label>
          <select
            value={metal}
            onChange={(e) => {
              const v = e.target.value as "gold" | "silver";
              setMetal(v);
              setPurity(v === "gold" ? "22K (916)" : "925 Sterling");
            }}
            className="w-full border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2.5 text-sm"
          >
            <option value="gold">Gold</option>
            <option value="silver">Silver</option>
          </select>
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider text-[#291811]/80 mb-1">
            Purity
          </label>
          <input
            type="text"
            required
            value={purity}
            onChange={(e) => setPurity(e.target.value)}
            className="w-full border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2.5 text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs uppercase tracking-wider text-[#291811]/80 mb-1">
            Estimated Budget (Optional)
          </label>
          <input
            type="text"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            placeholder="e.g. ₹1,50,000 – ₹2,50,000"
            className="w-full border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs uppercase tracking-wider text-[#291811]/80 mb-1">
            Preferred Contact Method
          </label>
          <select
            value={preferredContact}
            onChange={(e) =>
              setPreferredContact(e.target.value as "whatsapp" | "phone" | "email")
            }
            className="w-full border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2.5 text-sm"
          >
            <option value="whatsapp">WhatsApp</option>
            <option value="phone">Phone Call</option>
            <option value="email">Email</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs uppercase tracking-wider text-[#291811]/80 mb-1">
          Describe Your Desired Design *
        </label>
        <textarea
          rows={4}
          required
          minLength={10}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Share motifs, weight range, gemstone preferences, or heirloom inspiration..."
          className="w-full border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2.5 text-sm"
        />
      </div>

      <div>
        <label className="block text-xs uppercase tracking-wider text-[#291811]/80 mb-1">
          Upload Reference Photograph (Optional, max 5MB)
        </label>
        <label className="flex items-center gap-2 border border-dashed border-[#A67C32]/50 bg-[#F2DDC3]/25 px-4 py-3 text-xs cursor-pointer">
          <Upload className="h-4 w-4 text-[#650D16]" />
          <span>{file ? file.name : "Upload sketch or reference image"}</span>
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
          I consent to Vyshakh Jewellers storing my design brief and reference image privately in accordance with the{" "}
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

      <button
        type="submit"
        disabled={submitting}
        className="w-full bg-[#650D16] py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#FFF8EF] hover:bg-[#38090D] disabled:opacity-60"
      >
        {submitting ? "Submitting..." : "Submit Custom Design Request"}
      </button>
    </form>
  );
}
