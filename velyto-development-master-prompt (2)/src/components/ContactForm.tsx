"use client";

import { useState, type FormEvent } from "react";
import { ErrorText, Field, Stack } from "./tools/ui";

export default function ContactForm() {
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    const form = e.currentTarget;
    const data = new URLSearchParams(new FormData(form) as unknown as Record<string, string>);
    try {
      const res = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: data.toString(),
      });
      if (!res.ok) throw new Error("failed");
      window.location.href = "/thanks/";
    } catch {
      setErr("The message could not be sent. The form works on the live Netlify site; please try again there later.");
      setBusy(false);
    }
  }

  return (
    <form name="contact" method="POST" action="/thanks/" data-netlify="true" netlify-honeypot="bot-field" onSubmit={submit}>
      <input type="hidden" name="form-name" value="contact" />
      <p hidden><label>Do not fill this: <input name="bot-field" /></label></p>
      <Stack>
        <Field label="Your name"><input name="name" className="input" required autoComplete="name" /></Field>
        <Field label="Email"><input name="email" type="email" className="input" required autoComplete="email" /></Field>
        <Field label="Topic">
          <select name="topic" className="input">
            <option>Bug report</option>
            <option>Tool request</option>
            <option>Feedback</option>
            <option>Other</option>
          </select>
        </Field>
        <Field label="Message"><textarea name="message" className="input !font-sans" rows={6} required /></Field>
        <ErrorText>{err}</ErrorText>
        <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? "Sending…" : "Send message"}</button>
      </Stack>
    </form>
  );
}
