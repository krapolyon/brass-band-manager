import type { AttendanceAnswer } from '../../components/AttendanceChoices.tsx';
import type { GigSlot } from '../../gigs.ts';
import { instrumentsOf, isCurrent, type Member, type Section } from '../../members.ts';

// Who comes to a slot, section by section: what the API answers (the answers
// given) put together with the directory (who could answer).

export type Attendee = {
  memberId: number;
  nickname: string;
  /** The instrument of the member; empty for a member who left. */
  instrument: string;
  photoUrl: string | null;
  /** Null: no answer yet. */
  answer: AttendanceAnswer | null;
  /** The instrument the member said they come with (1.1.0); null: their own. */
  declaredInstrumentId: number | null;
  /** What they added to their answer (1.2.0, #68); null: nothing. */
  comment: string | null;
};

export type SectionAttendance = { section: Section; attendees: Attendee[]; yesCount: number };

export type Attendance = {
  sections: SectionAttendance[];
  /**
   * The power members (1.1.0) and the guests (1.2.0) who have not answered
   * (model/gigs.md, "Rules"): nothing is waited for from them, so they are in
   * no section and no count. Only who may note the answers of others is shown
   * them.
   */
  notWaitedFor: Attendee[];
  /** Who they are, for the title of their group. */
  notWaitedForKind: 'powerMembers' | 'guests' | 'both';
  /** How many current members there are, and how many of them gave each answer. */
  memberCount: number;
  counts: Record<AttendanceAnswer | 'NONE', number>;
};

const rank: Record<AttendanceAnswer | 'NONE', number> = {
  YES: 0,
  MAYBE: 1,
  IF_NEEDED: 2,
  NO: 3,
  NONE: 4,
};

/**
 * @param withFormer Also the members who left and had answered: who played a gig already over.
 */
export function attendanceOf(
  slot: GigSlot,
  members: Member[],
  sections: Section[],
  language: string,
  withFormer = false,
): Attendance {
  const instruments = instrumentsOf(sections);
  const current = members.filter(isCurrent);
  const answers = new Map(slot.answers.map((answer) => [answer.memberId, answer]));

  const all = current.map((member) => {
    // With the instrument they said they come with, for this gig (1.1.0):
    // listed in its section, with its name and nothing more.
    const given = answers.get(member.id);
    const instrument = instruments.find(
      (one) => one.id === (given?.instrumentId ?? member.instrumentId),
    );
    return {
      memberId: member.id,
      nickname: member.nickname,
      instrument: instrument?.name ?? '',
      photoUrl: member.photoUrl,
      answer: given?.answer ?? null,
      declaredInstrumentId: given?.instrumentId ?? null,
      comment: given?.comment ?? null,
      sectionId: instrument?.sectionId ?? 0,
      isGuest: member.status === 'GUEST',
      isWaitedFor: member.status === 'ACTIVE' || answers.has(member.id),
    };
  });
  const attendees: (Attendee & { sectionId: number })[] = all.filter((one) => one.isWaitedFor);
  const notWaitedFor = all
    .filter((one) => !one.isWaitedFor)
    .sort((a, b) => a.nickname.localeCompare(b.nickname, language));
  if (withFormer) {
    for (const answer of slot.answers.filter((one) => !one.isCurrentMember)) {
      attendees.push({
        memberId: answer.memberId,
        nickname: answer.nickname,
        instrument: '',
        photoUrl: null,
        answer: answer.answer,
        declaredInstrumentId: answer.instrumentId,
        comment: answer.comment,
        sectionId: answer.sectionId,
      });
    }
  }

  const counts = { YES: 0, NO: 0, MAYBE: 0, IF_NEEDED: 0, NONE: 0 };
  for (const attendee of attendees) counts[attendee.answer ?? 'NONE'] += 1;

  return {
    memberCount: attendees.length,
    counts,
    notWaitedFor,
    notWaitedForKind: notWaitedFor.every((one) => one.isGuest)
      ? 'guests'
      : notWaitedFor.some((one) => one.isGuest)
        ? 'both'
        : 'powerMembers',
    // Only the sections someone plays in: an empty section blocks nothing.
    sections: sections
      .map((section) => {
        const inSection = attendees
          .filter((attendee) => attendee.sectionId === section.id)
          .sort(
            (a, b) =>
              rank[a.answer ?? 'NONE'] - rank[b.answer ?? 'NONE'] ||
              a.nickname.localeCompare(b.nickname, language),
          );
        return {
          section,
          attendees: inSection,
          yesCount: inSection.filter((attendee) => attendee.answer === 'YES').length,
        };
      })
      .filter(({ attendees: inSection }) => inSection.length > 0),
  };
}
