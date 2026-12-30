import { Icon } from './Icon.tsx';
import { IconButton } from './IconButton.tsx';
import './AttendanceComment.css';

type Props = {
  /** Figma: "Kind". Mine: with what edits and deletes it. Other: read only, in the detail of who comes. */
  kind: 'mine' | 'other';
  text: string;
  /** Mine: what the pencil and the trash do, in words. */
  editLabel?: string;
  deleteLabel?: string;
  onEdit?: () => void;
  onDelete?: () => void;
};

// Figma: Attendance/Comment. The line a member adds to their answer to a gig
// (1.2.0, #68; model/gigs.md, "A comment with an answer").
export function AttendanceComment({
  kind,
  text,
  editLabel = '',
  deleteLabel = '',
  onEdit,
  onDelete,
}: Props) {
  return (
    <div className="AttendanceComment" data-kind={kind}>
      <Icon name="Message" size={kind === 'mine' ? 24 : 16} />
      <span className={`AttendanceComment-text ${kind === 'mine' ? 'textBody' : 'textCaption'}`}>
        {text}
      </span>
      {kind === 'mine' && (
        <span className="AttendanceComment-actions">
          <IconButton icon="Pencil" label={editLabel} aria-haspopup="dialog" onClick={onEdit} />
          <IconButton icon="Trash" label={deleteLabel} aria-haspopup="dialog" onClick={onDelete} />
        </span>
      )}
    </div>
  );
}
