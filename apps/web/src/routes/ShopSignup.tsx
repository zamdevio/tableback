import { ApiError, CONSENT_TEXT_VERSION } from "@tableback/contract";
import { type FormEvent, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api";

type State =
  | { phase: "idle" }
  | { phase: "sending" }
  | { phase: "done"; code: string; expiresAt: string }
  | { phase: "error"; message: string };

/**
 * Public QR landing form (web slice WEB-1, needs worker W-1). The consent box starts unticked and is
 * required: no consent, no signup. Marketing messages always carry an unsubscribe link.
 */
export function ShopSignup() {
  const { shop = "" } = useParams();
  const [state, setState] = useState<State>({ phase: "idle" });

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    if (form.get("consent") !== "on") {
      setState({ phase: "error", message: "Please tick the box to receive your reward." });
      return;
    }
    const birthday = String(form.get("birthday") ?? "");
    const [, month, day] = birthday.split("-");
    setState({ phase: "sending" });
    try {
      const result = await api.public.signup(shop, {
        name: String(form.get("name") ?? ""),
        email: String(form.get("email") ?? ""),
        phone: String(form.get("phone") ?? "") || undefined,
        birthday: month && day ? { month: Number(month), day: Number(day) } : undefined,
        marketingConsent: true,
        consentTextVersion: CONSENT_TEXT_VERSION,
      });
      setState({ phase: "done", code: result.code, expiresAt: result.expiresAt });
    } catch (err) {
      setState({
        phase: "error",
        message: err instanceof ApiError ? err.message : "Could not reach the server",
      });
    }
  }

  if (state.phase === "done") {
    return (
      <main className="page">
        <h1>Your reward</h1>
        <p className="code">{state.code}</p>
        <p>Show this code at the counter. Valid until {state.expiresAt.slice(0, 10)}.</p>
      </main>
    );
  }

  return (
    <main className="page">
      <h1>Welcome to {shop}</h1>
      <p>Join in and claim your free welcome reward.</p>
      <form onSubmit={onSubmit} className="form">
        <label>
          Name
          <input name="name" required autoComplete="name" />
        </label>
        <label>
          Email
          <input name="email" type="email" required autoComplete="email" />
        </label>
        <label>
          Phone (optional)
          <input name="phone" type="tel" autoComplete="tel" />
        </label>
        <label>
          Birthday (optional, for a birthday treat)
          <input name="birthday" type="date" autoComplete="bday" />
        </label>
        <label className="consent">
          <input name="consent" type="checkbox" required />
          <span>
            Yes, send me offers and rewards from {shop}. I can unsubscribe at any time with one
            click.
          </span>
        </label>
        <button type="submit" disabled={state.phase === "sending"}>
          {state.phase === "sending" ? "Sending…" : "Get my reward"}
        </button>
        {state.phase === "error" && <p role="alert">{state.message}</p>}
      </form>
    </main>
  );
}
