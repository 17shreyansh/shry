"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { SITE } from "@/content/site";

type Status = "idle" | "sending" | "sent" | "error" | "unconfigured";

const TOPICS = ["Websites & Software", "AI & Automation", "Integrations & APIs", "Maintenance & Support", "Consulting"];

const TIMELINES = [
  { id: "Immediate", label: "Immediate (< 1 mo)" },
  { id: "1-3 Months", label: "1 – 3 months" },
  { id: "Flexible", label: "Flexible / Exploring" },
];

export function ContactForm() {
  const params = useSearchParams();
  const initialTopic = params.get("topic") ?? "";
  const initialBrief = (params.get("brief") ?? "").slice(0, 1500);

  const [selectedTopic, setSelectedTopic] = React.useState("Websites & Software");
  const [selectedTimeline, setSelectedTimeline] = React.useState("1-3 Months");

  const [formData, setFormData] = React.useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    message: initialBrief,
  });

  const [status, setStatus] = React.useState<Status>("idle");
  const [msg, setMsg] = React.useState("");
  const [copiedEnquiry, setCopiedEnquiry] = React.useState(false);

  // Sync if topic in query changes
  React.useEffect(() => {
    if (initialTopic) {
      const t = initialTopic.toLowerCase();
      if (t.includes("build") || t.includes("website") || t.includes("software")) {
        setSelectedTopic("Websites & Software");
      } else if (t.includes("connect") || t.includes("integrat") || t.includes("api")) {
        setSelectedTopic("Integrations & APIs");
      } else if (t.includes("operate") || t.includes("support") || t.includes("maint")) {
        setSelectedTopic("Maintenance & Support");
      } else if (t.includes("ai") || t.includes("auto")) {
        setSelectedTopic("AI & Automation");
      } else {
        setSelectedTopic(initialTopic);
      }
    }
  }, [initialTopic]);

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMsg("");

    // Client-side quick checks
    if (!formData.name.trim()) {
      setMsg("Please enter your name.");
      setStatus("error");
      return;
    }
    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setMsg("Please enter a valid work email address.");
      setStatus("error");
      return;
    }
    if (formData.message.trim().length < 10) {
      setMsg("Please tell us a little more about your project (at least 10 characters).");
      setStatus("error");
      return;
    }

    const payload = {
      ...formData,
      // honeypot: only bots fill the hidden field, and the API drops those
      website: new FormData(e.currentTarget).get("website") ?? "",
      topic: selectedTopic || "General Project",
      timeline: selectedTimeline,
    };

    setStatus("sending");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setStatus("sent");
        return;
      }

      const j = (await res.json().catch(() => ({}))) as { error?: string; message?: string; debug?: string };

      if (j.error === "not_configured") {
        setStatus("unconfigured");
        return;
      }

      setMsg(j.message ?? "Something went wrong sending your enquiry. Please check the details and try again.");
      setStatus("error");
    } catch {
      setMsg("We couldn't reach the server. Please check your connection and try again.");
      setStatus("error");
    }
  }

  function handleCopyEnquiry() {
    const text = [
      `Enquiry for SHRY:`,
      `Name: ${formData.name}`,
      `Email: ${formData.email}`,
      formData.phone && `Phone: ${formData.phone}`,
      formData.company && `Company: ${formData.company}`,
      `Topic: ${selectedTopic || "General"}`,
      `Timeline: ${selectedTimeline}`,
      `Message:`,
      formData.message,
    ]
      .filter(Boolean)
      .join("\n");

    navigator.clipboard.writeText(text);
    setCopiedEnquiry(true);
    setTimeout(() => setCopiedEnquiry(false), 2500);
  }

  function handleReset() {
    setFormData({
      name: "",
      email: "",
      phone: "",
      company: "",
      message: "",
    });
    setStatus("idle");
    setMsg("");
  }

  if (status === "sent") {
    return (
      <div role="status" className="rounded-[clamp(16px,2vw,28px)] bg-ink text-white p-8 md:p-12">
        <h2 className="t3">Thanks{formData.name ? `, ${formData.name.trim().split(" ")[0]}` : ""}. We&apos;ve got your details.</h2>
        <p className="mt-4 max-w-[34rem] text-[1.08rem] leading-relaxed">We&apos;ll reply to {formData.email} to arrange a conversation about {selectedTopic ? selectedTopic.toLowerCase().replace("ai ", "AI ").replace("apis", "APIs") : "your project"}.</p>
        <button type="button" onClick={handleReset} className="btn btn-line mt-8">Send another enquiry</button>
      </div>
    );
  }

  const field = (name: "name" | "email" | "company" | "phone", label: string, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div>
      <label htmlFor={`cf-${name}`} className="mb-2 block font-medium">{label}</label>
      <input id={`cf-${name}`} name={name} value={formData[name]} onChange={handleInputChange} className="field" {...props} />
    </div>
  );
  const mailto = `mailto:${SITE.email}?subject=${encodeURIComponent(`Project enquiry: ${selectedTopic || "General"}`)}&body=${encodeURIComponent(
    `Name: ${formData.name}\nEmail: ${formData.email}\nPhone: ${formData.phone}\nCompany: ${formData.company}\nTopic: ${selectedTopic}\nTimeline: ${selectedTimeline}\n\n${formData.message}`
  )}`;

  return (
    <form onSubmit={onSubmit} className="space-y-9" aria-label="Project enquiry form" noValidate>
      <fieldset>
        <legend className="mb-3 font-medium">What do you need help with?</legend>
        <div className="flex flex-wrap gap-2">{TOPICS.map((t) => <button key={t} type="button" aria-pressed={selectedTopic === t} onClick={() => setSelectedTopic(selectedTopic === t ? "" : t)} className="chip">{t}</button>)}</div>
      </fieldset>
      <fieldset>
        <legend className="mb-3 font-medium">When do you need it?</legend>
        <div className="flex flex-wrap gap-2">{TIMELINES.map((t) => <button key={t.id} type="button" aria-pressed={selectedTimeline === t.id} onClick={() => setSelectedTimeline(t.id)} className="chip">{t.label}</button>)}</div>
      </fieldset>
      <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
        {field("name", "Your name", { required: true, autoComplete: "name" })}
        {field("email", "Work email", { required: true, type: "email", autoComplete: "email", placeholder: "you@company.com" })}
        {field("company", "Company (optional)", { autoComplete: "organization" })}
        {field("phone", "Phone or WhatsApp (optional)", { type: "tel", autoComplete: "tel" })}
      </div>
      <div>
        <label htmlFor="cf-message" className="mb-2 block font-medium">About the project</label>
        <textarea id="cf-message" name="message" required rows={6} maxLength={5000} value={formData.message} onChange={handleInputChange} className="field resize-y leading-relaxed" placeholder="What are you trying to build or fix?" />
      </div>
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>

      {status === "error" && <p role="alert" className="rounded-[14px] bg-[#fbe6e1] px-5 py-4 text-[#7d2010]">{msg}</p>}
      {status === "unconfigured" && (
        <div role="status" className="rounded-[14px] bg-card p-6 ring-1 ring-[#aeb6c8]">
          <p className="font-medium">We couldn&apos;t send the form just now, but nothing you wrote is lost.</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <a href={mailto} className="btn">Send it by email instead</a>
            <button type="button" onClick={handleCopyEnquiry} className="btn btn-line">{copiedEnquiry ? "Copied" : "Copy my enquiry"}</button>
          </div>
        </div>
      )}
      <button type="submit" disabled={status === "sending"} className="btn max-sm:w-full">{status === "sending" ? "Sending…" : "Send enquiry"}</button>
    </form>
  );
}
