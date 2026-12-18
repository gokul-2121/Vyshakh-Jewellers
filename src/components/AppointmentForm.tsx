"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

export function AppointmentForm({
  defaultType = "showroom_visit",
}: {
  defaultType?: string;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [apptType, setApptType] = useState(defaultType);
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("10:30 AM – 12:00 PM");
  const [notes, setNotes] = useState("");
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setResult(null);

    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: name,
          customer_phone: phone,
          customer_email: email,
          appointment_type: apptType,
          preferred_date: date,
          preferred_time_slot: timeSlot,
          notes,
          consent_given: consent,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setResult({ type: "err", text: data.error || "Booking failed." });
      } else {
        setResult({
          type: "ok",
          text: "Your appointment request has been received. Our showroom team will confirm your slot shortly.",
        });
        setName("");
        setPhone("");
        setEmail("");
        setNotes("");
      }
    } catch {
      setResult({ type: "err", text: "Network error. Please call or WhatsApp us." });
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
        Book an Appointment or Send an Enquiry
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs uppercase tracking-wider text-[#291811]/80 mb-1">
            Full Name *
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
            Email Address (Optional)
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
            Purpose of Visit *
          </label>
          <select
            value={apptType}
            onChange={(e) => setApptType(e.target.value)}
            className="w-full border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2.5 text-sm"
          >
            <option value="showroom_visit">General Showroom Visit</option>
            <option value="bridal_consultation">Bridal Jewellery Consultation</option>
            <option value="custom_design">Custom Jewellery Design</option>
            <option value="repair_assessment">Repair / Restoration Assessment</option>
            <option value="old_gold_exchange">Old Gold Exchange Evaluation</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs uppercase tracking-wider text-[#291811]/80 mb-1">
            Preferred Date *
          </label>
          <input
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs uppercase tracking-wider text-[#291811]/80 mb-1">
            Preferred Time Slot *
          </label>
          <select
            value={timeSlot}
            onChange={(e) => setTimeSlot(e.target.value)}
            className="w-full border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2.5 text-sm"
          >
            <option>9:30 AM – 11:00 AM</option>
            <option>10:30 AM – 12:00 PM</option>
            <option>12:00 PM – 2:00 PM</option>
            <option>2:30 PM – 4:30 PM</option>
            <option>4:30 PM – 6:30 PM</option>
            <option>6:30 PM – 7:45 PM</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs uppercase tracking-wider text-[#291811]/80 mb-1">
          Notes / Specific Ornaments of Interest
        </label>
        <textarea
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="w-full border border-[#A67C32]/40 bg-[#FFF8EF] px-3 py-2.5 text-sm"
        />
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
          I consent to Vyshakh Jewellers contacting me regarding this appointment in accordance with our{" "}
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
        {submitting ? "Booking..." : "Request Appointment"}
      </button>
    </form>
  );
}
