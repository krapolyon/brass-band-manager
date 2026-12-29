import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { AttendanceChoices } from '../../components/AttendanceChoices.tsx';
import { Message } from '../../components/Message.tsx';
import { type GigSummary, isOpen } from '../../gigs.ts';
import type { Section } from '../../members.ts';
import { useAnswer } from './GigView.tsx';
import { ListedGig } from './ListedGig.tsx';

type Props = {
  /** The id of its line, for the focus to come back to its card. */
  id: string;
  gig: GigSummary;
  sections: Section[] | undefined;
  language: string;
  now?: Date;
  selected?: boolean;
  /** Home only: "Nouveau", and since when. */
  newText?: string;
  /** The answer is saved: the card no longer asks, or has left its list. */
  onAnswered: () => void;
};

// A gig in a list, on the home screen and in the list of gigs. The member
// answers in place when the gig has one slot and they have not answered yet;
// a gig with several slots opens the gig (model/gigs.md, "The home screen"
// and "The list").
export function AnswerableGig({
  id,
  gig,
  sections,
  language,
  now,
  selected = false,
  newText,
  onAnswered,
}: Props) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const answer = useAnswer(gig.id);
  const slot = gig.slots.length === 1 ? gig.slots[0] : undefined;
  const asks = slot !== undefined && slot.ownAnswer === null && isOpen(gig, now);

  return (
    <li id={id}>
      <ListedGig
        gig={gig}
        sections={sections}
        language={language}
        selected={selected}
        card={{
          to: `/gigs/${gig.id}`,
          current: selected,
          showNew: newText !== undefined,
          newLabel: t('gig.new'),
          newText,
          showAnswers: asks,
          answers: slot && (
            <AttendanceChoices
              size="small"
              // The answer just pressed shows at once, before the server has answered.
              answer={answer.isPending ? answer.variables.answer : null}
              disabled={answer.isPending}
              label={t('gigs.answer.labelFor', { slot: gig.name })}
              onChange={(value) =>
                answer.mutate(
                  { slotId: slot.id, answer: value },
                  {
                    onSuccess: (saved) => {
                      // Every list says it in the same instant: the pill, the
                      // count of the alert, the card that leaves the gigs
                      // without an answer. An answer can also confirm the gig.
                      for (const key of ['coming', 'all']) {
                        queryClient.setQueryData<GigSummary[]>(['gigs', key], (list) =>
                          list?.map((one) =>
                            one.id === saved.id
                              ? {
                                  ...one,
                                  status: saved.status,
                                  isPlayable: saved.isPlayable,
                                  slots: saved.slots,
                                }
                              : one,
                          ),
                        );
                      }
                      onAnswered();
                    },
                  },
                )
              }
            />
          ),
        }}
      />
      {answer.isError && <Message kind="danger">{t('gigs.gig.saveFailed')}</Message>}
    </li>
  );
}
