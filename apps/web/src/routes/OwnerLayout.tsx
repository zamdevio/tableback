import { type FormEvent, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { OWNER_TOKEN_KEY } from "../api";

/** Owner shell. Placeholder token sign-in until owner email-code auth lands (WEB-4, needs A-1). */
export function OwnerLayout() {
  const [token, setToken] = useState(() => localStorage.getItem(OWNER_TOKEN_KEY) ?? "");

  function signIn(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = String(new FormData(e.currentTarget).get("token") ?? "").trim();
    localStorage.setItem(OWNER_TOKEN_KEY, value);
    setToken(value);
  }

  function signOut() {
    localStorage.removeItem(OWNER_TOKEN_KEY);
    setToken("");
  }

  if (!token) {
    return (
      <main className="page">
        <h1>Owner sign-in</h1>
        <form onSubmit={signIn} className="form">
          <label>
            Owner token
            <input name="token" type="password" required autoComplete="off" />
          </label>
          <button type="submit">Continue</button>
        </form>
      </main>
    );
  }

  return (
    <div className="owner">
      <nav className="nav">
        <NavLink to="/owner" end>
          Overview
        </NavLink>
        <NavLink to="/owner/redeem">Redeem</NavLink>
        <NavLink to="/owner/customers">Customers</NavLink>
        <NavLink to="/owner/broadcast">Broadcast</NavLink>
        <button type="button" onClick={signOut}>
          Sign out
        </button>
      </nav>
      <main className="page">
        <Outlet />
      </main>
    </div>
  );
}
