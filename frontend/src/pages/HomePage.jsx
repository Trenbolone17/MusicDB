import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useHome } from '../api/featured.js';
import SearchIcon from '../components/SearchIcon.jsx';
import SiteName from '../components/SiteName.jsx';
import { toRows } from '../lib/rows.js';
import useDocumentTitle from '../lib/useDocumentTitle.js';

// The home page's tiles: where each one leads, and which part of GET /api/home supplies its
// preview pictures.
const TILES = [
  {
    title: 'Featured songs',
    href: '/featured/songs',
    empty: 'Nothing featured yet',
    pick: (data) => toRows('tracks', data.featured.tracks),
  },
  {
    title: 'Featured artists',
    href: '/featured/artists',
    empty: 'Nothing featured yet',
    pick: (data) => toRows('artists', data.featured.artists),
  },
  { title: 'Top songs', href: '/top/songs', empty: 'Nothing rated yet', pick: (data) => toRows('tracks', data.top.tracks) },
  {
    title: 'Top artists',
    href: '/top/artists',
    empty: 'Nothing rated yet',
    pick: (data) => toRows('artists', data.top.artists),
  },
];

export default function HomePage() {
  // No page title: the tab just reads "MusicDB" on the home page.
  useDocumentTitle(null);
  const home = useHome();

  return (
    <section className="flex flex-col items-center pt-6 sm:pt-12">
      <h1 className="text-3xl font-semibold"><SiteName /></h1>
      <p className="mt-2 text-center text-muted">Rate and review songs, albums, and artists.</p>

      <HomeSearch />

      <div className="mt-12 grid w-full grid-cols-2 gap-4 sm:grid-cols-4">
        {TILES.map((tile) => (
          // While the home data loads, or if it fails, the tiles still work as links; they
          // just have no pictures.
          <Tile
            key={tile.href}
            title={tile.title}
            href={tile.href}
            rows={home.data ? tile.pick(home.data) : null}
            emptyMessage={tile.empty}
          />
        ))}
      </div>
    </section>
  );
}

// Submitting opens the search page with the query, where results update as you keep typing.
function HomeSearch() {
  const [text, setText] = useState('');
  const navigate = useNavigate();

  function handleSubmit(event) {
    event.preventDefault();
    const q = text.trim();
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  }

  return (
    <form role="search" onSubmit={handleSubmit} className="mt-8 w-full max-w-xl">
      <label htmlFor="home-search" className="sr-only">
        Search artists, albums, and songs
      </label>
      <div className="flex items-center gap-3 border border-line bg-surface px-4 focus-within:border-accent">
        <SearchIcon className="size-5 shrink-0 text-muted" />
        <input
          id="home-search"
          type="search"
          autoComplete="off"
          placeholder="search MusicDB"
          value={text}
          onChange={(event) => setText(event.target.value)}
          className="w-full bg-transparent py-3 text-lg outline-none placeholder:text-muted"
        />
        <button type="submit" className="shrink-0 cursor-pointer text-sm text-accent hover:underline">
          Search
        </button>
      </div>
    </form>
  );
}

// A square link to a list page. Its background previews the list: four pictures in a 2×2
// grid when there are enough, otherwise the first one alone. `rows` is null while loading
// (or after an error); an empty list says so in the tile.
function Tile({ title, href, rows, emptyMessage }) {
  // Pictures are hotlinked from other sites and some links are dead; a failed one is dropped
  // and the preview is laid out again from the rest.
  const [failed, setFailed] = useState(() => new Set());
  // Songs from the same album share a cover, so repeats are dropped.
  const images = [...new Set((rows ?? []).map((row) => row.image).filter((src) => src && !failed.has(src)))];
  const shown = images.length >= 4 ? images.slice(0, 4) : images.slice(0, 1);

  return (
    <Link
      to={href}
      className="group relative block aspect-square overflow-hidden bg-surface outline-offset-2 transition-colors hover:bg-line focus-visible:outline-2 focus-visible:outline-accent"
    >
      {shown.length > 0 && (
        <div
          aria-hidden="true"
          className={`grid size-full opacity-60 transition-opacity group-hover:opacity-90 ${shown.length === 4 ? 'grid-cols-2' : ''}`}
        >
          {shown.map((src) => (
            <img
              key={src}
              src={src}
              alt=""
              loading="lazy"
              onError={() => setFailed((previous) => new Set(previous).add(src))}
              className="size-full object-cover"
            />
          ))}
        </div>
      )}
      {rows?.length === 0 && (
        <span className="absolute inset-0 flex items-center justify-center p-4 text-center text-sm text-muted">
          {emptyMessage}
        </span>
      )}
      {/* A solid strip (no gradient) keeps the title readable over any picture. */}
      <span className="absolute inset-x-0 bottom-0 bg-bg/80 px-3 py-2 font-semibold transition-colors group-hover:text-accent">
        {title}
      </span>
    </Link>
  );
}
