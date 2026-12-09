import type { ReactNode } from "react";
import { ChevronDown, Search, Trash2 } from "lucide-react";

export type Filters = {
  q: string;
  genre: string;
  platform: string;
  rating: number;
  sort: string;
};

type Props = {
  filters: Filters;
  genres: string[];
  platforms: string[];
  onChange: (next: Partial<Filters>) => void;
  onClear: () => void;
};

function SelectField({ label, value, onChange, children }: {
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  children: ReactNode;
}) {
  return (
    <label className="select-wrap">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {children}
      </select>
      <ChevronDown size={14} />
    </label>
  );
}

export function CatalogFilters({ filters, genres, platforms, onChange, onClear }: Props) {
  return (
    <div className="filter-panel">
      <label className="searchbox">
        <Search size={18} />
        <input value={filters.q} onChange={(e) => onChange({ q: e.target.value })} placeholder="Search games..." />
      </label>
      <SelectField label="Genre" value={filters.genre} onChange={(genre) => onChange({ genre })}>
        <option value="">All genres</option>
        {genres.map((x) => <option key={x}>{x}</option>)}
      </SelectField>
      <SelectField label="Platform" value={filters.platform} onChange={(platform) => onChange({ platform })}>
        <option value="">All platforms</option>
        {platforms.map((x) => <option key={x}>{x}</option>)}
      </SelectField>
      <SelectField label="Min. rating" value={filters.rating} onChange={(value) => onChange({ rating: Number(value) })}>
        <option value={0}>Any rating</option>
        <option value={7}>7.0+</option>
        <option value={8}>8.0+</option>
        <option value={9}>9.0+</option>
      </SelectField>
      <SelectField label="Sort by" value={filters.sort} onChange={(sort) => onChange({ sort })}>
        <option value="popular">Popularity</option>
        <option value="rating">Rating</option>
        <option value="date">Release date</option>
        <option value="title">A–Z</option>
      </SelectField>
      <button className="clear-btn" onClick={onClear}>
        <Trash2 size={15} /> Clear
      </button>
    </div>
  );
}
