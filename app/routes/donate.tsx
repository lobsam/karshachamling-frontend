import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";

import { RichText } from "../components/content";
import { FeatureCard, PageIntro, SectionTitle, buttonClass } from "../components/site";
import { ApiError, errorMessage, publicApi } from "../lib/api";
import { formatInr } from "../lib/format";
import type { Route } from "./+types/donate";

export function meta() {
  return [
    { title: "Donate — Karsha Chamling Monastery" },
    { name: "description", content: "Support Karsha Chamling Monastery and its projects in Zanskar." },
  ];
}

// No "Preserve a living tradition" band on this page — it is the page that band links to
export const handle = { supportBand: false };

export async function loader() {
  const [projects, info] = await Promise.all([
    publicApi.projects(),
    // Bank transfer details and tax notes are edited in /admin → Pages, slug "donate"
    publicApi.page("donate").catch((e) => (e instanceof ApiError && e.status === 404 ? null : Promise.reject(e))),
  ]);
  return { projects, info };
}

const AMOUNTS = [500, 5000, 10000, 25000, 50000];
const FIELD =
  "w-full rounded border border-line bg-cream px-4 py-3 text-[15px] text-ink placeholder:text-[#a39a90] focus:border-maroon-700 focus:outline-none focus:ring-1 focus:ring-maroon-700";

interface RazorpayResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}
declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

function loadRazorpay(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Could not load the payment window. Please try again."));
    document.head.appendChild(s);
  });
}

export default function Donate({ loaderData }: Route.ComponentProps) {
  const { projects, info } = loaderData;
  const [sp] = useSearchParams();
  const appeal = projects.find((p) => p.is_featured) ?? null;
  const [step, setStep] = useState<1 | 2>(1);
  const [amount, setAmount] = useState(5000);
  const [other, setOther] = useState("");
  const [projectSlug, setProjectSlug] = useState("");
  // ?project=slug (from "Support this project" buttons). Read after hydration: the page is pre-rendered without it.
  useEffect(() => setProjectSlug(sp.get("project") ?? ""), [sp]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [thanks, setThanks] = useState<{ name: string; amount: number } | null>(null);

  const finalAmount = other ? Number(other) : amount;
  const project = projects.find((p) => p.slug === projectSlug) ?? null;

  async function pay(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const donor = {
      name: `${f.get("first_name")} ${f.get("last_name")}`.trim(),
      email: String(f.get("email")),
      phone: String(f.get("phone") ?? ""),
      pan: String(f.get("pan") ?? ""),
      address: String(f.get("address") ?? ""),
      message: String(f.get("message") ?? ""),
    };
    setBusy(true);
    setError("");
    try {
      const [order] = await Promise.all([
        publicApi.donationOrder({ amount_inr: finalAmount, project_id: project?.id ?? null, ...donor }),
        loadRazorpay(),
      ]);
      const checkout = new window.Razorpay!({
        key: order.key_id,
        order_id: order.order_id,
        amount: order.amount_paise,
        currency: order.currency,
        name: "Karsha Chamling",
        description: project ? `Donation — ${project.title}` : "Donation",
        prefill: { name: donor.name, email: donor.email, contact: donor.phone },
        theme: { color: "#6b292e" },
        handler: async (r: RazorpayResponse) => {
          try {
            const done = await publicApi.donationVerify(r);
            setThanks({ name: done.name, amount: done.amount_paise });
          } catch (err) {
            setError(`Your payment went through, but we could not confirm it here: ${errorMessage(err)}`);
          }
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      checkout.open();
    } catch (err) {
      setError(err instanceof Error && !(err instanceof ApiError) ? err.message : errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <>
      <PageIntro
        crumbs={["Donate"]}
        title={"Support\nKarsha Chamling."}
        intro="Your gift helps preserve a living Buddhist tradition in Zanskar and supports the monastery’s projects."
        aside="80G tax-deductible in India"
      />

      {appeal && (
        <section className="kc-container pb-[88px]">
          <FeatureCard
            to={`/projects/${appeal.slug}`}
            media={appeal.cover_image}
            priority
            eyebrow="An appeal"
            title={appeal.title}
            summary={appeal.summary}
            cta="Read about the appeal →"
          />
        </section>
      )}

      <section className="kc-container pb-[72px]">
        <SectionTitle title="Give online" aside="Donations in INR" />
        <div className="mt-[30px] grid gap-8 lg:grid-cols-[1fr_490px]">
          <div className="rounded-lg border border-line bg-white p-8 md:p-10">
            <p className="kc-eyebrow">Payment gateway · Credit card / UPI / net banking</p>
            {thanks ? (
              <div role="status" className="mt-6 rounded bg-card px-6 py-5">
                <p className="font-serif text-2xl text-maroon-700">Thank you, {thanks.name}.</p>
                <p className="mt-2">
                  Your donation of {formatInr(thanks.amount)} has been received. A receipt from Razorpay is on its
                  way to your email.
                </p>
              </div>
            ) : (
              <>
                <ol className="mt-5 flex flex-wrap gap-7 text-sm">
                  {["Amount", "Your details & payment"].map((label, i) => (
                    <li key={label} className="flex items-center gap-2.5">
                      <span
                        className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                          step === i + 1 ? "bg-maroon-700 text-cream" : "border border-line"
                        }`}
                      >
                        {i + 1}
                      </span>
                      <span className={step === i + 1 ? "font-bold text-maroon-700" : ""}>{label}</span>
                    </li>
                  ))}
                </ol>
                <hr className="my-6 border-0 border-t border-line" />

                {step === 1 ? (
                  <div className="flex flex-col gap-[22px]">
                    <p className="text-sm font-medium text-maroon-700">Choose an amount</p>
                    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                      {AMOUNTS.map((a) => {
                        const on = !other && amount === a;
                        return (
                          <button
                            key={a}
                            type="button"
                            aria-pressed={on}
                            onClick={() => {
                              setAmount(a);
                              setOther("");
                            }}
                            className={`rounded-[3px] border py-3.5 ${on ? "border-maroon-700 bg-maroon-700 font-bold text-cream" : "border-line text-maroon-700 hover:bg-card"}`}
                          >
                            {formatInr(a * 100).replace(".00", "")}
                          </button>
                        );
                      })}
                      <input
                        aria-label="Other amount in rupees"
                        inputMode="numeric"
                        placeholder="Other ₹"
                        value={other}
                        onChange={(e) => setOther(e.target.value.replace(/\D/g, ""))}
                        className={`rounded-[3px] border py-3.5 text-center ${other ? "border-maroon-700" : "border-line"} bg-white text-maroon-700 placeholder:text-maroon-700`}
                      />
                    </div>
                    {projects.length > 0 && (
                      <label className="flex flex-col gap-2">
                        <span className="text-sm font-medium text-maroon-700">Give to</span>
                        <select value={projectSlug} onChange={(e) => setProjectSlug(e.target.value)} className={FIELD}>
                          <option value="">Where it’s needed most</option>
                          {projects.map((p) => (
                            <option key={p.slug} value={p.slug}>
                              {p.title}
                            </option>
                          ))}
                        </select>
                      </label>
                    )}
                    <div>
                      <button
                        type="button"
                        disabled={!finalAmount || finalAmount < 10}
                        onClick={() => setStep(2)}
                        className={buttonClass()}
                      >
                        Next →
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={pay} className="flex flex-col gap-[18px]">
                    <p className="text-sm text-maroon-700">
                      Donating <strong>{formatInr(finalAmount * 100)}</strong>
                      {project ? <> to <strong>{project.title}</strong></> : null}.{" "}
                      <button type="button" onClick={() => setStep(1)} className="underline">
                        Change
                      </button>
                    </p>
                    <div className="grid gap-[18px] sm:grid-cols-2">
                      <Input name="first_name" label="First name" required autoComplete="given-name" />
                      <Input name="last_name" label="Last name" required autoComplete="family-name" />
                      <Input name="email" label="Email address" type="email" required autoComplete="email" />
                      <Input name="phone" label="Phone" type="tel" autoComplete="tel" />
                    </div>
                    <Input name="pan" label="PAN (for an 80G tax receipt)" maxLength={20} />
                    <Input name="address" label="Address" autoComplete="street-address" />
                    <Input name="message" label="Message (optional)" />
                    {error && (
                      <p role="alert" className="rounded bg-red-50 px-4 py-3 text-sm text-red-800">
                        {error}
                      </p>
                    )}
                    <div>
                      <button type="submit" disabled={busy} className={buttonClass()}>
                        {busy ? "Opening payment…" : `Donate ${formatInr(finalAmount * 100).replace(".00", "")} →`}
                      </button>
                    </div>
                    <p className="text-[13px]">
                      Pay securely by credit or debit card, UPI or net banking through Razorpay.
                    </p>
                  </form>
                )}
              </>
            )}
          </div>

          <div className="flex flex-col gap-6">
            {info?.body ? (
              <div className="rounded-lg bg-card p-8">
                <RichText html={info.body} />
              </div>
            ) : null}
            <div className="flex flex-col gap-3 rounded-lg border border-line px-8 py-7">
              <p className="kc-eyebrow">Tax benefit · 80G</p>
              <p className="text-sm leading-[1.55]">
                Donations are tax-deductible under 80G of the Income Tax Act. Email the society your name, address and
                PAN to receive a receipt.
              </p>
              <a href="mailto:info@karshachamling.org" className="text-[13px] font-bold text-maroon-700 hover:underline">
                info@karshachamling.org →
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="kc-container pb-24">
        <div className="flex flex-col gap-6 rounded-lg bg-sand px-8 py-10 md:flex-row md:items-center md:justify-between md:px-12">
          <div className="max-w-[680px]">
            <p className="kc-eyebrow text-maroon-700">Donations from outside India · FCRA</p>
            <p className="mt-3 font-serif text-[1.875rem] text-maroon-700">Giving from abroad</p>
            <p className="mt-3 text-maroon-700">
              We are working on enabling donations for donors from outside India. Please contact us for more
              information.
            </p>
          </div>
          <a href="/contact" className={buttonClass()}>
            Contact us →
          </a>
        </div>
      </section>
    </>
  );
}

function Input({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-[13px] font-medium text-maroon-700">{label}</span>
      <input {...props} className={FIELD} />
    </label>
  );
}
