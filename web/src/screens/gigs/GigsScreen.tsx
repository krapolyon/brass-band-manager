import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router';
import { Button } from '../../components/Button.tsx';
import { FilterChip } from '../../components/FilterChip.tsx';
import { GigCardLoading } from '../../components/GigCard.tsx';
import { Icon } from '../../components/Icon.tsx';
import { IconButton } from '../../components/IconButton.tsx';
import { Message } from '../../components/Message.tsx';
import { type GigSummary, isBehind, isOpen, momentOf, useGigs } from '../../gigs.ts';
import { useSections } from '../../members.ts';
import { useMe } from '../../session.ts';
import { AppLayout } from '../AppLayout.tsx';
import { useIsDesktop } from '../songs/device.ts';
import { AnswerableGig } from './AnswerableGig.tsx';
import { monthTitle } from './format.ts';
import { GigView } from './GigView.tsx';
import './gigs.css';

/** A gig that waits for who may edit it: a draft, or a gig that was not played and whose date has passed. */
const isToHandle = (gig: GigSummary) =>
  gig.canEdit && (gig.status === 'DRAFT' || momentOf(gig) === 'toClose');

// Figma: Gigs / List (sections 1 and 8), and from the desktop width the list
// beside the gig (section 12). The gigs to come, by month, the nearest first;
// drafts and gigs to close before them, under "À traiter", for who may edit
// them. Two filters, off when the screen opens, show the cancelled gigs or
// the past ones alone (1.2.0, #88): one at a time, the past ones the most
// recent first. A gig that waits for one answer of the member asks for it
// under its card (#92; model/gigs.md, entry 1, "The list").
export function GigsScreen() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const params = useParams();
  const queryClient = useQueryClient();
  const me = useMe().data;
  const isDesktop = useIsDesktop();
  const [filter, setFilter] = useState<'cancelled' | 'past' | null>(null);
  // The gig just answered for: the focus goes back to its card.
  const [answeredId, setAnsweredId] = useState<number | null>(null);
  const [hasSaved, setSaved] = useState(false);
  const gigs = useGigs(filter !== null);
  const sections = useSections().data;

  const canManage = me?.permissions.includes('manageGigs') ?? false;
  const all = gigs.data ?? [];
  const toHandle = filter === null ? all.filter(isToHandle) : [];
  const coming = all.filter(
    (gig) => !isToHandle(gig) && gig.status !== 'CANCELLED' && !isBehind(gig),
  );
  const nearestFirst = (a: GigSummary, b: GigSummary) =>
    a.startsOn.localeCompare(b.startsOn) || a.id - b.id;
  // Cancelled and past: the most recent first.
  const listed =
    filter === 'cancelled'
      ? all.filter((gig) => gig.status === 'CANCELLED').sort((a, b) => nearestFirst(b, a))
      : filter === 'past'
        ? all.filter((gig) => momentOf(gig) === 'past').sort((a, b) => nearestFirst(b, a))
        : [...coming].sort(nearestFirst);
  const months = [...new Set(listed.map((gig) => gig.startsOn.slice(0, 7)))];

  // On a desktop a gig sits beside the list: the one the address names, or
  // the first of the list.
  const asked = params.id ? Number(params.id) : null;
  const first = toHandle[0] ?? listed[0];
  const openId = asked ?? (isDesktop ? (first?.id ?? null) : null);
  // It is written in the address, so that the gig stays open when an action
  // moves it in the list.
  const firstId = first?.id;
  useEffect(() => {
    if (isDesktop && asked === null && firstId !== undefined) {
      navigate(`/gigs/${firstId}`, { replace: true });
    }
  }, [isDesktop, asked, firstId, navigate]);

  // The four answers leave the card once one is given: the focus goes to the
  // card, never nowhere.
  useEffect(() => {
    if (answeredId === null) return;
    document.getElementById(`gigs-gig-${answeredId}`)?.querySelector('a')?.focus();
    setAnsweredId(null);
  }, [answeredId]);

  // Below the desktop width a gig takes the whole screen.
  if (!isDesktop && asked !== null) {
    return (
      <main className="gigs-screen">
        <GigView key={asked} gigId={asked} back="/gigs" />
      </main>
    );
  }

  const comingText = t('gigs.list.coming', { count: coming.length });
  const owed = coming.filter(
    (gig) => isOpen(gig) && gig.slots.some((slot) => slot.ownAnswer === null),
  ).length;
  const subtitle = !gigs.isSuccess
    ? undefined
    : filter !== null
      ? t(`gigs.list.${filter}`, { count: listed.length })
      : toHandle.length > 0
        ? t('gigs.list.toHandle', { coming: comingText, count: toHandle.length })
        : canManage
          ? t('gigs.list.noneToHandle', { coming: comingText })
          : owed > 0
            ? t('gigs.list.toAnswer', { coming: comingText, count: owed })
            : t('gigs.list.noneToAnswer', { coming: comingText });

  const card = (gig: GigSummary) => (
    <AnswerableGig
      key={gig.id}
      id={`gigs-gig-${gig.id}`}
      gig={gig}
      sections={sections}
      language={i18n.language}
      selected={isDesktop && gig.id === openId}
      onAnswered={() => {
        setAnsweredId(gig.id);
        setSaved(true);
      }}
    />
  );
  const isEmpty = gigs.isSuccess && toHandle.length === 0 && listed.length === 0;

  return (
    <AppLayout
      current="gigs"
      title={t('gigs.list.title')}
      subtitle={subtitle}
      action={
        canManage && (
          // Figma, section 16: on a desktop, "Nouveau plan" beside the title.
          <span className="gigs-actions">
            <Button
              kind={isDesktop ? 'primary' : 'secondary'}
              size="small"
              icon="Plus"
              onClick={() => navigate('/gigs/new')}
            >
              {t(isDesktop ? 'gigs.list.addDesktop' : 'gigs.list.add')}
            </Button>
            <IconButton
              kind="glass"
              icon="List"
              label={t('gigs.overview.title')}
              onClick={() => navigate('/gigs/overview')}
            />
          </span>
        )
      }
    >
      <div className="gigs-split">
        <div className="gigs-list">
          <div className="gigs-filters">
            <FilterChip
              icon="Close"
              pressed={filter === 'cancelled'}
              onChange={(on) => setFilter(on ? 'cancelled' : null)}
            >
              {t('gigs.list.filterCancelled')}
            </FilterChip>
            <FilterChip
              icon="Archive"
              pressed={filter === 'past'}
              onChange={(on) => setFilter(on ? 'past' : null)}
            >
              {t('gigs.list.filterPast')}
            </FilterChip>
          </div>

          {gigs.isPending && (
            <div className="gigs-cards">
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
          {isEmpty && filter !== null && (
            <div className="gigs-nothing">
              <Icon name={filter === 'past' ? 'Archive' : 'CalendarRemove'} size={32} />
              <p className="textBody">{t(`gigs.list.${filter}Empty`)}</p>
            </div>
          )}
          {isEmpty && filter === null && (
            <>
              <div className="gigs-nothing">
                <Icon name="Calendar" size={32} />
                <h2 className="textHeading">{t('gigs.list.emptyTitle')}</h2>
                <p className="textBody">
                  {t(canManage ? 'gigs.list.emptyManager' : 'gigs.list.emptyMember')}
                </p>
              </div>
              {canManage && (
                <Button icon="Plus" onClick={() => navigate('/gigs/new')}>
                  {t('gigs.list.emptyAdd')}
                </Button>
              )}
            </>
          )}

          {toHandle.length > 0 && (
            <section className="gigs-month" aria-labelledby="gigs-toHandle">
              <h2 className="textLabel" id="gigs-toHandle">
                {t('gigs.list.toHandle')}
              </h2>
              <ul className="gigs-cards">{toHandle.map(card)}</ul>
            </section>
          )}
          {months.map((month) => (
            <section key={month} className="gigs-month" aria-labelledby={`gigs-${month}`}>
              <h2 className="textLabel" id={`gigs-${month}`}>
                {monthTitle(`${month}-01`, i18n.language, filter === 'past')}
              </h2>
              <ul className="gigs-cards">
                {listed.filter((gig) => gig.startsOn.startsWith(month)).map(card)}
              </ul>
            </section>
          ))}
          {/* Said to screen readers: the answer is saved as soon as it is chosen. */}
          <p className="visuallyHidden" role="status">
            {hasSaved ? t('gigs.gig.saved') : ''}
          </p>
        </div>
        {isDesktop && openId !== null && (
          <div className="gigs-pane">
            <GigView key={openId} gigId={openId} headingLevel={2} />
          </div>
        )}
      </div>
    </AppLayout>
  );
}
