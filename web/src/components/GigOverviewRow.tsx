import type { ReactNode, Ref } from 'react';
import { Link } from 'react-router';
import './GigOverviewRow.css';

type Props = {
  /** Figma: "When": "sam. 24 oct. · RDV 17 h 30". */
  when: string;
  name: string;
  /** The screen of the gig: the whole row opens it. */
  to: string;
  /** The Chips: the status, and whether it is playable. */
  chips: ReactNode;
  /**
   * Figma: "Answers": "12 oui sur 24 · 3 sans réponse". One line for a gig of
   * one slot; with several, one line per slot, then the last reminder.
   */
  answers: { key: string | number; text: string }[];
  /** "Valider" and "Relancer", each shown while it has something to do. */
  actions?: ReactNode;
  link?: Ref<HTMLAnchorElement>;
};

// Figma: Gig/OverviewRow. A gig in the overview (1.2.0, #91): where it stands,
// and the two actions of whoever manages gigs.
export function GigOverviewRow({ when, name, to, chips, answers, actions, link }: Props) {
  return (
    <li className="GigOverviewRow">
      <Link className="GigOverviewRow-name textBodyStrong" to={to} ref={link}>
        {name}
      </Link>
      <p className="GigOverviewRow-when textCaption">{when}</p>
      <div className="GigOverviewRow-chips">{chips}</div>
      {answers.map(({ key, text }) => (
        <p key={key} className="textCaption">
          {text}
        </p>
      ))}
      {actions && <div className="GigOverviewRow-actions">{actions}</div>}
    </li>
  );
}
