"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Clock, Mail, MapPin, Phone, Send } from "lucide-react";
import { SectionHeading } from "@/components/ui";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "Booking help", message: "" });
  const [sending, setSending] = useState(false);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSending(true);
    setTimeout(() => {
      setSending(false);
      toast.success("Message sent — the CaterPro team will reply within one business day.");
      setForm({ name: "", email: "", subject: "Booking help", message: "" });
    }, 700);
  }

  return (
    <div className="container-page py-16">
      <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
        <div>
          <SectionHeading
            eyebrow="Contact"
            title="Talk to a human about your event."
            description="Questions about a package, a booking in progress, or partnering with us? Send a note — we answer within one business day."
          />

          <div className="mt-8 space-y-4">
            {[
              {
                icon: <Phone className="h-4 w-4" />,
                label: "Call us",
                value: "+880 1700 000 000",
                hint: "Sat–Thu, 9am – 8pm",
              },
              {
                icon: <Mail className="h-4 w-4" />,
                label: "Email",
                value: "hello@caterpro.app",
                hint: "We reply within 24 hours",
              },
              {
                icon: <MapPin className="h-4 w-4" />,
                label: "Office",
                value: "House 12, Road 7, Dhanmondi, Dhaka 1205",
                hint: "Visits by appointment",
              },
              {
                icon: <Clock className="h-4 w-4" />,
                label: "Event support",
                value: "Live on event day",
                hint: "Managers coordinate directly from the dashboard",
              },
            ].map((item) => (
              <div key={item.label} className="flex gap-4 rounded-xl2 border border-ink/10 bg-cream-card p-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cream-deep text-clay-600">
                  {item.icon}
                </span>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
                    {item.label}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold">{item.value}</p>
                  <p className="text-xs text-ink-muted">{item.hint}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-xl2 border border-ink/10 bg-cream-deep/60 p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
              Already booked?
            </p>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              For an existing booking, message your catering manager from the booking detail page — it
              keeps the whole conversation attached to your event.
            </p>
          </div>
        </div>

        <div className="card-surface p-6 sm:p-8">
          <h2 className="font-display text-2xl">Send a message</h2>
          <p className="mt-1 text-sm text-ink-muted">All fields are required.</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="field-label">
                  Your name
                </label>
                <input
                  id="contact-name"
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  className="field-input"
                  required
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="field-label">
                  Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                  className="field-input"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-subject" className="field-label">
                Topic
              </label>
              <select
                id="contact-subject"
                value={form.subject}
                onChange={(event) => setForm({ ...form, subject: event.target.value })}
                className="field-input"
              >
                <option>Booking help</option>
                <option>Package question</option>
                <option>Payment issue</option>
                <option>Partner application</option>
                <option>Something else</option>
              </select>
            </div>

            <div>
              <label htmlFor="contact-message" className="field-label">
                Message
              </label>
              <textarea
                id="contact-message"
                rows={6}
                value={form.message}
                onChange={(event) => setForm({ ...form, message: event.target.value })}
                className="field-input resize-none"
                placeholder="Tell us about your event, the package you're considering, or what went wrong."
                required
                minLength={10}
              />
            </div>

            <button type="submit" className="btn-clay w-full" disabled={sending}>
              <Send className="h-4 w-4" />
              {sending ? "Sending…" : "Send message"}
            </button>
            <p className="text-center text-[11px] text-ink-muted">
              This demo form confirms visually; urgent bookings should use the dashboard.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
