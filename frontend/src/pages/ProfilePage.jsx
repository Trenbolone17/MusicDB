import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { useProfile, useProfileReviews, useProfileTopTracks, useUpdateProfile } from '../api/users.js';
import { useAuth } from '../auth/AuthProvider.jsx';
import Button from '../components/Button.jsx';
import Cover from '../components/Cover.jsx';
import Pagination from '../components/Pagination.jsx';
import QueryState from '../components/QueryState.jsx';
import RankedList from '../components/RankedList.jsx';
import { RatingValue } from '../components/Rating.jsx';
import Section from '../components/Section.jsx';
import TextField from '../components/TextField.jsx';
import { COUNTRIES, countryName } from '../lib/countries.js';
import { formatDate, formatRating, pluralize } from '../lib/format.js';
import useDocumentTitle from '../lib/useDocumentTitle.js';
import NotFoundPage from './NotFoundPage.jsx';

const TARGET_PATHS = { artist: 'artists', album: 'albums', track: 'tracks' };
// Matches the server's limit (PATCH /api/me) and the database constraint.
const BIO_MAX_LENGTH = 100;

export default function ProfilePage() {
  const { username } = useParams();
  const profile = useProfile(username);
  const { user } = useAuth();
  useDocumentTitle(profile.data?.displayName);

  return (
    <QueryState query={profile} loadingMessage="Loading profile…" notFound={<NotFoundPage title="User not found" />}>
      {(data) => <ProfileDetails profile={data} isOwn={user?.username === data.username} />}
    </QueryState>
  );
}

function ProfileDetails({ profile, isOwn }) {
  return (
    <article>
      <header className="flex flex-col gap-6 sm:flex-row sm:items-end">
        <Cover src={profile.avatarUrl} alt={profile.displayName} placeholder="No photo" className="w-32 shrink-0" />
        <div className="min-w-0">
          <h1 className="text-3xl font-semibold break-words">{profile.displayName}</h1>
          <p className="mt-1 text-sm text-muted">
            @{profile.username} · Joined {formatDate(profile.createdAt)}
          </p>
          {isOwn && <OwnAccountLinks />}
        </div>
      </header>

      <AboutSection profile={profile} isOwn={isOwn} />

      <Section title="Stats">
        <Stats profile={profile} />
      </Section>

      <Section title="Top rated songs">
        <TopTracks username={profile.username} />
      </Section>

      <Section title="Recent reviews">
        <Reviews username={profile.username} />
      </Section>
    </article>
  );
}

// Settings and log-out on your own profile. The nav's account menu opens on hover, which
// touch screens don't have, so these links are the way there on a phone.
function OwnAccountLinks() {
  const { logout } = useAuth();
  return (
    <p className="mt-3 flex gap-4 text-sm">
      <Link to="/settings" className="text-accent hover:underline">
        Settings
      </Link>
      <button type="button" onClick={logout} className="cursor-pointer text-muted hover:text-fg">
        Log out
      </button>
    </p>
  );
}

// Name, country, and bio. On your own profile an Edit button swaps them for a form.
function AboutSection({ profile, isOwn }) {
  const [editing, setEditing] = useState(false);

  return (
    <section className="mt-10 border-t border-line pt-6">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-lg font-semibold">Profile</h2>
        {isOwn && !editing && (
          <button type="button" onClick={() => setEditing(true)} className="cursor-pointer text-sm text-accent hover:underline">
            Edit
          </button>
        )}
      </div>
      {editing ? (
        <ProfileForm profile={profile} onDone={() => setEditing(false)} />
      ) : (
        <dl className="mt-4 grid max-w-xl grid-cols-[7rem_1fr] gap-x-4 gap-y-3 text-sm">
          <Detail label="Name" value={profile.displayName} />
          <Detail label="Country" value={countryName(profile.country)} />
          <Detail label="Bio" value={profile.bio} />
        </dl>
      )}
    </section>
  );
}

function Detail({ label, value }) {
  return (
    <>
      <dt className="text-muted">{label}</dt>
      <dd className={`break-words ${value ? '' : 'text-muted'}`}>{value || 'Not set'}</dd>
    </>
  );
}

function ProfileForm({ profile, onDone }) {
  const { setUser } = useAuth();
  const [values, setValues] = useState({
    displayName: profile.displayName,
    country: profile.country ?? '',
    bio: profile.bio ?? '',
  });
  const update = useUpdateProfile();
  // Errors the API ties to a field go under that input; anything else shows above the form.
  const fieldErrors = update.error?.details?.fields ?? {};
  const formError = update.error && !update.error.details?.fields ? update.error.message : null;
  const change = (event) => setValues((previous) => ({ ...previous, [event.target.name]: event.target.value }));

  return (
    <form
      className="mt-4 max-w-md space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        update.mutate(
          { ...values, country: values.country || null },
          {
            onSuccess: (data) => {
              setUser(data.user);
              onDone();
            },
          },
        );
      }}
    >
      {formError && (
        <p role="alert" className="text-sm text-danger">
          {formError}
        </p>
      )}
      <TextField label="Name" name="displayName" value={values.displayName} onChange={change} error={fieldErrors.displayName} maxLength={50} required />

      <div>
        <label htmlFor="field-country" className="block text-sm">
          Country
        </label>
        <select
          id="field-country"
          name="country"
          value={values.country}
          onChange={change}
          className={`mt-1 block w-full border bg-bg px-3 py-2 outline-none focus:border-accent ${fieldErrors.country ? 'border-danger' : 'border-line'}`}
        >
          <option value="">Not set</option>
          {COUNTRIES.map(({ code, name }) => (
            <option key={code} value={code}>
              {name}
            </option>
          ))}
        </select>
        {fieldErrors.country && <p className="mt-1 text-xs text-danger">{fieldErrors.country}</p>}
      </div>

      <div>
        <label htmlFor="field-bio" className="block text-sm">
          Bio
        </label>
        <textarea
          id="field-bio"
          name="bio"
          rows={2}
          maxLength={BIO_MAX_LENGTH}
          value={values.bio}
          onChange={change}
          className={`mt-1 block w-full border bg-transparent px-3 py-2 outline-none focus:border-accent ${fieldErrors.bio ? 'border-danger' : 'border-line'}`}
        />
        <p className={`mt-1 text-xs ${fieldErrors.bio ? 'text-danger' : 'text-muted'}`}>
          {fieldErrors.bio ?? `${values.bio.length}/${BIO_MAX_LENGTH} characters`}
        </p>
      </div>

      <div className="flex items-center gap-4">
        <Button type="submit" disabled={update.isPending}>
          {update.isPending ? 'Saving…' : 'Save'}
        </Button>
        <button type="button" onClick={onDone} className="cursor-pointer text-sm text-muted hover:text-fg">
          Cancel
        </button>
      </div>
    </form>
  );
}

// "Rated" counts every rating; "reviewed" only those written up with text.
function Stats({ profile }) {
  const { stats } = profile;
  const items = [
    ['Songs rated', stats.songsRated],
    ['Songs reviewed', stats.songsReviewed],
    ['Artists rated', stats.artistsRated],
    ['Artists reviewed', stats.artistsReviewed],
  ];

  return (
    <>
      <dl className="grid grid-cols-2 gap-6 sm:grid-cols-4">
        {items.map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="mt-1 text-2xl font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      {profile.ratingCount > 0 && (
        <p className="mt-4 text-sm text-muted">
          Average rating given: {formatRating(profile.averageGiven)} across {pluralize(profile.ratingCount, 'rating')}
        </p>
      )}
    </>
  );
}

function TopTracks({ username }) {
  const topTracks = useProfileTopTracks(username);
  return (
    <QueryState query={topTracks} loadingMessage="Loading…" emptyMessage="No songs rated yet.">
      {(data) => (
        <RankedList
          rows={data.items.map((item) => ({
            href: `/tracks/${item.id}`,
            image: item.album.coverUrl,
            imageAlt: `${item.album.title} cover`,
            title: item.title,
            subtitle: `${item.credit ?? item.artist.name} · ${item.album.title} · rated ${item.givenRating}`,
            ratingAverage: item.ratingAverage,
            ratingCount: item.ratingCount,
          }))}
        />
      )}
    </QueryState>
  );
}

function Reviews({ username }) {
  const [page, setPage] = useState(1);
  const reviews = useProfileReviews(username, page);
  return (
    <QueryState query={reviews} loadingMessage="Loading…" emptyMessage="No written reviews yet.">
      {(data) => (
        <>
          <ol className="divide-y divide-line">
            {data.items.map((review) => (
              <li key={review.id} className="py-4">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-sm">
                  <p className="min-w-0">
                    <Link to={`/${TARGET_PATHS[review.target.type]}/${review.target.id}`} className="font-medium hover:text-accent">
                      {review.target.title}
                    </Link>
                    {review.target.subtitle && <span className="text-muted"> · {review.target.subtitle}</span>}
                    <span className="text-muted"> · {formatDate(review.createdAt)}</span>
                  </p>
                  <RatingValue rating={review.rating} />
                </div>
                <p className="mt-2 text-sm whitespace-pre-line">{review.body}</p>
              </li>
            ))}
          </ol>
          <Pagination page={data.page} pageSize={data.pageSize} total={data.total} onPageChange={setPage} />
        </>
      )}
    </QueryState>
  );
}
