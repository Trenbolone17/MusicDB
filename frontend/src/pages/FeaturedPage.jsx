import { useFeatured } from '../api/featured.js';
import QueryState from '../components/QueryState.jsx';
import RankedList from '../components/RankedList.jsx';
import Section from '../components/Section.jsx';
import { toRows } from '../lib/rows.js';
import useDocumentTitle from '../lib/useDocumentTitle.js';

const GROUPS = [
  ['tracks', 'Songs'],
  ['albums', 'Albums'],
  ['artists', 'Artists'],
];

// /featured lists every kind of pick; /featured/songs and /featured/artists (the home page
// tiles) pass `type` to list just one.
const SINGLE_TYPE_TITLES = { tracks: 'Featured songs', artists: 'Featured artists' };

export default function FeaturedPage({ type }) {
  const title = SINGLE_TYPE_TITLES[type] ?? 'Featured';
  useDocumentTitle(title);
  const featured = useFeatured();
  const groups = type ? GROUPS.filter(([key]) => key === type) : GROUPS;

  return (
    <section>
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="mt-2 text-sm text-muted">Hand-picked by the people who run Songboard.</p>

      <QueryState
        query={featured}
        loadingMessage="Loading featured picks…"
        isEmpty={(data) => groups.every(([key]) => data[key].length === 0)}
        emptyMessage="Nothing has been featured yet."
      >
        {(data) =>
          type ? (
            <div className="mt-6">
              <RankedList rows={toRows(type, data[type])} />
            </div>
          ) : (
            groups
              .filter(([key]) => data[key].length > 0)
              .map(([key, groupTitle]) => (
                <Section key={key} title={groupTitle}>
                  <RankedList rows={toRows(key, data[key])} />
                </Section>
              ))
          )
        }
      </QueryState>
    </section>
  );
}
