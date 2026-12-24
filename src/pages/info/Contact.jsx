import { useState } from "react";
import { Alert, ClockIcon, Field, MailIcon, PageHero, PhoneIcon, PinIcon, WhatsappIcon } from "@/components/common";
import { useSettings } from "@/context";
import { useSeo } from "@/hooks";
import { contentService } from "@/services";
import { isEmail } from "@/utils/validators";

const SUBJECTS = ["Order enquiry", "Book a store appointment", "Bridal consultation", "Custom design request", "Returns & exchange", "Other"];
const EMPTY = { name: "", email: "", phone: "", subject: SUBJECTS[0], message: "" };

export default function Contact() {
  const { settings } = useSettings();
  const c = settings.contact || {};
  const [form, setForm] = useState(EMPTY);
  const [state, setState] = useState({ busy: false, error: "", ok: "" });
  useSeo({ title: "Contact Us", description: "Reach the GAHNA concierge for orders, bridal consultations and store appointments." });
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    if (!form.name.trim() || form.message.trim().length < 10) return setState({ busy: false, error: "Please enter your name and a message (at least 10 characters)", ok: "" });
    if (!isEmail(form.email)) return setState({ busy: false, error: "Please enter a valid email", ok: "" });
    setState({ busy: true, error: "", ok: "" });
    try {
      const res = await contentService.contact(form);
      setForm(EMPTY);
      setState({ busy: false, error: "", ok: res.message });
    } catch (err) {
      setState({ busy: false, error: err.message, ok: "" });
    }
  };

  const wa = c.whatsapp?.replace(/\D/g, "");
  return (
    <>
      <PageHero compact title="Contact Us" text="Our concierge is here to help — online or at our boutique." crumbs={[{ label: "Contact" }]} />
      <div className="container contact-page">
        <aside className="contact-cards">
          {c.phone && <a className="contact-card" href={`tel:${c.phone.replace(/\s/g, "")}`}><PhoneIcon /><div><b>Call us</b><span>{c.phone}</span></div></a>}
          {wa && <a className="contact-card" href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer"><WhatsappIcon /><div><b>WhatsApp</b><span>Chat with a jewellery expert</span></div></a>}
          {c.email && <a className="contact-card" href={`mailto:${c.email}`}><MailIcon /><div><b>Email</b><span>{c.email}</span></div></a>}
          {c.address && <div className="contact-card"><PinIcon /><div><b>Flagship boutique</b><span>{c.address}</span></div></div>}
          {c.hours && <div className="contact-card"><ClockIcon /><div><b>Hours</b><span>{c.hours}</span></div></div>}
        </aside>

        <form className="panel" onSubmit={submit} noValidate>
          <h2>Send us a message</h2>
          <div className="form-grid">
            <Field label="Name" htmlFor="ctName"><input id="ctName" autoComplete="name" value={form.name} onChange={set("name")} /></Field>
            <Field label="Email" htmlFor="ctEmail"><input id="ctEmail" type="email" autoComplete="email" value={form.email} onChange={set("email")} /></Field>
            <Field label="Phone (optional)" htmlFor="ctPhone"><input id="ctPhone" inputMode="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} /></Field>
            <Field label="Subject" htmlFor="ctSubject">
              <select id="ctSubject" value={form.subject} onChange={set("subject")}>{SUBJECTS.map(s => <option key={s}>{s}</option>)}</select>
            </Field>
            <Field full label="Message" htmlFor="ctMsg"><textarea id="ctMsg" rows={5} maxLength={2000} value={form.message} onChange={set("message")} /></Field>
          </div>
          <Alert tone="error">{state.error}</Alert>
          <Alert tone="success">{state.ok}</Alert>
          <button className="btn btn--dark" disabled={state.busy}>{state.busy ? "Sending…" : "Send Message"}</button>
        </form>
      </div>
    </>
  );
}
