"use client";

import { useState, type FormEvent } from "react";
import { site } from "../portfolio";
import { Icon } from "./glyph";

export function ContactForm() {
  const [draftUrl, setDraftUrl] = useState("");

  function openDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    const messageField = form.elements.namedItem(
      "message",
    ) as HTMLTextAreaElement;
    messageField.setCustomValidity(message ? "" : "Please add a message.");
    if (!form.reportValidity()) return;
    const subject = encodeURIComponent(`Hello from ${name || email}`);
    const body = encodeURIComponent(`${message}\n\n${name}\n${email}`);
    const url = `mailto:${site.email}?subject=${subject}&body=${body}`;
    setDraftUrl(url);
    window.location.href = url;
  }

  return (
    <form
      className="contact-form"
      action={`mailto:${site.email}`}
      method="post"
      encType="text/plain"
      onSubmit={openDraft}
      onChange={() => setDraftUrl("")}
    >
      <div className="form-row">
        <div className="form-field">
          <label htmlFor="contact-name">Name</label>
          <input
            id="contact-name"
            name="name"
            autoComplete="name"
            placeholder="Your name"
            maxLength={80}
            required
          />
        </div>
        <div className="form-field">
          <label htmlFor="contact-email">Email</label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            maxLength={254}
            required
          />
        </div>
      </div>
      <div className="form-field">
        <label htmlFor="contact-message">Message</label>
        <textarea
          id="contact-message"
          name="message"
          placeholder="What's on your mind?"
          rows={4}
          maxLength={1000}
          required
          onChange={(event) => event.currentTarget.setCustomValidity("")}
        />
      </div>
      <div className="form-footer">
        <p>Opens a draft in your email app.</p>
        <button type="submit">
          Let’s talk <Icon name="arrow" />
        </button>
      </div>
      <p className="form-status" role="status">
        {draftUrl ? (
          <>
            Draft ready. <a href={draftUrl}>Open it again</a>, or email{" "}
            <a href={`mailto:${site.email}`}>me directly</a>.
          </>
        ) : null}
      </p>
      <noscript>
        <p>
          Email me at <a href={`mailto:${site.email}`}>{site.email}</a>.
        </p>
      </noscript>
    </form>
  );
}
