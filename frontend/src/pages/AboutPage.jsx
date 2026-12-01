import useDocumentTitle from '../lib/useDocumentTitle.js';

const DATA_SOURCES = [
  ['MusicBrainz', 'https://musicbrainz.org', 'artists, albums, and tracks'],
  ['Cover Art Archive', 'https://coverartarchive.org', 'album covers'],
  ['Wikipedia', 'https://en.wikipedia.org', 'artist bios and photos'],
];

export default function AboutPage() {
  useDocumentTitle('About us');

  return (
    <section className="max-w-2xl">
      <h1 className="text-2xl font-semibold">About us</h1>

      <div className="mt-4 space-y-4">
        <p>
          Songboard is a place to rate and review songs, albums, and artists, and to see what everyone else thinks of
          them.
        </p>
        <p>Developed by a 22-year-old unemployed CS under graduate.</p>
      </div>

      <h2 className="mt-8 text-lg font-semibold">Where the music data comes from</h2>
      <ul className="mt-2 space-y-1 text-muted">
        {DATA_SOURCES.map(([name, url, what]) => (
          <li key={name}>
            <a href={url} target="_blank" rel="noreferrer" className="text-accent hover:underline">
              {name}
            </a>
            : {what}
          </li>
        ))}
      </ul>
    </section>
  );
}
