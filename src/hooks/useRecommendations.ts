import { useEffect, useState } from "react";
import { api } from "../services/api";
import { preferences, type SignedInUser } from "../services/storage";
import type { RecommendationResponse, UserPreferences } from "../types";

// Loads account recommendations and keeps the preference form in sync with the server
export function useRecommendations(user: SignedInUser, userDataReady: boolean) {
  const [p, setP] = useState(preferences.get());
  const [saved, setSaved] = useState(false);
  const [community, setCommunity] = useState<RecommendationResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user || !userDataReady) {
      setCommunity(null);
      return;
    }
    setCommunity(null);
    setP(preferences.get());
    let active = true;
    setLoading(true);
    setError("");
    api.request<RecommendationResponse>("/recommendations")
      .then((data) => { if (active) setCommunity(data); })
      .catch((err) => { if (active) setError(err instanceof Error ? err.message : "Could not load community recommendations."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [user?.email, userDataReady]);

  const patch = (key: keyof UserPreferences, value: unknown) => {
    setP({ ...p, [key]: value });
    setSaved(false);
  };

  const toggleChoice = (key: "genres" | "platforms", value: string) =>
    patch(key, p[key].includes(value) ? p[key].filter((x) => x !== value) : [...p[key], value]);

  const refresh = async (prompt: string) => {
    preferences.set(p);
    setSaved(false);
    if (!user) {
      setSaved(true);
      return;
    }
    setLoading(true);
    setError("");
    try {
      await api.request("/user/preferences", { method: "PUT", body: JSON.stringify(p) });
      const data = await api.request<RecommendationResponse>("/recommendations", {
        method: "POST",
        body: JSON.stringify({ prompt: prompt.trim().slice(0, 600) }),
      });
      setCommunity(data);
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save preferences.");
    } finally {
      setLoading(false);
    }
  };

  return { p, saved, community, loading, error, patch, toggleChoice, refresh };
}
