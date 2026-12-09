import { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import {
  Compass,
  Flame,
  Heart,
  Menu,
  WandSparkles,
  MessageSquareQuote,
  Gamepad2,
  X,
  Sun,
  UserRound,
  LogIn,
  Moon,
} from "lucide-react";
const links = [
  ["Discover", "/games", Compass],
  ["Trending", "/trending", Flame],
  ["For You", "/recommendations", WandSparkles],
  ["Reviews", "/reviews", MessageSquareQuote],
  ["Favorites", "/favorites", Heart],
] as const;
export function Layout({
  children,
  isSignedIn,
  theme,
  onToggleTheme,
}: {
  children: React.ReactNode;
  isSignedIn: boolean;
  theme: "dark" | "light";
  onToggleTheme: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <header className="topbar">
        <Link to="/" className="brand">
          <span className="brand-mark">
            <Gamepad2 size={20} />
          </span>
          Nexli
        </Link>
        <nav className={open ? "nav open" : "nav"}>
          {links.map(([name, path, Icon]) => (
            <NavLink
              key={path}
              to={path}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              <Icon size={16} />
              {name}
            </NavLink>
          ))}
          <NavLink
            to={isSignedIn ? "/profile" : "/login"}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              isActive ? "nav-link mobile-only active" : "nav-link mobile-only"
            }
          >
            {isSignedIn ? <UserRound size={16} /> : <LogIn size={16} />}
            {isSignedIn ? "Profile" : "Sign in"}
          </NavLink>
        </nav>
        <div className="nav-right">
          <button
            className="theme-toggle"
            onClick={onToggleTheme}
            aria-label={
              theme === "dark"
                ? "Switch to light theme"
                : "Switch to dark theme"
            }
            title={theme === "dark" ? "Light theme" : "Dark theme"}
          >
            {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <Link className="profile-link" to="/profile">
            Profile
          </Link>
          {!isSignedIn && (
            <Link className="login-link" to="/login">
              Sign in
            </Link>
          )}
          <button
            className="mobile-menu"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main>{children}</main>
      <footer>
        <Link to="/" className="brand">
          <span className="brand-mark">
            <Gamepad2 size={18} />
          </span>
          Nexli
        </Link>
        <a href="mailto:hello@gamesphere.local">Feedback</a>
      </footer>
    </>
  );
}
