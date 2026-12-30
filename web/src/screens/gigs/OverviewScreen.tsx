import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../../api.ts';
import { Button } from '../../components/Button.tsx';
import { Chip } from '../../components/Chip.tsx';
import { GigOverviewRow } from '../../components/GigOverviewRow.tsx';
import { Icon } from '../../components/Icon.tsx';
import { Message } from '../../components/Message.tsx';
import {
  type Gig,
  type GigOverview,
  nearestSlot,
  sectionNames,
  useGigsOverview,
} from '../../gigs.ts';
import { useSections } from '../../members.ts';
import { useMe } from '../../session.ts';
import { AppLayout } from '../AppLayout.tsx';
import { StatusChip } from './chips.tsx';
import { shortDay, shortWhen } from './format.ts';
import { ManagePanel } from './ManagePanel.tsx';
import './gigs.css';

// Figma: Gigs / Overview (1.2.0, #91; model/gigs.md, "The overview"). For
// whoever manages gigs: every gig to come, the nearest first, with where it
// stands, and on the row "Valider" and "Relancer". One column at every width.
export function OverviewScreen() {
  const { t, i18n } = useTranslation();
  const queryClient = useQueryClient();
  const me = useMe().data;
  const canManage = me?.permissions.includes('manageGigs') ?? false;
  const overview = useGigsOverview(canManage);
  const sections = useSections().data;
  // The gig "Valider" asks about: a section has nobody.
  const [asked, setAsked] = useState<Gig | null>(null);
  const [isAsking, setAsking] = useState(false);
  const [said, setSaid] = useState('');
  const links = useRef(new Map<number, HTMLAnchorElement>());

  const keep = (saved: Gig) => {
    queryClient.setQueryData(['gig', saved.id], saved);
    return queryClient.invalidateQueries({ queryKey: ['gigs'] });
  };
  // The button leaves with what it did: the focus goes to the gig.
  const backTo = (gigId: number) => links.current.get(gigId)?.focus();

  const confirm = useMutation({
    mutationFn: async (gigId: number) => {
      // As it is now: an answer may have changed what it lacks since the list was read.
      const fresh = await api<Gig>(`/api/gigs/${gigId}`);
      if (!fresh.isPlayable) return { gig: fresh, isConfirmed: false };
      const saved = await api<Gig>(`/api/gigs/${gigId}/status`, {
        method: 'PUT',
        body: { status: 'CONFIRMED' },
      });
      return { gig: saved, isConfirmed: true };
    },
    onSuccess: ({ gig, isConfirmed }) => {
      if (!isConfirmed) {
        setAsked(gig);
        setAsking(true);
        return;
      }
      setSaid(t('gigs.overview.confirmed', { name: gig.name }));
      backTo(gig.id);
      return keep(gig);
    },
  });
  const remind = useMutation({
    mutationFn: (gigId: number) => api<Gig>(`/api/gigs/${gigId}/reminder`, { method: 'POST' }),
    onSuccess: (saved) => {
      setSaid(t('gigs.overview.remindedNamed', { name: saved.name }));
      return keep(saved);
    },
  });

  // Hiding is a comfort: the API refuses anyway.
  if (me && !canManage) {
    return (
      <AppLayout current="gigs" back="/gigs" width="form" title={t('manage.noRight.title')}>
        <Message>{t('gigs.overview.noRight')}</Message>
      </AppLayout>
    );
  }

  const gigs = overview.data;

  // Where the answers stand: one line, or one per slot when there are several,
  // each with its own counts. The reminder is that of the gig.
  const answerLines = (gig: GigOverview) => {
    const reminded =
      gig.remindedAt && gig.pendingCount > 0
        ? shortDay(new Date(gig.remindedAt), i18n.language)
        : null;
    const isSingle = gig.slots.length === 1;
    const lines: { key: string | number; text: string }[] = gig.slots.map((slot) => ({
      key: slot.id,
      text: [
        !isSingle && slot.name,
        t('gigs.whoComes.yesOf', { yes: slot.yesCount, count: slot.memberCount }),
        slot.pendingCount === 0
          ? t('gigs.overview.allAnswered')
          : t('gigs.overview.pending', { count: slot.pendingCount }),
        isSingle && reminded && t('gigs.overview.reminded', { day: reminded }),
      ]
        .filter(Boolean)
        .join(' · '),
    }));
    if (!isSingle && reminded) {
      lines.push({ key: 'reminded', text: t('gigs.overview.remindedOn', { day: reminded }) });
    }
    return lines;
  };

  const playableChip = (gig: GigOverview) => {
    const playable = gig.slots.filter((slot) => slot.isPlayable).length;
    if (playable > 0) {
      return (
        <Chip kind="success" icon="Check">
          {gig.slots.length > 1
            ? t('gigs.playable.onSlots', { count: playable })
            : t('gigs.playable.yes')}
        </Chip>
      );
    }
    const missing = sectionNames(sections, nearestSlot(gig.slots)?.missingSectionIds ?? []);
    return (
      <Chip kind="warning" icon="Alert">
        {missing.length > 0
          ? t('gigs.playable.missing', { sections: missing.join(', ') })
          : t('gigs.playable.notYet')}
      </Chip>
    );
  };

  return (
    <AppLayout
      current="gigs"
      back="/gigs"
      backLabel={t('nav.gigs')}
      width="form"
      title={t('gigs.overview.title')}
      subtitle={
        gigs && gigs.length > 0 ? t('gigs.overview.lead', { count: gigs.length }) : undefined
      }
    >
      <div className="gigs-overview">
        {overview.isPending && (
          <p role="status" className="gigs-muted">
            {t('gigs.list.loading')}
          </p>
        )}
        {overview.isError && (
          <>
            <Message kind="danger">{t('gigs.list.error')}</Message>
            <Button kind="secondary" icon="RotateCw" onClick={() => overview.refetch()}>
              {t('gigs.list.retry')}
            </Button>
          </>
        )}
        {confirm.isError && <Message kind="danger">{t('gigs.statusPanel.failed')}</Message>}
        {remind.isError && <Message kind="danger">{t('gigs.whoComes.remindFailed')}</Message>}
        {gigs?.length === 0 && (
          <div className="gigs-nothing">
            <Icon name="Calendar" size={32} />
            <h2 className="textHeading">{t('gigs.list.emptyTitle')}</h2>
            <p className="textBody">{t('gigs.overview.empty')}</p>
          </div>
        )}
        {gigs && gigs.length > 0 && (
          <ul className="gigs-overviewRows">
            {gigs.map((gig) => {
              const isBusy =
                (confirm.isPending && confirm.variables === gig.id) ||
                (remind.isPending && remind.variables === gig.id);
              const canConfirm = gig.status !== 'CONFIRMED';
              return (
                <GigOverviewRow
                  key={gig.id}
                  link={(element) => {
                    if (element) links.current.set(gig.id, element);
                    else links.current.delete(gig.id);
                  }}
                  name={gig.name}
                  to={`/gigs/${gig.id}`}
                  when={shortWhen(t, gig, i18n.language)}
                  chips={
                    <>
                      <StatusChip gig={gig} />
                      {playableChip(gig)}
                    </>
                  }
                  answers={answerLines(gig)}
                  actions={
                    (canConfirm || gig.pendingCount > 0) && (
                      <>
                        {canConfirm && (
                          <Button
                            kind="secondary"
                            size="small"
                            icon="Check"
                            disabled={isBusy}
                            aria-label={t('gigs.overview.confirmNamed', { name: gig.name })}
                            onClick={() => {
                              remind.reset();
                              confirm.mutate(gig.id);
                            }}
                          >
                            {t('gigs.overview.confirm')}
                          </Button>
                        )}
                        {gig.pendingCount > 0 && (
                          <Button
                            kind="secondary"
                            size="small"
                            icon="Send"
                            disabled={isBusy}
                            aria-label={t('gigs.overview.remindNamed', { name: gig.name })}
                            onClick={() => {
                              confirm.reset();
                              remind.mutate(gig.id);
                            }}
                          >
                            {t('gigs.whoComes.remind')}
                          </Button>
                        )}
                      </>
                    )
                  }
                />
              );
            })}
          </ul>
        )}
        <p className="visuallyHidden" role="status">
          {said}
        </p>
      </div>

      {asked && (
        <ManagePanel
          gig={asked}
          open={isAsking}
          start="force"
          onSaved={(saved) => setSaid(t('gigs.overview.confirmed', { name: saved.name }))}
          onClose={() => {
            setAsking(false);
            backTo(asked.id);
          }}
        />
      )}
    </AppLayout>
  );
}
