import type { Review, User, UserPreferences } from "../types";
import { api } from "./api";
const read = <T>(key: string, fallback: T): T => {
  try {
    const s = localStorage.getItem(`gs:${key}`);
    return s ? (JSON.parse(s) as T) : fallback;
  } catch {
    return fallback;
  }
};
const write = <T>(key: string, value: T) =>
  localStorage.setItem(`gs:${key}`, JSON.stringify(value));
export const favorites = {
  all: () => read<string[]>("favorites", []),
  set: (ids: string[]) => write("favorites", [...new Set(ids)]),
  toggle: (id: string) => {
    const a = favorites.all();
    write("favorites", a.includes(id) ? a.filter((x) => x !== id) : [...a, id]);
    return favorites.all();
  },
};
export const preferences = {
  get: () =>
    read<UserPreferences>("preferences", {
      genres: [],
      platforms: [],
      minRating: 0,
      shareForRecommendations: false,
    }),
  set: (p: UserPreferences) => write("preferences", p),
};
export const profile = {
  get: () =>
    read<User>("profile", {
      email: "",
      name: "Player One",
      bio: "Always looking for the next great adventure.",
    }),
  set: (u: User) => write("profile", u),
};
export const auth = {
  get: () => localStorage.getItem("gs:token") ? read<User | null>("user", null) : null,
  login: async (email: string, password: string) => {
    const result = await api.request<{ user: User; token: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    localStorage.setItem("gs:token", result.token);
    const user = result.user;
    write("user", user);
    profile.set(user);
    return user;
  },
  register: async (name: string, email: string, password: string) => {
    const result = await api.request<{ user: User; token: string }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password, favoriteIds: favorites.all(), preferences: preferences.get() }),
    });
    localStorage.setItem("gs:token", result.token);
    const user = result.user;
    write("user", user);
    profile.set(user);
    return user;
  },
  logout: async () => {
    try { await api.request<{ ok: boolean }>("/auth/logout", { method: "POST" }); } catch { /* local sign-out still works offline */ }
    localStorage.removeItem("gs:token");
    localStorage.removeItem("gs:user");
  },
};
export const reviews = {
  all: () => read<Review[]>("reviews", []),
  forGame: (id: string) => reviews.all().filter((r) => r.gameId === id),
  add: (r: Review) => write("reviews", [r, ...reviews.all()]),
};

export type SignedInUser = ReturnType<typeof auth.get>;
