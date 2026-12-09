// Turns SteamSpy details into a record for the games table

const excludedGenres = /utilities|video production|audio production|design & illustration|animation & modeling|software training|web publishing|accounting/i;

const slug = (value) => value.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const normalizeTitle = (value) => value.toLowerCase().replace(/[^a-z0-9]/g, '');

// Returns null for software and for games with too few reviews
export function toGameRecord(detail, candidate, { legacyByTitle, records }) {
  if (!detail?.appid || !detail.name || excludedGenres.test(detail.genre || '')) return null;
  const appId = String(candidate.appid);
  const totalReviews = Number(detail.positive) + Number(detail.negative);
  if (totalReviews < 25) return null;

  const genreList = String(detail.genre || '').split(',').map((x) => x.trim()).filter(Boolean);
  const tags = Object.entries(detail.tags || {}).sort((a, b) => Number(b[1]) - Number(a[1])).map(([tag]) => tag);
  const genres = (genreList.length ? genreList : tags.slice(0, 3));
  const rating = Math.round((Number(detail.positive) / totalReviews) * 100) / 10;
  const ccu = Number(detail.ccu) || Number(candidate.ccu) || 0;
  const popularity = Math.min(99, Math.max(1, Math.round(15 + Math.log10(totalReviews + 1) * 7 + Math.log10(ccu + 1) * 9)));

  const old = legacyByTitle.get(normalizeTitle(detail.name));
  let id = old?.id || slug(detail.name) || appId;
  if (!old && records.has(id)) id = `${id}-${appId}`;
  const title = old?.title || detail.name;
  return {
    id,
    steamAppId: Number(appId),
    title,
    genre: old?.genre?.length ? old.genre : (genres.length ? genres : ['Steam']),
    platforms: old?.platforms?.length ? old.platforms : ['PC'],
    rating: old?.rating ?? rating,
    year: old?.year ?? 0,
    popularity,
    description: old?.description || `${title} is a Steam game. Its community rating is based on ${totalReviews.toLocaleString('en-US')} user reviews.`,
    image: old?.image || `https://cdn.akamai.steamstatic.com/steam/apps/${appId}/library_600x900.jpg`,
    source: old ? 'curated' : 'steamspy',
  };
}
