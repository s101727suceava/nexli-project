import { useState } from "react";
import { Link } from "react-router-dom";
import { UserRound } from "lucide-react";
import { ActivityHistory } from "../components/profile/ActivityHistory";
import { ProfileForm } from "../components/profile/ProfileForm";
import { Section } from "../components/Section";
import { useCatalog } from "../context/CatalogContext";
import { auth, profile, reviews, type SignedInUser } from "../services/storage";
import type { RenderGameCard } from "../types";

type Props = {
  user: SignedInUser;
  setUser: (u: SignedInUser) => void;
  fav: string[];
  card: RenderGameCard;
};

export function ProfilePage({ user, setUser, fav, card }: Props) {
  const { games } = useCatalog();
  const [editing, setEditing] = useState(false),
    [msg, setMsg] = useState("");
  if (!user)
    return (
      <div className="page-wrap inner-page">
        <div className="empty">
          <div className="empty-icon">
            <UserRound />
          </div>
          <h2>Your profile is waiting</h2>
          <p>Sign in to manage your profile and preferences.</p>
          <Link to="/login" className="button primary">
            Sign in
          </Link>
        </div>
      </div>
    );
  const savedProfile = profile.get();
  const reviewCount = reviews.all().filter((r) => r.username === user.name).length;
  return (
    <div className="page-wrap inner-page">
      <div className="profile-cover" style={savedProfile.cover ? { backgroundImage: `linear-gradient(90deg, #11121acc, #11121a55), url("${savedProfile.cover}")` } : undefined} />
      <div className="profile-top">
        <div className="big-avatar" style={savedProfile.avatar ? { backgroundImage: `url("${savedProfile.avatar}")` } : undefined}>
          {!savedProfile.avatar && (user.name || "P").slice(0, 1).toUpperCase()}
        </div>
        <div>
          <div className="eyebrow">PLAYER PROFILE</div>
          <h1>{user.name}</h1>
          <p>{user.email}</p>
        </div>
        <button className="button secondary" onClick={() => setEditing(!editing)}>
          {editing ? "Cancel" : "Edit profile"}
        </button>
      </div>
      {editing && <ProfileForm user={user} onSaved={setUser} onClose={() => setEditing(false)} onMessage={setMsg} />}
      {msg && <p className="form-message">{msg}</p>}
      <div className="profile-about">
        <h2>About</h2>
        <p>{savedProfile.bio || "No bio yet."}</p>
        <div className="profile-stats">
          <span>
            <b>{fav.length}</b> favorites
          </span>
          <span>
            <b>{reviewCount}</b> reviews
          </span>
          <span>Account</span>
        </div>
      </div>
      <ActivityHistory />
      <Section
        title="Your favorites"
        sub="Saved across your Nexli sessions."
        items={games.filter((g) => fav.includes(g.id)).slice(0, 6)}
        card={card}
        to="/favorites"
      />
      <button
        className="signout"
        onClick={() => {
          void auth.logout();
          setUser(null);
        }}
      >
        Sign out
      </button>
    </div>
  );
}
