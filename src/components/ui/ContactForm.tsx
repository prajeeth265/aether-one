"use client";

import { useState } from "react";
import { ArrowUpRight, CheckCircle2, Loader2 } from "lucide-react";
import MagneticButton from "./MagneticButton";

type Interest =
  | "private-allocation"
  | "acoustic-demo"
  | "press-media"
  | "partnership";

interface FormState {
  name: string;
  email: string;
  interest: Interest;
  message: string;
}

const INITIAL: FormState = {
  name: "",
  email: "",
  interest: "private-allocation",
  message: "",
};

export default function ContactForm() {
  const [form, setForm] = useState<FormState>(INITIAL);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [serverError, setServerError] = useState("");
  const [receipt, setReceipt] = useState<{
    referenceId: string;
    message: string;
  } | null>(null);

  const validateClient = () => {
    const next: Record<string, string> = {};
    if (form.name.trim().length < 2) {
      next.name = "Please enter your name (at least 2 characters).";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = "Please enter a valid email address.";
    }
    if (form.message.trim().length < 10) {
      next.message = "Please include at least 10 characters in your note.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError("");
    if (!validateClient()) return;

    setStatus("submitting");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (!res.ok || !data.ok) {
        if (data.fieldErrors) setErrors(data.fieldErrors);
        setServerError(data.error ?? "Something went wrong. Please retry.");
        setStatus("error");
        return;
      }

      setReceipt({
        referenceId: data.referenceId,
        message: data.message,
      });
      setStatus("success");
      setForm(INITIAL);
      setErrors({});
    } catch {
      setServerError("Network error. Please check your connection and retry.");
      setStatus("error");
    }
  };

  if (status === "success" && receipt) {
    return (
      <div className="rounded-3xl border border-[#00e5ff]/30 bg-[#080c14]/75 p-8 backdrop-blur-2xl">
        <div className="flex items-center gap-3 text-[#00e5ff]">
          <CheckCircle2 className="h-6 w-6 shrink-0" />
          <span className="text-[11px] font-semibold tracking-[0.26em] uppercase">
            Request Confirmed
          </span>
        </div>
        <h3 className="mt-4 text-2xl font-light text-white">
          Welcome to the Aether One Queue.
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-zinc-400">
          {receipt.message}
        </p>
        <div className="mt-6 flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 font-mono text-xs text-zinc-200">
          <span className="text-zinc-500">REFERENCE ID</span>
          <span className="tracking-widest text-[#00e5ff]">{receipt.referenceId}</span>
        </div>
        <button
          type="button"
          onClick={() => {
            setStatus("idle");
            setReceipt(null);
          }}
          className="mt-6 text-[11px] tracking-[0.22em] text-zinc-400 uppercase underline underline-offset-4 transition-colors hover:text-white cursor-pointer"
        >
          Send another inquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-3xl border border-white/12 bg-[#090c13]/72 p-6 sm:p-8 backdrop-blur-2xl shadow-[0_24px_80px_rgba(0,0,0,0.6)]"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="mb-2 block text-[10px] font-medium tracking-[0.22em] text-zinc-400 uppercase"
          >
            Full Name
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            value={form.name}
            onChange={(e) => {
              setForm({ ...form, name: e.target.value });
              if (errors.name) setErrors({ ...errors, name: "" });
            }}
            placeholder="Alex Rivera"
            className={`w-full rounded-xl border bg-white/[0.04] px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none transition-colors focus:bg-white/[0.07] ${
              errors.name
                ? "border-rose-400/70 focus:border-rose-400"
                : "border-white/12 focus:border-[#00e5ff]/70"
            }`}
          />
          {errors.name && (
            <p className="mt-1.5 text-xs text-rose-400">{errors.name}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="mb-2 block text-[10px] font-medium tracking-[0.22em] text-zinc-400 uppercase"
          >
            Email Address
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(e) => {
              setForm({ ...form, email: e.target.value });
              if (errors.email) setErrors({ ...errors, email: "" });
            }}
            placeholder="you@studio.com"
            className={`w-full rounded-xl border bg-white/[0.04] px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none transition-colors focus:bg-white/[0.07] ${
              errors.email
                ? "border-rose-400/70 focus:border-rose-400"
                : "border-white/12 focus:border-[#00e5ff]/70"
            }`}
          />
          {errors.email && (
            <p className="mt-1.5 text-xs text-rose-400">{errors.email}</p>
          )}
        </div>
      </div>

      <div className="mt-5">
        <label
          htmlFor="contact-interest"
          className="mb-2 block text-[10px] font-medium tracking-[0.22em] text-zinc-400 uppercase"
        >
          Inquiry Type
        </label>
        <select
          id="contact-interest"
          name="interest"
          value={form.interest}
          onChange={(e) =>
            setForm({ ...form, interest: e.target.value as Interest })
          }
          className="w-full rounded-xl border border-white/12 bg-[#0e111a] px-4 py-3 text-sm text-white outline-none transition-colors focus:border-[#00e5ff]/70"
        >
          <option value="private-allocation">Private First-Edition Allocation</option>
          <option value="acoustic-demo">Private Listening Session</option>
          <option value="press-media">Press & Editorial Inquiry</option>
          <option value="partnership">Studio & Distribution Partnership</option>
        </select>
      </div>

      <div className="mt-5">
        <label
          htmlFor="contact-message"
          className="mb-2 block text-[10px] font-medium tracking-[0.22em] text-zinc-400 uppercase"
        >
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={4}
          value={form.message}
          onChange={(e) => {
            setForm({ ...form, message: e.target.value });
            if (errors.message) setErrors({ ...errors, message: "" });
          }}
          placeholder="Tell us about your listening setup or reservation request..."
          className={`w-full resize-none rounded-xl border bg-white/[0.04] px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none transition-colors focus:bg-white/[0.07] ${
            errors.message
              ? "border-rose-400/70 focus:border-rose-400"
              : "border-white/12 focus:border-[#00e5ff]/70"
          }`}
        />
        {errors.message && (
          <p className="mt-1.5 text-xs text-rose-400">{errors.message}</p>
        )}
      </div>

      {serverError && (
        <p className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300">
          {serverError}
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <span className="text-[11px] text-zinc-500">
          Encrypted validation · Response within 24h
        </span>
        <MagneticButton
          type="submit"
          variant="primary"
          disabled={status === "submitting"}
        >
          {status === "submitting" ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Sending
            </>
          ) : (
            <>
              Request Access
              <ArrowUpRight className="h-3.5 w-3.5" />
            </>
          )}
        </MagneticButton>
      </div>
    </form>
  );
}
