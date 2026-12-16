"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

type Status = "idle" | "submitting" | "success" | "error";

const SKILLS = [
  "Kīrtan / Music",
  "Cooking / Prasādam",
  "Decoration / Floral",
  "Photography / Video",
  "Teaching / Mentoring",
  "Logistics / Setup",
  "Social Media",
  "Translation",
];

const AVAILABILITY = [
  "Weekday mornings",
  "Weekday evenings",
  "Weekends",
  "Festival days only",
] as const;

export default function VolunteerForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string>("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    skills: new Set<string>(),
    availability: "Weekends" as (typeof AVAILABILITY)[number],
    note: "",
    hp: "",
  });

  const toggleSkill = (s: string) => {
    setForm((f) => {
      const next = new Set(f.skills);
      if (next.has(s)) next.delete(s);
      else next.add(s);
      return { ...f, skills: next };
    });
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus("submitting");
    setMessage("");
    try {
      const res = await fetch("/api/volunteer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          skills: Array.from(form.skills),
        }),
      });
      const json = (await res.json().catch(() => null)) as
        | { ok: true }
        | { ok: false; error?: { message?: string } }
        | null;
      if (!res.ok || !json || json.ok !== true) {
        const m =
          json && json.ok === false && json.error?.message
            ? json.error.message
            : "Could not sign you up. Please try again.";
        setMessage(m);
        setStatus("error");
        return;
      }
      setStatus("success");
      setMessage("Thank you — we'll be in touch.");
      setForm({
        name: "",
        email: "",
        phone: "",
        skills: new Set<string>(),
        availability: "Weekends",
        note: "",
        hp: "",
      });
    } catch {
      setMessage("Network error. Please check your connection and try again.");
      setStatus("error");
    }
  };

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="rounded-3xl border border-maroon-700/15 bg-cream-100 p-7 shadow-soft sm:p-8"
    >
      {/* Honeypot */}
      <div aria-hidden="true" style={{ position: "absolute", left: "-10000px" }}>
        <label>
          Leave this empty
          <input
            type="text"
            name="hp"
            tabIndex={-1}
            autoComplete="off"
            value={form.hp}
            onChange={(e) => setForm((f) => ({ ...f, hp: e.target.value }))}
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name">
          <input
            required
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            maxLength={120}
            className={inputCls}
            placeholder="Your name"
          />
        </Field>
        <Field label="Email">
          <input
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            maxLength={254}
            className={inputCls}
            placeholder="you@example.com"
          />
        </Field>
        <Field label="Phone">
          <input
            required
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            maxLength={40}
            className={inputCls}
            placeholder="+880 ..."
          />
        </Field>
        <Field label="Availability">
          <select
            value={form.availability}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                availability: e.target.value as (typeof AVAILABILITY)[number],
              }))
            }
            className={inputCls}
          >
            {AVAILABILITY.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </Field>
      </div>

      <div className="mt-6">
        <span className="block text-xs font-medium uppercase tracking-wider text-maroon-700/80">
          Skills / Interests
        </span>
        <div className="mt-3 flex flex-wrap gap-2">
          {SKILLS.map((s) => {
            const on = form.skills.has(s);
            return (
              <button
                type="button"
                key={s}
                onClick={() => toggleSkill(s)}
                className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
                  on
                    ? "border-maroon-700 bg-maroon-700 text-cream-50"
                    : "border-maroon-700/20 text-maroon-700 hover:border-maroon-700/50"
                }`}
              >
                {s}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6">
        <label className="block">
          <span className="block text-xs font-medium uppercase tracking-wider text-maroon-700/80">
            Anything else?
          </span>
          <textarea
            rows={4}
            value={form.note}
            onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
            maxLength={2000}
            className={`${inputCls} mt-2 resize-y`}
            placeholder="Languages, prior experience, a quiet note..."
          />
        </label>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <motion.button
          type="submit"
          disabled={status === "submitting"}
          whileHover={status === "submitting" ? undefined : { y: -2 }}
          whileTap={status === "submitting" ? undefined : { scale: 0.97 }}
          transition={{ type: "spring", stiffness: 380, damping: 26 }}
          className="inline-flex items-center gap-2 rounded-full bg-maroon-700 px-6 py-3 text-sm font-medium text-cream-50 transition-colors hover:bg-maroon-800 disabled:opacity-60"
        >
          {status === "submitting" ? "Sending…" : "Sign me up"}
        </motion.button>
        <AnimatePresence mode="wait">
          {message && (
            <motion.p
              key={message}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="text-sm text-maroon-700"
              role={status === "error" ? "alert" : "status"}
            >
              {message}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </form>
  );
}

const inputCls =
  "w-full rounded-xl border border-maroon-700/15 bg-cream-100/40 px-4 py-3 text-base text-ink-900 outline-none placeholder:text-ink-800/40 focus:border-maroon-700/50 focus:bg-cream-50 transition-colors";

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="block text-xs font-medium uppercase tracking-wider text-maroon-700/80">
        {label}
      </span>
      <span className="mt-2 block">{children}</span>
    </label>
  );
}