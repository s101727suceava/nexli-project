import { useState } from "react";
import { api } from "../../services/api";

type ImportResult = { gameIds: string[]; ownedCount: number; matchedCount: number };

export function SteamImport({ onImport }: { onImport: (ids: string[]) => void }) {
  const [steamId, setSteamId] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const importGames = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    try {
      const result = await api.request<ImportResult>("/steam/import", {
        method: "POST",
        body: JSON.stringify({ steamId }),
      });
      onImport(result.gameIds);
      setMsg(`Added ${result.matchedCount} games from your public Steam library. ${result.ownedCount - result.matchedCount} were not in Nexli's catalogue.`);
    } catch (error) {
      setMsg(error instanceof Error ? error.message : "Could not import your Steam library.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="steam-import">
      <div>
        <h2>Import from Steam</h2>
        <p>Enter your SteamID64 to add matching games from your public library to Favorites.</p>
      </div>
      <form onSubmit={importGames}>
        <label htmlFor="steam-id">SteamID64</label>
        <input id="steam-id" value={steamId} onChange={(e) => setSteamId(e.target.value)} inputMode="numeric" placeholder="17-digit SteamID64" pattern="[0-9]{17}" required />
        <button className="button secondary" disabled={busy}>{busy ? "Importing…" : "Import games"}</button>
      </form>
      <small>Your Steam Game Details must be public. The import only adds games that are also in Nexli’s catalogue.</small>
      {msg && <p className="form-message">{msg}</p>}
    </section>
  );
}
