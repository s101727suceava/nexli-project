import { useEffect, useState } from "react";
import { api } from "../services/api";
import { favorites, preferences, type SignedInUser } from "../services/storage";
import type { UserPreferences } from "../types";

export function useFavorites(user: SignedInUser) {
  const [fav, setFav] = useState(favorites.all());
  const [userDataReady, setUserDataReady] = useState(!user);

  useEffect(() => {
    let current = true;
    if (!user) {
      setUserDataReady(true);
      return () => { current = false; };
    }
    setUserDataReady(false);
    api.request<{ favoriteIds: string[]; preferences: UserPreferences }>("/user-data")
      .then((data) => {
        if (!current) return;
        favorites.set(data.favoriteIds);
        preferences.set(data.preferences);
        setFav(data.favoriteIds);
      })
      .catch((error) => console.error("Could not load account game data:", error))
      .finally(() => { if (current) setUserDataReady(true); });
    return () => { current = false; };
  }, [user?.email]);

  const applyServerList = (ids: string[]) => {
    favorites.set(ids);
    setFav(ids);
  };

  const toggle = (id: string) => {
    setFav(favorites.toggle(id));
    if (!user) return;
    api.request<{ favoriteIds: string[] }>("/user/favorites/toggle", {
      method: "POST",
      body: JSON.stringify({ gameId: id }),
    }).then((result) => applyServerList(result.favoriteIds))
      .catch((error) => console.error("Could not sync favorite with account:", error));
  };

  const importFavorites = (ids: string[]) => {
    const merged = [...new Set([...favorites.all(), ...ids])];
    applyServerList(merged);
    if (!user) return;
    api.request<{ favoriteIds: string[] }>("/user/favorites", {
      method: "PUT",
      body: JSON.stringify({ gameIds: merged }),
    }).then((result) => applyServerList(result.favoriteIds))
      .catch((error) => console.error("Could not sync imported favorites:", error));
  };

  return { fav, userDataReady, toggle, importFavorites };
}
