import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Check, UserRound } from "lucide-react";
import { PasswordField } from "../components/PasswordField";
import { auth, type SignedInUser } from "../services/storage";

type Props = {
  mode: "login" | "register";
  setUser: (u: SignedInUser) => void;
};

export function AuthPage({ mode, setUser }: Props) {
  const [email, setEmail] = useState(""),
    [password, setPassword] = useState(""),
    [name, setName] = useState(""),
    [error, setError] = useState(""),
    [done, setDone] = useState(false);
  const nav = useNavigate();
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const u = mode === "login" ? auth.login(email, password) : auth.register(name, email, password);
      const resolvedUser = await u;
      setUser(resolvedUser);
      setDone(true);
      setTimeout(() => nav("/profile"), 600);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Please check your details.");
    }
  };
  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link to="/" className="brand">
          <span className="brand-mark">
            <UserRound size={19} />
          </span>
          Nexli
        </Link>
        <div className="eyebrow">ACCOUNT</div>
        <h1>{mode === "login" ? "Welcome back." : "Join the discovery."}</h1>
        <p>
          {mode === "login"
          ? "Sign in to your Nexli account."
            : "Create a Nexli profile. Nicknames must be unique."}
        </p>
        <form onSubmit={submit}>
          {mode === "register" && (
            <label>
              Display name
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                minLength={2}
                placeholder="Your player name"
              />
            </label>
          )}
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="you@example.com"
              autoComplete="email"
            />
          </label>
          <PasswordField
            value={password}
            onChange={setPassword}
            isRegister={mode === "register"}
          />
          {error && <div className="error-msg">{error}</div>}
          {done && (
            <div className="success-msg">
              <Check size={15} /> Signed in. Opening profile…
            </div>
          )}
          <button className="button primary wide">
            {mode === "login" ? "Sign in" : "Create account"}{" "}
            <ArrowRight size={16} />
          </button>
        </form>
        <div className="auth-switch">
          {mode === "login" ? (
            <>
              New to Nexli? <Link to="/register">Create an account</Link>
            </>
          ) : (
            <>
              Already have an account? <Link to="/login">Sign in</Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
