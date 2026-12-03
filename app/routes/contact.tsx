import { useEffect, useState } from "react";

import { Divider, PageIntro, buttonClass } from "../components/site";
import { errorMessage, publicApi } from "../lib/api";

export function meta() {
  return [
    { title: "Contact — Karsha Chamling Monastery" },
    { name: "description", content: "Write to Karsha Chamling Monastery in Zanskar, Ladakh." },
  ];
}

// Cloudflare Turnstile spam check. Set VITE_TURNSTILE_SITE_KEY when the backend has TURNSTILE_SECRET.
const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined;

const FIELD =
  "w-full rounded border border-line bg-cream px-4 py-3.5 text-[15px] text-ink placeholder:text-[#a39a90] focus:border-maroon-700 focus:outline-none focus:ring-1 focus:ring-maroon-700";

export default function Contact() {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || document.getElementById("cf-turnstile-script")) return;
    const s = document.createElement("script");
    s.id = "cf-turnstile-script";
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js";
    s.async = true;
    document.head.appendChild(s);
  }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setState("sending");
    setError("");
    try {
      await publicApi.contact({
        name: String(form.get("name")),
        email: String(form.get("email")),
        message: String(form.get("message")),
        turnstile_token: String(form.get("cf-turnstile-response") ?? ""),
      });
      setState("sent");
    } catch (err) {
      setError(errorMessage(err));
      setState("idle");
    }
  }

  return (
    <>
      <PageIntro
        crumbs={["Contact"]}
        title={"Contact\nthe monastery."}
        intro="Questions about visiting, festivals or supporting our projects? Send a message and the monastery will reply."
        aside="Karsha Gonpa  ·  Zanskar  ·  Ladakh"
      />
      <section className="kc-container grid gap-12 pb-[88px] lg:grid-cols-[1fr_480px]">
        <div className="rounded-lg border border-line bg-white p-8 md:p-11">
          <p className="kc-eyebrow">Write to us</p>
          <h2 className="mt-3 font-serif text-[2rem] text-maroon-700">Send a message</h2>
          {state === "sent" ? (
            <p role="status" className="mt-6 rounded bg-card px-5 py-4 text-maroon-700">
              Thank you — your message has been sent. The monastery will reply by email.
            </p>
          ) : (
            <form onSubmit={submit} className="mt-6 flex flex-col gap-[22px]">
              <label className="flex flex-col gap-2">
                <span className="text-[13px] font-medium text-maroon-700">Name</span>
                <input name="name" required maxLength={255} autoComplete="name" placeholder="Your full name" className={FIELD} />
              </label>
              <label className="flex flex-col gap-2">
                <span className="text-[13px] font-medium text-maroon-700">Email address</span>
                <input name="email" type="email" required autoComplete="email" placeholder="you@example.com" className={FIELD} />
              </label>
              <label className="flex flex-col gap-2">
                <span className="text-[13px] font-medium text-maroon-700">Message</span>
                <textarea name="message" required rows={6} maxLength={10000} placeholder="How can the monastery help?" className={FIELD} />
              </label>
              {TURNSTILE_SITE_KEY && <div className="cf-turnstile" data-sitekey={TURNSTILE_SITE_KEY} />}
              {error && (
                <p role="alert" className="rounded bg-red-50 px-4 py-3 text-sm text-red-800">
                  {error}
                </p>
              )}
              <div>
                <button type="submit" disabled={state === "sending"} className={buttonClass()}>
                  {state === "sending" ? "Sending…" : "Submit →"}
                </button>
              </div>
              {TURNSTILE_SITE_KEY && (
                <p className="text-xs">
                  This site is protected by Cloudflare Turnstile to keep out spam.
                </p>
              )}
            </form>
          )}
        </div>

        <dl className="flex flex-col">
          {[
            ["Email", <a href="mailto:info@karshachamling.org" className="hover:underline">info@karshachamling.org</a>],
            ["Phone", <a href="tel:+916006947678" className="hover:underline">(+91) 6006947678</a>],
            ["Address", <>Karsha Photang, Gonpa, Zanskar Sub-Division<br />of Kargil District, UT Ladakh 194302, India</>],
            ["Society", "Summer Philosophical Symposium Culture & Welfare Society · Karsha Chamling Society Ltd"],
          ].map(([label, value]) => (
            <div key={label as string}>
              <Divider />
              <div className="py-4">
                <dt className="kc-eyebrow">{label}</dt>
                <dd className="mt-1.5 text-maroon-700">{value}</dd>
              </div>
            </div>
          ))}
          <Divider />
        </dl>
      </section>
      <section className="kc-container pb-[88px]">
        <div className="flex flex-col gap-4 rounded-lg bg-card px-7 py-6 md:flex-row md:items-center md:gap-7">
          <p className="font-serif text-[1.375rem] text-maroon-700 md:w-[300px]">Before you make the journey</p>
          <p className="flex-1">
            Festival dates follow the Tibetan lunar calendar. Contact the monastery to confirm dates before travelling
            to Zanskar.
          </p>
        </div>
      </section>
    </>
  );
}
