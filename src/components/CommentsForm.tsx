"use client";

import { useState, type FormEvent } from "react";

const ACADEMY_WHATSAPP = "919494447457";

type Status = "idle" | "sent" | "error";

export function CommentsForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const data = new FormData(e.currentTarget);
    const name = String(data.get("senderName") ?? "").trim();
    const qualification = String(data.get("qualification") ?? "").trim();
    const place = String(data.get("place") ?? "").trim();
    const contact = String(data.get("contact") ?? "").trim();
    const message = String(data.get("comment") ?? "").trim();

    if (!name || !qualification || !place || !contact) {
      setError("Please fill all required fields. / దయచేసి అన్ని అవసరమైన ఫీల్డ్‌లు నింపండి.");
      setStatus("error");
      return;
    }

    const digits = contact.replace(/\D/g, "");
    if (digits.length < 10) {
      setError("Enter a valid contact number. / సరైన కాంటాక్ట్ నంబర్ ఇవ్వండి.");
      setStatus("error");
      return;
    }

    const lines = [
      "GEMS Academy — Your Comments",
      "",
      `Sender Name: ${name}`,
      `Qualification: ${qualification}`,
      `Place of residence: ${place}`,
      `Contact no: ${contact}`,
    ];
    if (message) lines.push("", `Message: ${message}`);

    const url = `https://wa.me/${ACADEMY_WHATSAPP}?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(url, "_blank", "noopener,noreferrer");
    setStatus("sent");
    e.currentTarget.reset();
  }

  return (
    <form className="mt-4 space-y-4" onSubmit={onSubmit} noValidate>
      <Field
        name="senderName"
        labelEn="Sender Name"
        labelTe="పంపినవారి పేరు"
        placeholder="Your full name"
        required
      />
      <Field
        name="qualification"
        labelEn="Qualification"
        labelTe="అర్హత"
        placeholder="e.g. B.Ed / Degree / Parent"
        required
      />
      <Field
        name="place"
        labelEn="Place of residence"
        labelTe="నివాస స్థలం"
        placeholder="Town / District"
        required
      />
      <Field
        name="contact"
        labelEn="Contact no"
        labelTe="కాంటాక్ట్ నంబర్"
        placeholder="10-digit mobile number"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        required
      />

      <label className="block text-sm font-medium text-[#0d355f]">
        Your message · మీ సందేశం
        <span className="ml-1 font-normal text-[#6a8098]">(optional)</span>
        <textarea
          name="comment"
          rows={4}
          className="mt-1 w-full rounded-xl border border-[#c5d8e8] bg-white px-3 py-2 text-base text-[#1a2a3a] outline-none focus:border-[#1e7a3a]"
          placeholder="Type here… / ఇక్కడ టైప్ చేయండి…"
        />
      </label>

      {status === "error" && error ? (
        <p className="rounded-lg bg-[#b01e2e]/10 px-3 py-2 text-sm text-[#b01e2e]" role="alert">
          {error}
        </p>
      ) : null}

      {status === "sent" ? (
        <p className="rounded-lg bg-[#1e7a3a]/10 px-3 py-2 text-sm text-[#1e7a3a]" role="status">
          Thank you. WhatsApp will open so you can send your details to GEMS.
          <span className="font-telugu mt-1 block">
            ధన్యవాదాలు. మీ వివరాలు GEMS కి పంపడానికి WhatsApp తెరుచుకుంటుంది.
          </span>
        </p>
      ) : null}

      <button
        type="submit"
        className="rounded-full bg-[#1e7a3a] px-6 py-3 font-display text-base font-extrabold tracking-wide text-white shadow-md transition-transform hover:-translate-y-0.5"
      >
        Send · పంపండి
      </button>
    </form>
  );
}

function Field({
  name,
  labelEn,
  labelTe,
  placeholder,
  type = "text",
  inputMode,
  autoComplete,
  required,
}: {
  name: string;
  labelEn: string;
  labelTe: string;
  placeholder: string;
  type?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  autoComplete?: string;
  required?: boolean;
}) {
  return (
    <label className="block text-sm font-medium text-[#0d355f]">
      {labelEn}
      {required ? <span className="text-[#b01e2e]"> *</span> : null}
      <span className="font-telugu ml-2 font-normal text-[#4a6a8a]">{labelTe}</span>
      <input
        name={name}
        type={type}
        inputMode={inputMode}
        autoComplete={autoComplete}
        required={required}
        placeholder={placeholder}
        className="mt-1 w-full rounded-xl border border-[#c5d8e8] bg-white px-3 py-2.5 text-base text-[#1a2a3a] outline-none focus:border-[#1e7a3a]"
      />
    </label>
  );
}
