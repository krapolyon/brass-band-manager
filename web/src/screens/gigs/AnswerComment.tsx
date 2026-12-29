import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../../api.ts';
import { AttendanceComment } from '../../components/AttendanceComment.tsx';
import { Button } from '../../components/Button.tsx';
import { Message } from '../../components/Message.tsx';
import { Panel } from '../../components/Panel.tsx';
import { TextArea } from '../../components/TextArea.tsx';
import type { Gig, GigSlot } from '../../gigs.ts';

/** As the model bounds it (model/gigs.md, `comment`); the API checks it. */
const MAX_LENGTH = 140;

type Props = {
  gigId: number;
  slot: GigSlot;
  /** Whose answer it is. */
  memberId: number;
  /** Given when the answer is another member's: whoever answers for them writes it too. */
  nickname?: string;
  /** Already inside a panel: what edits it takes its place there, instead of opening another one. */
  inPanel?: boolean;
};

// The comment a member adds to their answer to a slot (Figma: Gigs, section
// 29; model/gigs.md, "A comment with an answer"). Nothing before the answer
// is given; then a button that adds it, and once written, the comment with
// what edits and deletes it. Shown only while the member can answer.
export function AnswerComment({ gigId, slot, memberId, nickname, inPanel = false }: Props) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [step, setStep] = useState<'edit' | 'delete' | null>(null);
  const [text, setText] = useState('');
  const place = useRef<HTMLDivElement>(null);
  const movesFocus = useRef(false);

  const save = useMutation({
    mutationFn: (comment: string | null) =>
      api<Gig>(
        nickname === undefined
          ? `/api/gigs/${gigId}/slots/${slot.id}/answer/comment`
          : `/api/gigs/${gigId}/slots/${slot.id}/answers/${memberId}/comment`,
        { method: 'PUT', body: { comment } },
      ),
    onSuccess: (saved) => {
      queryClient.setQueryData(['gig', gigId], saved);
      movesFocus.current = true;
      setStep(null);
    },
  });

  // The button that opened the panel has often left with what was saved, and
  // in a panel the form takes the place of the comment: the focus follows.
  useEffect(() => {
    if (inPanel && step !== null) {
      place.current?.querySelector<HTMLElement>('textarea, button')?.focus();
    } else if (step === null && movesFocus.current) {
      movesFocus.current = false;
      place.current?.querySelector('button')?.focus();
    }
  }, [step, inPanel]);

  const answer = slot.answers.find((one) => one.memberId === memberId);
  if (!answer) return null;

  const { comment } = answer;
  const open = (next: 'edit' | 'delete') => {
    save.reset();
    setText(comment ?? '');
    setStep(next);
  };
  const close = () => {
    movesFocus.current = inPanel;
    setStep(null);
  };
  const submit = () => {
    if (!save.isPending) save.mutate(text.trim() === '' ? null : text);
  };

  const suffix = slot.name ? ` · ${slot.name}` : '';
  const title =
    step === 'delete'
      ? t('gigs.comment.deleteTitle')
      : (nickname === undefined
          ? t('gigs.comment.title')
          : t('gigs.comment.titleOf', { nickname })) + suffix;
  const failed = save.isError && <Message kind="danger">{t('gigs.comment.failed')}</Message>;

  const form = step === 'edit' && (
    <div className="gigs-sheet">
      <TextArea
        label={t('gigs.comment.label')}
        hint={t('gigs.comment.hint')}
        lines={2}
        maxLength={MAX_LENGTH}
        value={text}
        data-autofocus
        onChange={(event) => setText(event.target.value)}
        // It is one line: Enter saves it.
        onKeyDown={(event) => {
          if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
          event.preventDefault();
          submit();
        }}
      />
      {failed}
      <Button disabled={save.isPending} onClick={submit}>
        {t('gigs.comment.save')}
      </Button>
      {inPanel && (
        <Button kind="quiet" onClick={close}>
          {t('gigs.comment.cancel')}
        </Button>
      )}
    </div>
  );
  const confirmation = step === 'delete' && (
    <div className="gigs-sheet">
      <p className="textBody">
        {inPanel && `${t('gigs.comment.deleteTitle')} `}
        {t('gigs.comment.deleteLead')}
      </p>
      {failed}
      <Button
        kind="danger"
        icon="Trash"
        disabled={save.isPending}
        onClick={() => save.mutate(null)}
      >
        {t('gigs.comment.delete')}
      </Button>
      <Button kind="quiet" onClick={close}>
        {t('gigs.comment.keep')}
      </Button>
    </div>
  );

  return (
    <div className="gigs-comment" ref={place}>
      {(!inPanel || step === null) &&
        (comment === null ? (
          <Button
            kind="quiet"
            size="small"
            icon="Message"
            aria-haspopup="dialog"
            aria-label={`${t('gigs.comment.add')}${suffix}`}
            onClick={() => open('edit')}
          >
            {t('gigs.comment.add')}
          </Button>
        ) : (
          <AttendanceComment
            kind="mine"
            text={comment}
            editLabel={`${t('gigs.comment.edit')}${suffix}`}
            deleteLabel={`${t('gigs.comment.delete')}${suffix}`}
            onEdit={() => open('edit')}
            onDelete={() => open('delete')}
          />
        ))}
      {inPanel ? (
        form || confirmation
      ) : (
        <Panel open={step !== null} onClose={close} title={title}>
          {form || confirmation}
        </Panel>
      )}
    </div>
  );
}
