-- Members v1.36, Gigs v1.16 (1.2.0): the status GUEST and an invitation made
-- for a guest (issue #90), the role BOARD (issue #91), a comment left with an
-- answer (issue #68). See model/members.md, "A guest", "Invited as a guest"
-- and "The board"; model/gigs.md, "A comment with an answer".

ALTER TABLE member
    -- GUEST: comes now and then. Signs in like ACTIVE and POWER_MEMBER.
    MODIFY COLUMN status ENUM('INVITED', 'ACTIVE', 'POWER_MEMBER', 'GUEST', 'LEFT') NOT NULL,
    -- True while an INVITED member was invited as a guest: completing the
    -- invitation gives GUEST instead of ACTIVE, and sets it back to FALSE.
    ADD COLUMN isGuestOnArrival BOOLEAN NOT NULL DEFAULT FALSE AFTER status,
    -- A member who can sign in has a password: GUEST joins the list.
    DROP CONSTRAINT memberCurrentHasPassword,
    ADD CONSTRAINT memberCurrentHasPassword CHECK (status NOT IN ('ACTIVE', 'POWER_MEMBER', 'GUEST') OR passwordHash IS NOT NULL);

ALTER TABLE memberRole
    -- BOARD: the board of the band. Grants "manage gigs", as GIG_MANAGER.
    MODIFY COLUMN role ENUM('ADMIN', 'MEMBER_MANAGER', 'SONG_MANAGER', 'GIG_MANAGER', 'SETLIST_MANAGER', 'QUOTE_MANAGER', 'BOARD') NOT NULL;

ALTER TABLE gigSlotAttendance
    -- What the answer does not say. One line, written by the member or by
    -- whoever answers for them. Personal data, seen with the answer.
    ADD COLUMN comment VARCHAR(140) NULL AFTER instrumentId;
