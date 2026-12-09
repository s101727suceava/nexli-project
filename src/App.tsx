import { useEffect, useState } from "react";
import { Link, Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { GameCard } from "./components/GameCard";
import { CatalogContext } from "./context/CatalogContext";
import { useCatalogGames } from "./hooks/useCatalogGames";
import { useFavorites } from "./hooks/useFavorites";
import { useTheme } from "./hooks/useTheme";
import { AuthPage } from "./pages/AuthPage";
import { CatalogPage } from "./pages/CatalogPage";
import { FavoritesPage } from "./pages/FavoritesPage";
import { GameDetailsPage } from "./pages/GameDetailsPage";
import { HomePage } from "./pages/HomePage";
import { ProfilePage } from "./pages/ProfilePage";
import { RecommendationsPage } from "./pages/RecommendationsPage";
import { ReviewsPage } from "./pages/ReviewsPage";
import { TrendingPage } from "./pages/TrendingPage";
import { auth } from "./services/storage";
import type { Game } from "./types";

function App() {
  const [user, setUser] = useState(auth.get());
  useEffect(() => {
    const signedOut = () => setUser(null);
    window.addEventListener("nexli:signed-out", signedOut);
    return () => window.removeEventListener("nexli:signed-out", signedOut);
  }, []);
  const catalog = useCatalogGames();
  const { theme, toggleTheme } = useTheme();
  const { fav, userDataReady, toggle, importFavorites } = useFavorites(user);

  const card = (g: Game) => (
    <GameCard key={g.id} game={g} favorite={fav.includes(g.id)} onToggle={() => toggle(g.id)} />
  );
  const authRoute = (mode: "login" | "register") =>
    user ? <Navigate to="/profile" replace /> : <AuthPage mode={mode} setUser={setUser} />;

  return (
    <CatalogContext.Provider value={catalog}>
      <Layout isSignedIn={Boolean(user)} theme={theme} onToggleTheme={toggleTheme}>
        <Routes>
          <Route path="/" element={<HomePage card={card} fav={fav} toggle={toggle} />} />
          <Route path="/games" element={<CatalogPage card={card} />} />
          <Route path="/trending" element={<TrendingPage card={card} />} />
          <Route
            path="/recommendations"
            element={<RecommendationsPage fav={fav} toggle={toggle} user={user} userDataReady={userDataReady} />}
          />
          <Route path="/games/:id" element={<GameDetailsPage fav={fav} toggle={toggle} />} />
          <Route path="/favorites" element={<FavoritesPage card={card} onImportFavorites={importFavorites} />} />
          <Route path="/reviews" element={<ReviewsPage />} />
          <Route path="/profile" element={<ProfilePage user={user} setUser={setUser} fav={fav} card={card} />} />
          <Route path="/login" element={authRoute("login")} />
          <Route path="/register" element={authRoute("register")} />
          <Route
            path="*"
            element={
              <div className="empty">
                <h1>Page not found</h1>
                <Link to="/">Back to Nexli</Link>
              </div>
            }
          />
        </Routes>
      </Layout>
    </CatalogContext.Provider>
  );
}

export default App;
