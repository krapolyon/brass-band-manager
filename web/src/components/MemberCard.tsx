import { Avatar, initialsOf } from './Avatar.tsx';
import { Icon } from './Icon.tsx';
import { SectionBadge } from './SectionBadge.tsx';
import './MemberCard.css';

type Props = {
  nickname: string;
  instrument: string;
  /** The pictogram of the section of the instrument. */
  sectionIcon: string | null;
  photoUrl: string | null;
  /** Figma: "Power member": the mark beside the nickname, with its name for screen readers. */
  powerMemberLabel?: string;
  /** Figma: "Guest": the mark of who comes now and then (1.2.0), named for screen readers. */
  guestLabel?: string;
  onPress: () => void;
};

// Figma: Member/Card. A member in the directory: a round photo with the
// pictogram of the section as a badge, the nickname, the instrument. The
// whole card opens the member's sheet.
export function MemberCard({
  nickname,
  instrument,
  sectionIcon,
  photoUrl,
  powerMemberLabel,
  guestLabel,
  onPress,
}: Props) {
  return (
    <button type="button" className="MemberCard" aria-haspopup="dialog" onClick={onPress}>
      <span className="MemberCard-portrait">
        <Avatar photoUrl={photoUrl} initials={initialsOf(nickname)} size="large" />
        <SectionBadge icon={sectionIcon} />
      </span>
      <span className="MemberCard-texts">
        <span className="MemberCard-nickname textBodyStrong">
          {nickname}
          {powerMemberLabel && (
            <>
              <Icon name="Biceps" size={20} />
              <span className="visuallyHidden">{powerMemberLabel}</span>
            </>
          )}
          {guestLabel && (
            <>
              <Icon name="Ticket" size={20} />
              <span className="visuallyHidden">{guestLabel}</span>
            </>
          )}
        </span>
        <span className="MemberCard-instrument textCaption">{instrument}</span>
      </span>
    </button>
  );
}
