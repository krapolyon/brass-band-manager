import { useQueryClient } from '@tanstack/react-query';
import type { TFunction } from 'i18next';
import { useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { AlertCard } from '../../components/AlertCard.tsx';
import { Button } from '../../components/Button.tsx';
import { Chip } from '../../components/Chip.tsx';
import { GigCardLoading } from '../../components/GigCard.tsx';
import { GigHero } from '../../components/GigHero.tsx';
import { GigPicture } from '../../components/GigPicture.tsx';
import { Icon } from '../../components/Icon.tsx';
import { Message } from '../../components/Message.tsx';
import { SongRow } from '../../components/SongRow.tsx';
import { dayOf, type GigSummary, isBehind, isOpen, isOver, useGig, useGigs } from '../../gigs.ts';
import { useSections } from '../../members.ts';
import { useMe } from '../../session.ts';
import { type SongSummary, useSongs } from '../../songs.ts';
import { AppLayout } from '../AppLayout.tsx';
import { PendingMigrationsNotice } from '../band/BandMigrationsScreen.tsx';
import { AnswerableGig } from '../gigs/AnswerableGig.tsx';
import { OwnAnswerChip, StatusChip } from '../gigs/chips.tsx';
import { meetingText, shortPlace, whereText } from '../gigs/format.ts';
import { mapsUrl } from '../gigs/GigView.tsx';
import { MiniPlayer, usePlayer } from '../songs/Player.tsx';
import './home.css';

/** A gig is new for 15 days after members first saw it (model/gigs.md, "New"). */
const NEW_FOR = 15 * 86_400_000;

/** How many gigs "Plans à venir" shows before the button that leads to the others. */
const SHOWN_GIGS = 3;

/** How many songs "Nouveaux au répertoire" shows. */
const NEW_SONGS = 3;

const startOfDay = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

/** The clock of the device, read again from time to time: the day changes, a gig stops being new. */
function useNow(every = 30_000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), every);
    return () => clearInterval(timer);
  }, [every]);
  return now;
}

/** The confirmed gig of the day: from the start of its first day until it is past. */
const isToday = (gig: GigSummary, now: Date) =>
  gig.status === 'CONFIRMED' && dayOf(gig.startsOn) <= now && !isOver(gig, now);

/** The member owes an answer for one slot at least. */
const waits = (gig: GigSummary, now: Date) =>
  isOpen(gig, now) && gig.slots.some((slot) => slot.ownAnswer === null);

const isNew = (gig: GigSummary, now: Date) =>
  gig.status !== 'DRAFT' &&
  gig.proposedAt !== null &&
  now.getTime() - Date.parse(gig.proposedAt) < NEW_FOR;

/** "Proposé hier": the day members first saw the gig, in relative words. */
function proposedText(t: TFunction, proposedAt: string, now: Date, language: string): string {
  const days = Math.round((startOfDay(now) - startOfDay(new Date(proposedAt))) / 86_400_000);
  const when = new Intl.RelativeTimeFormat(language, { numeric: 'auto' }).format(-days, 'day');
  return t('gig.proposed', { when });
}

// Figma: page Home. The first screen after sign-in: the gig of the day, an
// alert when gigs wait for an answer of the member, the next three gigs, every
// gig without an answer, and the latest songs (1.2.0, #92; model/gigs.md, "The
// home screen"; model/songs.md, "The latest songs"). From the desktop width
// the songs are in a column on the right.
export function HomeScreen() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const me = useMe().data;
  const gigs = useGigs(false);
  const sections = useSections().data;
  const songs = useSongs().data;
  const player = usePlayer();
  const now = useNow();
  // The gig just answered for, and the block it was in: the focus follows it
  // once the lists have changed.
  const [answered, setAnswered] = useState<{ block: Block; id: number } | null>(null);
  const [hasSaved, setSaved] = useState(false);
  const comingTitle = useRef<HTMLHeadingElement>(null);
  const waitingTitle = useRef<HTMLHeadingElement>(null);

  // As in the list of gigs, without the gigs to close: they are not to come.
  const coming = (gigs.data ?? []).filter(
    (gig) => gig.status !== 'CANCELLED' && !isBehind(gig, now),
  );
  // Two gigs on the same day: the one that meets first comes first.
  const heroes = coming
    .filter((gig) => isToday(gig, now))
    .sort((a, b) => (a.meetingTime ?? '').localeCompare(b.meetingTime ?? ''));
  // The gig of the day is in neither block, so the alert leaves it out: its
  // answer is given on its own screen.
  const listed = coming.filter((gig) => !isToday(gig, now));
  const waiting = listed.filter((gig) => waits(gig, now));
  const newCount = waiting.filter((gig) => isNew(gig, now)).length;
  const next = listed.slice(0, SHOWN_GIGS);
  const others = listed.length - next.length;

  // The four answers leave the card once one is given, and the card leaves the
  // gigs without an answer: the focus goes to the card, else to the title of
  // its block, else to the gigs to come, never nowhere.
  useEffect(() => {
    if (answered === null) return;
    const card = document.getElementById(`home-${answered.block}-${answered.id}`);
    (card?.querySelector('a') ?? waitingTitle.current ?? comingTitle.current)?.focus();
    setAnswered(null);
  }, [answered]);

  const inProgress = (songs ?? [])
    .filter((song) => song.status === 'IN_PROGRESS')
    .sort((a, b) => a.name.localeCompare(b.name, i18n.language));
  // The day a song entered the repertoire; the same day, the last one created
  // first; a song without that day, last.
  const newSongs = (songs ?? [])
    .filter((song) => song.status === 'IN_REPERTOIRE')
    .sort((a, b) => (b.inRepertoireOn ?? '').localeCompare(a.inRepertoireOn ?? '') || b.id - a.id)
    .slice(0, NEW_SONGS);

  const card = (block: Block) => (gig: GigSummary) => (
    <AnswerableGig
      key={gig.id}
      id={`home-${block}-${gig.id}`}
      gig={gig}
      sections={sections}
      language={i18n.language}
      now={now}
      newText={
        isNew(gig, now) && gig.proposedAt
          ? proposedText(t, gig.proposedAt, now, i18n.language)
          : undefined
      }
      onAnswered={() => {
        setAnswered({ block, id: gig.id });
        setSaved(true);
      }}
    />
  );

  const subtitle = !gigs.isSuccess
    ? undefined
    : heroes.length > 0
      ? t('home.gigDay')
      : waiting.length === 0
        ? t('home.upToDate')
        : undefined;

  return (
    <AppLayout
      current="home"
      title={t('home.greeting', { nickname: me?.nickname ?? '' })}
      subtitle={subtitle}
      width="centred"
    >
      <div className="home" data-playing={player.song ? 'true' : undefined}>
        <div className="home-main">
          {/* For an admin, while the database is behind the code. Not drawn in Figma. */}
          <PendingMigrationsNotice />

          {heroes.map((gig) => (
            <HomeHero key={gig.id} gig={gig} language={i18n.language} now={now} />
          ))}

          {waiting.length > 0 && (
            <AlertCard
              text={t('home.toAnswer.count', { count: waiting.length })}
              detail={newCount > 0 ? t('home.toAnswer.new', { count: newCount }) : undefined}
            >
              <Button
                kind="secondary"
                size="small"
                icon="ArrowDown"
                onClick={() => {
                  // The focus goes with the eyes: the title, then its gigs.
                  waitingTitle.current?.focus({ preventScroll: true });
                  waitingTitle.current?.scrollIntoView({ block: 'start' });
                }}
              >
                {t('home.toAnswer.see', { count: waiting.length })}
              </Button>
            </AlertCard>
          )}

          {/* A day when the gig of the day is the only one to come has no list. */}
          {!(gigs.isSuccess && heroes.length > 0 && listed.length === 0) && (
            <section className="home-gigs" aria-labelledby="home-gigs-title">
              <h2 className="textHeading" id="home-gigs-title" ref={comingTitle} tabIndex={-1}>
                {t('home.gigs.title')}
              </h2>

              {gigs.isPending && (
                <div className="home-cards">
                  <p role="status" className="visuallyHidden">
                    {t('gigs.list.loading')}
                  </p>
                  <GigCardLoading />
                  <GigCardLoading />
                  <GigCardLoading />
                </div>
              )}
              {gigs.isError && (
                <>
                  <Message kind="danger">{t('gigs.list.error')}</Message>
                  <Button
                    kind="secondary"
                    icon="RotateCw"
                    onClick={() => queryClient.invalidateQueries({ queryKey: ['gigs'] })}
                  >
                    {t('gigs.list.retry')}
                  </Button>
                </>
              )}
              {gigs.isSuccess && coming.length === 0 && (
                <div className="home-nothing">
                  <Icon name="Calendar" size={32} />
                  <h3 className="textHeading">{t('gigs.list.emptyTitle')}</h3>
                  <p className="textBody">{t('gigs.list.emptyMember')}</p>
                </div>
              )}
              {next.length > 0 && <ul className="home-cards">{next.map(card('coming'))}</ul>}
              {others > 0 && (
                <Button kind="secondary" onClick={() => navigate('/gigs')}>
                  {t('home.gigs.more', { count: others })}
                </Button>
              )}
            </section>
          )}
          {waiting.length > 0 && (
            <section className="home-gigs" aria-labelledby="home-waiting-title">
              <div className="home-heading">
                <h2
                  className="textHeading"
                  id="home-waiting-title"
                  ref={waitingTitle}
                  tabIndex={-1}
                >
                  {t('home.waiting.title')}
                </h2>
                <Chip kind="accent">
                  <span aria-hidden="true">{waiting.length}</span>
                  <span className="visuallyHidden">
                    {t('home.waiting.count', { count: waiting.length })}
                  </span>
                </Chip>
              </div>
              <ul className="home-cards">{waiting.map(card('waiting'))}</ul>
            </section>
          )}
          {/* Said to screen readers: the answer is saved as soon as it is chosen.
              Here, not in the card: the card can leave with its answer. */}
          <p className="visuallyHidden" role="status">
            {hasSaved ? t('gigs.gig.saved') : ''}
          </p>
        </div>

        {inProgress.length + newSongs.length > 0 && (
          <section className="home-songs" aria-labelledby="home-songs-title">
            <h2 className="textHeading" id="home-songs-title">
              {t('home.latestSongs.title')}
            </h2>
            <div className="home-songsCard">
              <SongGroup title={t('home.latestSongs.inProgress')} songs={inProgress} />
              <SongGroup title={t('home.latestSongs.new')} songs={newSongs} />
            </div>
          </section>
        )}
      </div>
      <MiniPlayer />
    </AppLayout>
  );
}

/** The two blocks of gigs. The same gig can be in both. */
type Block = 'coming' | 'waiting';

// One group of the latest songs. Without a song it is not shown.
function SongGroup({ title, songs }: { title: string; songs: SongSummary[] }) {
  const id = useId();
  if (songs.length === 0) return null;
  return (
    <>
      <h3 className="home-songsLabel textLabel" id={id}>
        {title}
      </h3>
      <ul aria-labelledby={id}>
        {songs.map((song) => (
          <li key={song.id}>
            <SongRow song={song} to={`/songs/${song.id}`} />
          </li>
        ))}
      </ul>
    </>
  );
}

type HomeHeroProps = { gig: GigSummary; language: string; now: Date };

// The confirmed gig of the day. The list of gigs does not carry its
// costumes, its address nor its coordinates: they are asked with the gig.
function HomeHero({ gig, language, now }: HomeHeroProps) {
  const { t } = useTranslation();
  const full = useGig(gig.id).data;
  const maps = full ? mapsUrl(full) : null;

  // "Aujourd'hui", and how long before the band meets on the first day; once
  // the time has come, and on the next days of a gig of several days, that
  // the gig is in progress.
  const isFirstDay = dayOf(gig.startsOn).getTime() === startOfDay(now);
  let moment: string | null = null;
  if (!isFirstDay) {
    moment = t('gigs.status.inProgress');
  } else if (gig.meetingTime) {
    const [hours, minutes] = gig.meetingTime.split(':').map(Number);
    const meeting = dayOf(gig.startsOn);
    meeting.setHours(hours ?? 0, minutes ?? 0);
    const left = Math.round((meeting.getTime() - now.getTime()) / 60_000);
    const relative = new Intl.RelativeTimeFormat(language, { style: 'short' });
    moment =
      left <= 0
        ? t('gigs.status.inProgress')
        : t('home.hero.meetingIn', {
            when:
              left < 60
                ? relative.format(left, 'minute')
                : relative.format(Math.round(left / 60), 'hour'),
          });
  }

  return (
    <GigHero
      kicker={[t('home.hero.today'), moment].filter(Boolean).join(' · ')}
      name={gig.name}
      when={meetingText(t, gig, language) ?? undefined}
      where={(full ? whereText(full) : shortPlace(gig)) || undefined}
      to={`/gigs/${gig.id}`}
      picture={
        full && (
          <GigPicture
            status={full.status}
            costumePictures={full.costumes.flatMap((costume) =>
              costume.pictureUrl ? [costume.pictureUrl] : [],
            )}
          />
        )
      }
      action={
        maps && (
          <Button
            size="small"
            icon="MapPin"
            onClick={() => window.open(maps, '_blank', 'noopener,noreferrer')}
          >
            {t('gigs.gig.go')}
          </Button>
        )
      }
    >
      <StatusChip gig={gig} />
      <OwnAnswerChip gig={gig} />
    </GigHero>
  );
}
