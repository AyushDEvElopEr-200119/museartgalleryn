"use client";

import { useState, type FormEvent } from "react";
import { Send } from "./icons";

// The site is static, so forms open the visitor's email app with the message
// filled in. To receive submissions directly, connect a form service here.
function openMail(to: string, subject: string, body: string) {
  window.location.href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

const field =
  "w-full rounded-md border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-text-muted transition-colors focus:border-accent focus:outline-none";
const label = "mb-1.5 block text-[10px] font-medium uppercase tracking-[0.18em] text-text-muted";

export function NewsletterForm({ email }: { email: string }) {
  const [value, setValue] = useState("");
  const [done, setDone] = useState(false);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!value) return;
    openMail(email, "Newsletter subscription", `Please add ${value} to the Muse Gallerie newsletter.`);
    setDone(true);
  };
  return (
    <form onSubmit={submit} className="w-full max-w-md">
      <div className="flex overflow-hidden rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm">
        <input
          type="email"
          required
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Your email address"
          aria-label="Email address"
          className="min-w-0 flex-1 bg-transparent px-5 py-4 text-sm text-white placeholder:text-white/30 focus:outline-none"
        />
        <button type="submit" className="flex shrink-0 items-center gap-2 bg-accent px-6 text-sm font-medium text-white transition-colors hover:bg-accent-hover">
          <Send className="h-4 w-4" />
          <span className="hidden sm:inline">Subscribe</span>
        </button>
      </div>
      {done && <p className="mt-3 text-xs text-white/50">Your email app should open to send the request.</p>}
    </form>
  );
}

export function ContactForm({ email, subjects, compact = false }: { email: string; subjects?: string[]; compact?: boolean }) {
  const [sent, setSent] = useState(false);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const get = (k: string) => String(d.get(k) ?? "").trim();
    const name = [get("firstName"), get("lastName")].filter(Boolean).join(" ");
    const lines = [`Name: ${name}`, `Email: ${get("email")}`, ...(get("phone") ? [`Phone: ${get("phone")}`] : []), "", get("message")];
    openMail(email, get("subject") || `Message from ${name}`, lines.join("\n"));
    setSent(true);
  };
  return (
    <form onSubmit={submit} className="space-y-5">
      <div className={`grid gap-5 ${compact ? "" : "sm:grid-cols-2"}`}>
        <div>
          <label className={label} htmlFor="cf-first">
            {compact ? "Name" : "First Name"} *
          </label>
          <input id="cf-first" name="firstName" required className={field} placeholder="Your name" autoComplete="given-name" />
        </div>
        {!compact && (
          <div>
            <label className={label} htmlFor="cf-last">
              Last Name
            </label>
            <input id="cf-last" name="lastName" className={field} placeholder="Last name" autoComplete="family-name" />
          </div>
        )}
      </div>
      <div className={`grid gap-5 ${compact ? "" : "sm:grid-cols-2"}`}>
        <div>
          <label className={label} htmlFor="cf-email">
            Email *
          </label>
          <input id="cf-email" name="email" type="email" required className={field} placeholder="your@email.com" autoComplete="email" />
        </div>
        <div>
          <label className={label} htmlFor="cf-phone">
            Phone
          </label>
          <input id="cf-phone" name="phone" type="tel" className={field} placeholder="+968 0000 0000" autoComplete="tel" />
        </div>
      </div>
      {subjects && (
        <div>
          <label className={label} htmlFor="cf-subject">
            Subject *
          </label>
          <select id="cf-subject" name="subject" required defaultValue="" className={field}>
            <option value="" disabled>
              Select a subject
            </option>
            {subjects.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
      )}
      <div>
        <label className={label} htmlFor="cf-message">
          Message *
        </label>
        <textarea id="cf-message" name="message" required rows={compact ? 4 : 5} className={`${field} resize-none`} placeholder="How can we help?" />
      </div>
      <button
        type="submit"
        className="flex w-full items-center justify-center gap-2 rounded-md bg-accent px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
      >
        <Send className="h-4 w-4" />
        Send Message
      </button>
      {sent && <p className="text-center text-xs text-text-muted">Your email app should open with the message ready to send.</p>}
    </form>
  );
}
