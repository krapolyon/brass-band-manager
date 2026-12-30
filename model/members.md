# Business dictionary — Members domain

> v1.37 — 2026-12-30 · For 1.2.0, decided by the owner after trying beta · No change to the tables · The directory shows active and power members by default; “Actifs”, “Power members” and “Guests” each show their members alone
> v1.36 — 2026-12-29 · For 1.2.0, decided by the owner · Model: `members.dbml` v1.33 · Migration: `021_guestBoardAndComment.sql` · A status `GUEST`, for who comes now and then (issue #90), with `isGuestOnArrival` for an invitation made for a guest; a role `BOARD` ("Bureau"), which manages gigs as `GIG_MANAGER` does (issue #91)
> v1.35 — 2026-11-08 · For 1.1.0, decided by the owner · No change to the tables · Only a current member can be designated by "Peut répondre pour moi", never an invited one; `proxyMemberId` travels in the full export, as `proxyMemberEmail`
> v1.34 — 2026-11-07 · For 1.1.0, decided by the owner · Model: `members.dbml` v1.32 · Migration: `020_secondaryInstrumentAndProxy.sql` · A secondary instrument (`secondaryInstrumentId`), brought to a gig when the member says so; "Peut répondre pour moi" (`proxyMemberId`), one member who may answer gigs for this member
> v1.33 — 2026-11-02 · For 1.1.0, decided by the owner · No change to the tables · A changed email of an invited member cancels their link, and with a mail server sends a new invitation to the new address
> v1.32 — 2026-11-01 · For 1.1.0, to validate by the owner · No change to the tables · Sending the invitation again shows the new link once, as its creation does (issue #73); a link without email can be copied with a mail server too; an invited member is edited like a current one, and a changed email offers to send the invitation again (issue #72)
> v1.31 — 2026-10-25 · For 1.0.0, after the review · Model: `members.dbml` v1.29 · No change to the tables · Limits per visitor: only a wrong secret is counted (a wrong password, install key or link), not a form refused for its content; an IPv6 visitor is known by the first half of its address; before the install, a wrong key is answered after a second again
> v1.30 — 2026-10-24 · Validated by the owner, for 1.0.0 · Model: `members.dbml` v1.28 · No change to the tables · The password rule follows NIST SP 800-63B-4: 15 characters at least, no composition rule, the most used passwords and those built from the email or the band refused (`passwordHash`, rule "Choosing a password")
> v1.29 — 2026-10-24 · Validated by the owner, for 1.0.0 · Model: `members.dbml` v1.27 · Migration: `018_requestLimit.sql` · Limits per visitor on the public addresses (issue #51, pentest), with a keyed hash of the network address, entry 3 "Limits per visitor"; wrong install keys are counted, and wrong install keys and calendar addresses are answered at once, no longer after a second
> v1.28 — 2026-10-24 · Validated by the owner, for 0.4.0 · No change to the tables · The permission to export and import the data (admin only, `export-import.md`); the photo travels in an export, as the owner decided
> v1.27 — 2026-10-24 · Validated by the owner, for 0.4.0 · Model: `members.dbml` v1.26 · The invitation leaves by email and can be sent again (issue #50); the dark scheme by default for a new member (owner); ten accent themes, a former key moved to its new name (issue #58, Band domain)
> v1.26 — 2026-10-24 · Validated by the owner, for 0.3.2 · No change to the tables · The steps of the install guide on an iPhone, as the owner sees Safari (issue #57)
> v1.25 — 2026-10-18 · Validated by the owner, for 0.3.1 · Model: `members.dbml` v1.25 · Migration: `015_encryptionAndSongMood.sql` · The encryption is done in place, one column per field ("Encryption", "Moving to encryption"), as decided with the owner while it was built
> v1.24 — 2026-10-18 · Validated, for 0.3.1 · No change to the tables · The install guide of the app on a phone, offered once per device (issue #36), entry 3 "Install guide"
> v1.23 — 2026-10-18 · Validated, for 0.3.1 · Model: `members.dbml` v1.23 · The names, email, phone and address of a member encrypted in the database (issue #32), see "Encryption". Not part of the migration of 0.3.0
> v1.22 — 2026-10-18 · Validated by the owner (0.3.0) · Model: `members.dbml` v1.22 · No migration yet · The channel of each notification, push, email or both, and the reminders to answer by push or email (issue #27); the Discord role of a section (issue #33); no Discord account on a member
> v1.21 — 2026-10-16 · Model: `members.dbml` · Migration: `013_notificationsAndCalendar.sql` (0.2.0) · `textSizePercent` dropped; the six notification settings of the account (issue #23); `calendarToken`, the personal calendar address (issue #21); push subscriptions serve the new notifications (Gigs v1.6, Songs v1.6)
> v1.20 — 2026-10-15 · Model: `members.dbml` · No migration · The text size is a setting of the device, no longer of the account (issue #18). `textSizePercent` stays in the table, read and written by no code, and is dropped in 0.2.0: a column of `member` is removed in two releases
> v1.19 — 2026-10-13 · No change to the tables · Decided with the deployment: the permission to run the migrations, for the admin (Band v1.7); on an empty database, the install creates the tables once the install key is accepted
> v1.18 — 2026-10-13 · No change to the tables · A device that accepted notifications also receives the live setlist of a gig (Gigs v1.3)
> v1.17 — 2026-10-13 · Model: `members.dbml` · Validated · Migrations: `001_members.sql`, `003_memberPhoto.sql`, `004_pictogramsAndBandDefaults.sql`, `005_invitationRefusals.sql`, `008_gigs.sql` · Push subscriptions; what leaving changes for gigs

Examples in this document are made up. No real member appears in the repository.

## 1. Member (`member`, `memberRole`)

### Definition
A person who plays or has played in the band, and their account in the app: the two are the same object. In the French locale a member is a "fanfaron".

### Fields
| Field | Label (en) | Label (fr) | Required | Example | Realistic length | Rules |
|---|---|---|---|---|---|---|
| `nickname` | Nickname | Surnom | Yes | Jibé · Marilou la Tornade | 3 to 20 | The name shown everywhere. Unique in the band, compared without regard to case. Like the two other names, it holds at least one letter or digit |
| `firstName` | First name | Prénom | Yes | Jean-Baptiste · Marie-Lou | 3 to 20 | |
| `lastName` | Last name | Nom | Yes | Morel-Dubois · Fontaine | 3 to 25 | |
| `email` | Email address | Adresse email | Yes | jb.morel@example.org | 15 to 40 | Unique. Stored in lowercase. Is the sign-in identifier. Encrypted: see "Encryption" |
| `emailHash` | — | — | Yes | — | 64 | Never displayed, never sent to the front. See "Encryption" |
| `mobilePhone` | Mobile phone | Téléphone mobile | No | +33612345678 | 12 | Stored in international format, displayed in the local format. A number typed without its country prefix is read as a number of the country of the band (`band.defaultCountryCode`) |
| `streetAddress` | Address | Adresse | No | 12 bis rue des Tanneurs | 10 to 60 | Can hold several lines |
| `postalCode` | Postal code | Code postal | No | 69007 | 5 to 10 | Free text: formats differ between countries |
| `city` | City | Ville | No | Lyon | 3 to 30 | |
| `countryCode` | Country | Pays | No | FR | 2 | Chosen in a list. Stored as a two-letter ISO code, displayed as a name in the member's language |
| `addressInstructions` | Access instructions | Instructions d'accès | No | Code 4812B, 3e étage gauche | 0 to 200 | Door code, floor, parking |
| `photoPath` | Photo | Photo | No | — | — | An image file: JPEG, PNG or WebP. See "Profile photo" |
| `instrumentId` | Instrument | Instrument | Yes | Sax Ténor | — | One instrument per member. Gives the section |
| `secondaryInstrumentId` | Secondary instrument | Instrument secondaire | No | Souba | — | A second instrument the member can bring to a gig (Gigs domain, "Coming with the other instrument"). Never the same as `instrumentId`. Does not change the section of the member: the section is still the one of `instrumentId`. Set by the member in their profile and by whoever manages members, like the instrument. The parts of this instrument are the member's own too (Songs domain) |
| `proxyMemberId` | Answers for me | Peut répondre pour moi | No | Léa | — | One current member at most, never oneself, who may answer gigs for this member (Gigs domain, "Answering for the member who designated me"). Set by the member alone, in their profile; nobody else sets or sees it, member managers included. Changes nothing else: reminders, notifications and the list of gigs stay the member's own |
| `passwordHash` | Password | Mot de passe | When ACTIVE, POWER_MEMBER or GUEST | — | — | Never displayed, never sent to the front. Chosen under the rule of NIST SP 800-63B-4: 15 characters at least (counted in characters, spaces and accents allowed, nothing trimmed), no composition rule, no expiry; refused when it is among the most used passwords (`api/resources/common-passwords.txt`, compared in lowercase) or when it contains the local part of the member’s email (4 characters and more) or a word of the band’s name (4 characters and more), compared without case or accents. Two technical limits: 72 bytes at most (what the hashing keeps), and no NUL character. A password chosen under the former rule (10 characters) stays valid until the member changes it |
| `status` | Status | Statut | Yes | ACTIVE | — | See life cycle |
| `isGuestOnArrival` | Arrives as | Arrive comme | Yes | false | — | Asked in the invitation form, as a choice between "Fanfaron" (false, the default) and "Guest" (true). True: completing the invitation gives the status `GUEST` instead of `ACTIVE`. Set back to false once the invitation is completed; a status changed by hand never reads it |
| `language` | Language | Langue | Yes | fr | 2 to 5 | Set from the band's default language at creation |
| `colorScheme` | Appearance | Apparence | Yes | DARK | — | Automatic (follows the device), light or dark. Dark for a new member (decided on 2026-10-24); a member who chose keeps their choice |
| `accentTheme` | Theme | Thème | No | brass | — | One of the accent themes of the design system. Empty: the default theme of the band |
| `hasHighContrast` | High contrast | Contraste élevé | Yes | false | — | Accessibility option |
| `hasIncreasedSpacing` | Increased spacing | Espacement augmenté | Yes | false | — | Accessibility option |
| `hasLegibleFont` | More legible font | Police plus lisible | Yes | false | — | Accessibility option |
| `hasReducedMotion` | Reduced motion | Mouvement réduit | Yes | false | — | Accessibility option |
| `hasExtendedTimeouts` | Extended timeouts | Délais augmentés | Yes | false | — | Accessibility option |
| `notifyGigReminder` | Reminders to answer | Rappels de présence | Yes | PUSH | — | Notification setting: never `OFF`. See "Notification settings" |
| `notifyGigPlayable` | Playable gigs | Plans jouables | Yes | PUSH | — | Notification setting. See "Notification settings" |
| `notifyGigConfirmed` | Confirmed gigs | Plans validés | Yes | PUSH | — | Notification setting |
| `notifyLiveSetlist` | Next song of the setlist | Prochain morceau de la setlist | Yes | PUSH | — | Notification setting |
| `notifySongNew` | New song | Nouveau morceau | Yes | PUSH | — | Notification setting |
| `notifySongScore` | New MuseScore | Nouveau MuseScore | Yes | PUSH | — | Notification setting |
| `notifySongPart` | New part | Nouvelle partition | Yes | PUSH | — | Notification setting |
| `calendarToken` | Calendar address | Adresse de l'agenda | No | 9f86d081884c7d659a2feaa0c55ad015 | 32 | Never typed. See "Calendar address" |

The text size (100 to 200 %) is an accessibility option too, but it is not a field of the member: it is kept on each device, in the storage of the browser. See "Accessibility options".

`failedSignInCount` and `signInLockedUntil` are never displayed.

### Life cycle
| Status | Meaning | Goes to | Trigger | Effects |
|---|---|---|---|---|
| `INVITED` | Created by a member manager, no password yet | `ACTIVE`, or `GUEST` when the invitation was made for a guest (`isGuestOnArrival`) | The member opens their password link and chooses a password | Can sign in |
| `INVITED` | | deleted | A member manager cancels the invitation | The row is deleted: nothing refers to it yet |
| `ACTIVE` | Plays regularly, can sign in | `POWER_MEMBER` | A member manager sets it by hand | Nothing is erased; roles, sessions and password are kept. The member is no longer reminded to answer for gigs |
| `POWER_MEMBER` | Was active and plays less: comes to help out on some gigs. Can sign in, answers for gigs, counts in whether a gig is playable | `ACTIVE` | A member manager sets it by hand | Reminders resume |
| `ACTIVE`, `POWER_MEMBER` | | `GUEST` | A member manager sets it by hand | Roles, sessions and password are kept. The levels the member gave to songs are erased (Songs domain, `memberSong`): a guest rates none. The member leaves the directory, except under its filter "Guests", and is no longer reminded to answer for gigs |
| `GUEST` | Comes now and then: a friend of the band, a player of another band. Can sign in, sees the songs, the gigs and the directory, answers for gigs when they want | `ACTIVE`, `POWER_MEMBER` | A member manager sets it by hand | An `ACTIVE` member is reminded again and is asked to rate the songs |
| `ACTIVE`, `POWER_MEMBER`, `GUEST` | | `LEFT` | A member manager marks the member as gone | All sessions and the pending password link are deleted at once, and with the sessions the devices that received notifications. `mobilePhone`, the five address fields, the photo, the calendar address (`calendarToken`), the roles and the levels the member gave to songs (Songs domain, `memberSong`) are erased. The member is taken off the gigs they organise that are not over (Gigs domain, `gigOrganizer`); they stay organiser of the gigs already played, and their answers stay. `proxyMemberId` is erased, on the member and on every member who had designated them. Names, nickname, email and instrument are kept; the secondary instrument is kept, like the instrument |
| `LEFT` | Has left the band | `INVITED` | A member manager brings the member back | A new password link is created; the old password is not reused |

The status labels in French are "Invité", "Actif", "Power member", "Guest" and "Parti" ("Guest" stays "Guest" in French: "Invité" is the label of `INVITED`). For those who manage members, an `INVITED` member whose password link is no longer valid is shown as "Invitation expirée": this is a display, not a status. No status changes by itself: `POWER_MEMBER` in particular is never deduced from how often a member answers or plays.

In every rule below, **a current member** is a member whose status is `ACTIVE`, `POWER_MEMBER` or `GUEST`. `ACTIVE` and `POWER_MEMBER` differ on one point only, reminders, which belongs to the Gigs domain.

A member is never deleted once `ACTIVE`: their answers to past gigs stay. The email of a member who left is kept so that they can be invited again.

### Profile photo
- **Optional**, and given by the member or by someone who manages members, who can also give one to a member still `INVITED`. It serves one purpose: recognising each other in the band.
- **Formats**: JPEG, PNG or WebP. No SVG: a photo is never a drawing, and an SVG can carry scripts.
- **Stored as a file, not in the database.** `photoPath` holds the path of the file in the storage folder of the app, under a name chosen by the app. The reasons: a list of thirty members must not carry thirty images in its answer; a browser can keep a file it already has; and the backup of the database stays small. The cost is that a backup is the database and the storage folder together, which is already true for the logo.
- **Made small before it is sent.** The browser crops the photo to a centred square and reduces it to 512 pixels a side; there is no tool to choose the crop for now: a photo straight from a phone, of several megabytes, is accepted, and what is kept weighs a few tens of kilobytes. Redrawing the photo also removes what a phone writes inside it, the place where it was taken in particular. The server accepts a square image of that size at most, and decides what the file is from its content.
- **Never public.** Unlike the logo of the band, a photo is served to signed-in members only, under the same rule as the other fields of the directory. A browser asks for it again each time it shows it: a photo is not shown from the memory of a device after a sign-out, or after its member has left.
- **Replaced or removed at any time** by the member or by someone who manages members; the old file is deleted.
- **Erased when the member leaves**, with the phone and the address.

### Rules
- **Install.** Installing the app is only possible while the `member` table is empty. A first screen presents the steps, lets the person choose the language (Band domain, `band.md`) and asks for the install key (below). It then goes in three steps:
  1. name the band and, if wanted, give its logo (Band domain, `band.md`);
  2. choose the sections and instruments of the band from the starting library (entry 2), which can be adjusted and extended on the spot. The instruments the library marks as preselected are ticked when the step opens. At least one instrument has to be kept: the first member needs one;
  3. create the first member: email, password, last name, first name, nickname and instrument, chosen among the instruments kept at step 2. This member is `ACTIVE` and holds the `ADMIN` role.

  Nothing is saved before the last step is confirmed: an install that is abandoned leaves no band and no member. On a database that has no tables yet (a host, the first time), accepting the install key creates them first, by applying the migrations (Band domain, `band.md`, "Updating the database"): the person who installs starts from an empty database and does one thing only. A wrong key creates nothing. Confirming the last step signs the first member in on the device used, as a sign-in would.

  Install also asks for the **install key**: a text written in the configuration of the server by the person who set the app up. Without it, whoever reached a new instance first could make themself its admin.

  The key is asked on the first screen and checked at once, before the three steps: nobody fills them in to learn at the end that the key is wrong. The first screen cannot be left without the right key. The key is checked again when the last step is confirmed: that second check is the one that protects the instance, the first one is a comfort. A wrong key gets its own answer, unlike a wrong password at sign-in: there is no member yet whose existence could leak.
- **Always one admin.** The last current member holding `ADMIN` can neither lose that role nor become `LEFT`.
- **Nobody acts on the access of someone who may do more than them.** Changing the email of another member, creating their password link, changing their status or cancelling their invitation asks to hold every permission that member holds. Without this rule, someone who manages members could create the password link of an admin, choose a password with it, and be admin. In practice: a `MEMBER_MANAGER` does all this for members without a role, or with the same role; for the others, an admin does it. For the same reason, changing the roles of a member cancels their pending password link: whoever created it was allowed to for the roles of then.
- **A member who left is not edited.** Their record, their photo and their roles stay as the departure left them until they are brought back. Their password is erased with the rest: a member who comes back chooses a new one.
- **Sign-in.** Email and password, for current members only (`ACTIVE`, `POWER_MEMBER` and `GUEST`). Every refusal gets the same answer, in the same time: wrong email, wrong password, member who cannot sign in, sign-in locked. The screen therefore says both things at once: wrong email or password, and wait a while after several tries. Signing in again on a device replaces its session.
- **Choosing a password.** The screen gives the rule and nudges to a passphrase before anything is typed, counts the characters still missing while typing, says when the password is long enough, and shows the reason when the API refuses it (`tooShort`, `tooLong`, `invalid`, `tooCommon`, `tooPersonal`). Nothing of this under a field that asks an existing password.
- **Wrong passwords.** After 5 wrong passwords in a row, sign-in for this member is refused for 15 minutes (`signInLockedUntil`), right password included. A successful sign-in resets the count. Sessions already open are not affected. Known limit: someone who knows a member's email can keep that member from signing in on a new device by failing on purpose. Tries are also limited per visitor (entry 3, "Limits per visitor"), which keeps one visitor from trying many accounts.
- **Password change.** Asks for the current password. Deletes every other session of the member, and their pending password link. A wrong current password counts like a wrong password at sign-in: at the fifth, sign-in is locked and the device is signed out.
- **Forgotten password.** On the sign-in screen, a person gives an email address. If it is the address of a current member, the app creates a password link and sends it to that address (entry 3). Whatever the address, the screen answers the same thing, in the same time: nothing tells whether an address belongs to a member. A member still `INVITED` gets nothing: their link comes from the person who invited them.
- **A secondary instrument** (1.1.0, decided on 2026-11-07). A member plays one instrument, which gives their section; they may hold a second one for the gigs where they fill in elsewhere. The secondary instrument changes nothing in the directory, the pictogram, the counts of a section or the order of the lists: it only appears when the member answers a gig (Gigs domain) and in what the member sees as their own parts (Songs domain). The profile form offers it after the instrument, as "Instrument secondaire", with the choice "Aucun" first; the management form of a member offers it the same way.
- **An instrument held as secondary counts as played.** The rule "An instrument played by a member cannot be deleted" (entry 2) counts the members who hold it as secondary with those who play it, in the same number: "1 fanfaron en joue". Changing the instrument of a member to the one they held as secondary empties the secondary instrument.
- **Answering for the member who designated me** (1.1.0, decided on 2026-11-07). A member may let one other member note their answers to gigs: a couple, a parent and a child in the band. The member chooses that person alone, in their profile, under "Présences": "Peut répondre pour moi", with the choice "Personne" first, among the current members other than themselves. The designated member sees the gigs as before, and finds under their own answer the answer of the member who designated them (Gigs domain). Nothing else changes: the reminders still go to the member, the list of gigs still shows the member's own answer, no notification is sent to either of them.
- **Who sees it.** The member and the designated member only. The directory, the member sheets and the management screens never show it: it says something of a relationship. The designated member does not choose to be designated, and is not told: they simply find the second answer under theirs.
- **When one of them leaves.** Marking a member as gone empties their `proxyMemberId`, and empties it on every member who had designated them. A `POWER_MEMBER` may designate and be designated like an `ACTIVE` member. An invited member (no password yet) cannot be designated: a member does not see the invited members, so the profile offers current members only (owner, 2026-11-08).
- **A guest** (1.2.0, issue #90, decided on 2026-12-29). A member whose status is `GUEST` comes now and then. They are a current member: they sign in, see the songs with their files, the gigs and the directory, contact details included (owner: a guest is someone the band trusts), and may hold a secondary instrument and designate who answers for them. Four things set them apart. They are in the directory only under the filter "Guests" ("Display"). For gigs they are as a `POWER_MEMBER`: never reminded, and left out of who comes until they answer (Gigs domain). They rate no song: the card "Toi et ce morceau" and what asks to rate are not shown to them, and the levels a member gave are erased when they become a guest (Songs domain). The notifications follow their settings as for anyone. A guest may hold a role: nothing forbids it, and nothing asks for it.
- **Invited as a guest.** The invitation form asks "Arrive comme": "Fanfaron" (the default) or "Guest" (`isGuestOnArrival`). The choice can be changed while the member is `INVITED`. Completing the invitation gives `GUEST` instead of `ACTIVE`; everything else of the invitation is the same.
- **The board** (1.2.0, issue #91, decided on 2026-12-29). The role `BOARD` ("Bureau" in the French locale) is held by the members of the board of the band. For gigs it grants the same permission as `GIG_MANAGER`, "Manage gigs": see every gig, drafts included, create, edit, change the status, remind, note the answers of others. It grants nothing else today; it exists apart from `GIG_MANAGER` so that the band names who sits on the board, and so that later features (quotes) can be granted to it.
- **Notification settings.** See "Notification settings" below. **Calendar address.** See "Calendar address" below.
- **Accessibility before sign-in.** Every screen shown before sign-in (sign-in, forgotten password, the screen a password link opens, the screens of an invitation) carries a button that opens the accessibility options. The button is always visible, reachable from the keyboard and named for screen readers. Nobody is asked to set the options: they are offered, never a step to go through. Chosen before sign-in, they are kept on the device only, in the storage of the browser, and are sent to no one; they apply on that device until a member signs in on it, and from then on the options of the account apply, except the text size, which stays the one of the device. Chosen during an invitation, they are saved to the account when the invitation is completed, except the text size, which stays on the device.

### Roles and permissions
A member holds zero, one or several roles. The list of roles is fixed by the app.

A role is a named set of **permissions**. The code never asks "is this member a gig manager?" but "may this member edit a gig?": each action checks one permission, and a single table in the code says which roles grant it. Changing what a role allows, or adding a role, is then a change in one place.

| Permission | Granted by |
|---|---|
| View members, sections and instruments; edit one's own record | Every current member |
| Manage members (create, edit, change status including `POWER_MEMBER`, create a password link) | `MEMBER_MANAGER`, `ADMIN` |
| Manage roles | `ADMIN` |
| Manage sections and instruments | `ADMIN` |
| Manage band settings | `ADMIN` |
| Run the migrations (update the database, `band.md`) | `ADMIN` |
| Export, import and load the data from spreadsheets (`export-import.md`) | `ADMIN` |
| Manage songs | `SONG_MANAGER`, `ADMIN` |
| Manage gigs | `GIG_MANAGER`, `BOARD`, `ADMIN`; and, for one gig, its organisers (`model/gigs.md`) |
| Manage costumes | `ADMIN` |
| Manage setlists | `SETLIST_MANAGER`, `ADMIN` |
| Manage quotes (later feature) | `QUOTE_MANAGER`, `ADMIN` |

The role labels are "Admin" (`ADMIN`, the same in French), "Manages members" / "Gère les fanfarons" (`MEMBER_MANAGER`), "Manages songs" / "Gère les morceaux" (`SONG_MANAGER`) "Manages gigs" / "Gère les plans" (`GIG_MANAGER`), "Board" / "Bureau" (`BOARD`) and "Manages setlists" / "Gère les setlists" (`SETLIST_MANAGER`). The roles of later features are not offered before their feature exists.

The permissions of the other domains are detailed in their own dictionaries. There is no table of permissions in the database: bands do not define their own roles. If that need appears, the checks in the code stay as they are and only the source of the table changes.

### Relations
- Instrument: a member plays exactly one instrument; an instrument is played by any number of members. No history kept: changing instrument replaces the value.
- Role: a member holds zero to several roles (`memberRole`). No history kept.
- Session: a member has zero to several sessions, one per signed-in device.
- Password link: a member has zero or one pending link.

### Access rights
| Who | View | Create | Edit | Change status |
|---|---|---|---|---|
| Any signed-in member | Every field of current members (`ACTIVE`, `POWER_MEMBER` and `GUEST`), photo included, except those about the password and the preferences: the member list is the directory of the band | No | Their own record, photo included, except roles and status | No |
| `MEMBER_MANAGER` | The same, plus `INVITED` and `LEFT` members | Yes | Any record, except roles | Yes |
| `ADMIN` | The same | Yes | Any record, and roles | Yes |
| Edit one's own secondary instrument and "Peut répondre pour moi" | The member themselves. Whoever manages members edits the secondary instrument of a member, never their "Peut répondre pour moi" | | | |

Exporting the list of members asks for the password again.

### Instance settings
- Default language of new members (`band.defaultLanguage`).
- Default accent theme (`band.defaultAccentTheme`, Band domain).
- Session durations, the number of wrong passwords tolerated and the validity of a password link are fixed in the code for now, with the defaults written in the model.

### Personal data
- `nickname`, `firstName`, `lastName`: identification. Seen by every signed-in member. The two names are encrypted in the database (see "Encryption"), the nickname is not.
- `email`: sign-in and directory of the band, and the reminders and notifications a member chose to receive by email. Seen by every signed-in member. Encrypted, found through `emailHash`.
- `mobilePhone`, `streetAddress`, `postalCode`, `city`, `countryCode`, `addressInstructions`: directory of the band, so that members can reach and visit each other. Given by the member, optional, seen by every signed-in member, erased when the member leaves. Encrypted.
- `photoPath`: recognising each other in the band. Given by the member or by someone who manages members, optional, seen by signed-in members only, never public, erased when the member leaves. It travels in an export, with the other data of the member, behind the password asked again (decided with the owner on 2026-10-24, `export-import.md`).
- Preferences (language, appearance, theme, accessibility options, notification settings) are seen by the member only. Accessibility options can hint at a disability: they are never shown to anyone else, an admin included, and never appear in an export. The text size is not even known to the server: it stays on the device.
- `proxyMemberId`: purpose, answering gigs together. Seen by the member and the designated member only. Erased when either leaves. Never in the directory. It travels in the full export of the band, as `proxyMemberEmail`, with the other fields of the member, behind the password asked again (owner, 2026-11-08, `export-import.md`). Not encrypted: a reference to a member.
- `calendarToken`: the personal calendar address of the member, so that a calendar app can subscribe to the gigs they come to. Created only when the member asks for it, seen by the member only, never in an export, erased when the member leaves. Whoever holds the address reads the gigs this member said they come to (name, dates, place), nothing else.
- None of these fields is ever written to a log, and neither is the calendar address of a request.

### Display
- The nickname is the name shown in every representation. First and last names appear on the member's own screen and in the directory.
- Missing phone or address: the line is not shown.
- Missing photo: a placeholder defined by the design.
- **Directory.** The directory lists members as cards, in alphabetical order of the nickname, the name shown. By default it shows the `ACTIVE` and `POWER_MEMBER` members (decided on 2026-12-30). A filter on the status shows the members of that status alone, one at a time: "Actifs", "Power members", "Guests". Another filter keeps the members of the section of the signed-in member ("Mon pupitre" in French), and adds up with the first. All are off when the directory opens. Whatever the filter, a `POWER_MEMBER` is marked as such, and a `GUEST` with a ticket. `INVITED` and `LEFT` members never appear in it.
- Representations in the design library (Figma, `Design system` page): `Member/Card` (the directory; its property `Guest` shows `Icon/Ticket` beside the nickname, as `Member/Row` does), `Member/Row` (lists), `Member/TableRow` with `Member/TableHeader` (managing members on a desktop), `Member/Header` (the member's sheet), `Member/Mention`, and the base component `Avatar` (photo, or initials when there is none).

### Notification settings
Decided with the owner on 2026-10-16 (issue #23), the channels on 2026-10-18 (issue #27). **What a member receives, and how, belongs to the account; whether a device receives belongs to the device.** A device accepts or refuses notifications (`pushSubscription`, entry 3); the seven settings below say, kind by kind, whether the member is told and through which channel. They follow the member from one device to another.

| Setting | Label (fr) | What it sends | To whom | Channels |
|---|---|---|---|---|
| `notifyGigReminder` | Rappels de présence | The reminders to answer for a gig (Gigs domain) | `ACTIVE` members who have not answered, never `POWER_MEMBER` ones | Push, email, or both: never off |
| `notifyGigPlayable` | Plans jouables | A gig becomes playable (Gigs domain, "Notifications") | The members who organise the gig or answered yes, maybe or if needed on one of its slots | Any |
| `notifyGigConfirmed` | Plans validés | A gig becomes `CONFIRMED` | The same | Any |
| `notifyLiveSetlist` | Prochain morceau de la setlist | The live setlist (Gigs domain, entry 4) | The members who answered yes to the slot of the setlist | Off or push: an email arrives too late for the next song |
| `notifySongNew` | Nouveau morceau | A song is created (Songs domain, "Notifications") | Every current member | Any |
| `notifySongScore` | Nouveau MuseScore | The MuseScore file of a song is replaced | Every current member | Any |
| `notifySongPart` | Nouvelle partition | A part is added or replaced | The current members who play the instrument of the part | Any |

- Each setting is `PUSH` by default: nothing changes for a member until they choose.
- **A push goes to every device of the member that accepts notifications.** A member none of whose devices accepts receives no push: for the six kinds that can be off, that is their choice (they refused on their devices).
- **The reminders to answer always reach the member.** When `notifyGigReminder` is `PUSH` and no device of the member accepts notifications, the reminder is sent by email. The screen says so under the setting.
- **An email** goes to the address of the member, in their language, with the same text as the notification and a link that opens the gig or the song. Its texts are in `api/resources/emails.<language>.json`, beside the email of a forgotten password. One email per event: no digest for now.
- **Without a mail server** (`canSendEmail` false, Band domain), the screen offers push only, and a setting saved with email is read as push. The reminders to answer then reach only the members who have a device that accepts notifications, as before 0.3.0.
- **The limit of the host** (100 emails per hour on OVH Perso) is not a concern (owner, 2026-10-18): email is a choice, push the default, and the band does not add two songs the same day once its repertoire is in. The emails of one event leave together; a refusal of the mail server is logged, without the address.
- Seen and changed by the member only, like the other preferences; never shown to anyone else, never in an export. A setting applies at once, with no save button.
- When the device the member uses does not receive notifications, the push part of the settings is shown disabled: it is kept, and applies to the other devices of the member that receive. The email part stays active.
- The device that sent an action never receives the push of that action: "Suivant" pressed on a phone does not ring that phone. The other devices of the same member do. An email is sent whatever the device.

### Calendar address
Decided with the owner on 2026-10-16 (issue #21): **a subscribed calendar (iCal), never a write into anybody's calendar.**

- A member gets a personal address that a calendar app subscribes to: `https://<app>/api/calendar/<calendarToken>.ics`, or `webcal://` for the Apple devices, which open their Calendar app with it. The app writes nothing anywhere: the calendar app reads the address again at its own pace (a few hours on a phone; up to 24 hours for Google Agenda).
- **Created on demand.** `calendarToken` is empty until the member asks for the address ("Ajouter à mon agenda", "Copier l'adresse"). It is 32 random characters.
- **Reset.** "Réinitialiser la synchro" replaces the token, after a confirmation: the old address answers nothing from that instant, the calendars subscribed to it stop updating, and the member adds the new one.
- **Erased** when the member leaves the band; it stops working with their sign-in.
- **What the address gives**: the gigs of the member, as the Gigs domain describes ("Calendar feed"). An address that matches no current member gets the same answer as an address that never existed.
- **Who sees it**: the member only, on their calendar screen. Not sent in `GET /api/me`, never shown to anyone else, an admin included, never in an export, never written to a log.
- Stored in clear, unlike a session token: the screen shows the address again whenever the member wants to copy it, and it gives read access to the gigs of one member, nothing else. A copy of the database lets its holder read those gigs, which the database already holds.
- The screen does not know whether the address is used: the app does not record when a calendar app reads it (decided with the owner). The settings summary says only whether an address exists.

### Encryption
Decided with the owner on 2026-10-18 (issue #32), **for 0.3.1**: 0.3.0 does not encrypt. The fields that identify a member or say where to reach them are encrypted in the database: `firstName`, `lastName`, `email`, `mobilePhone`, `streetAddress`, `postalCode`, `city`, `countryCode` and `addressInstructions`. A copy of the database that leaks, a backup for instance, holds none of them in clear.

- **What it protects.** A dump or a backup of the database read without the server configuration. It does not protect against someone who reaches the files of the server: the key is there, as the password of the database is. This is said plainly in `docs/architecture.md`.
- **The key** is written in the server configuration (`config.php`), never in the database or the repository. It is kept apart from the backups of the database: **a lost key is lost data**, with no way back. The admin makes it on their computer (`npm run encryption:key`) and writes it in `config.php` before the install, or before the database update of 0.3.1; the README says how, and where to keep a copy. One key per instance, never changed: the database update refuses a key that does not open the records already encrypted, rather than encrypt the rest with it.
- **The email is found through its hash.** Sign-in, the forgotten password and the check that an email is unique compare `emailHash`, a keyed hash of the address in lowercase. An address is then compared exactly, letter by letter: "Jibé@" and "jibe@" are two addresses, which they are for the mail server too.
- **No search or sort in the database** on these fields. The lists of members are ordered by nickname, which stays in clear; a search on the names of members is done by the API once the rows are read (about 30 members).
- **Not encrypted**: the nickname (shown everywhere, unique, compared without regard to case or accents), the photo (a file on the disk, never served without sign-in), the instrument, the status, the preferences, the answers and levels of a member.
- **The export** writes these fields in clear in its zip, which is protected by the password asked before an export; the import encrypts them with the key of the server that receives them (`export-import.md`).
- **Moving to encryption** (decided with the owner on 2026-10-18, while it was built: one column per field, never a copy in clear beside it). Each field stays in its own column, encrypted in place. Migration 015 widens the columns, adds `emailHash` and drops the checks an encrypted value cannot pass; the database update encrypts the rows that exist right after it, with the key, which the SQL of a migration cannot use, and refuses to run without the key. Until a row is encrypted it is read in clear, so that sign-in keeps working on the database of the version before (`docs/architecture.md`, "Not locking oneself out"). Once every row is, nothing remains in clear; the release after makes `emailHash` required and stops reading rows in clear. The backups taken before the update still hold the fields in clear: they are replaced by new ones, then deleted.

### Accessibility options
The default design is not required to reach the highest level of the accessibility guidelines (WCAG AAA). The options below must let a member bring the app to level AA at least, and to AAA wherever that is feasible.

| Option | Values | What it does | Text shown under the option (fr) |
|---|---|---|---|
| High contrast | Off, on | Stronger contrast between text and background; translucent surfaces and coloured halos become plain and opaque | Renforce le contraste entre le texte et le fond. Utile en cas de basse vision, de fatigue visuelle ou de forte luminosité ambiante. |
| Text size | 100, 120, 140, 160, 180 or 200 % | Enlarges text without breaking the layout. An installed app has no zoom control, so this is the only way to get bigger text. A text never grows beyond the size of a page title, and page titles do not grow: they are large enough to read. Spacing and controls keep their size. **Kept on the device, not on the account** (see below) | Agrandit les textes sans modifier la mise en page. Ce réglage n’affecte que cet appareil. |
| Increased spacing | Off, on | More space between letters, between words and between lines | Aère le texte : espace entre les lettres, entre les mots et entre les lignes. |
| More legible font | Off, on | Replaces the typefaces of the app with one designed to tell similar characters apart (I / l / 1, O / 0). Atkinson Hyperlegible is the reference; the choice belongs to the design | Distingue plus nettement les caractères qui se ressemblent (I / l / 1, O / 0). |
| Reduced motion | Off, on | Removes animations and transitions of large amplitude | Supprime les animations et les transitions de grande amplitude. Utile en cas de troubles vestibulaires, de migraines ou de sensibilité au mouvement. |
| Extended timeouts | Off, on | Notifications and tooltips stay on screen until the member closes them | Les notifications et les infobulles restent affichées jusqu'à ce que tu les fermes. |

- The list and the wording come from another project of the owner, adapted to the "tu" used in this app.
- High contrast and reduced motion are also applied when the device asks for them, without the member having to set anything.
- Text size is offered as a slider with six steps: 100, 120, 140, 160, 180 and 200 %.
- **The text size belongs to the device, the five other options to the account** (decided on 2026-10-15, issue #18). A bigger text is wanted on a phone and rarely on a computer, whereas the other options answer needs that do not depend on the screen. So the text size is kept in the storage of the browser of each device, is never sent to the server, and a device starts at 100 % until the member changes it there; the five other options are saved on the account and follow the member from one device to another. The option says so on the screen, under its slider. Signing out or signing in leaves the text size of the device as it is.
- The exact visual effect of each option is defined by the design (`brass-band-design` skill). In Figma, text size, the legible font and high contrast are variable modes (`TextSize`, `Typeface`, two modes of `Scheme`), so a screen can be checked with them; increased spacing, reduced motion and extended timeouts are rules written in the skill. Every screen must hold with all six options on.

## 2. Section and instrument (`section`, `instrument`)

### Definition
An instrument is what a member plays. A section groups the instruments that play the same kind of part; in the French locale a section is a "pupitre". Each band organises its sections its own way, because it follows how its arrangements are written.

### Fields
| Field | Label (en) | Label (fr) | Required | Example | Realistic length | Rules |
|---|---|---|---|---|---|---|
| `section.name` | Section | Pupitre | Yes | P'tites basses | 5 to 15 | Unique. In the band's own words, never translated |
| `section.position` | Order | Ordre | Yes | 4 | — | Order of the sections in every list |
| `section.discordRoleId` | Discord role | Rôle Discord | No | @saxophoniste (stored as 1100458311290118204) | 17 to 20 digits | Chosen by an admin among the roles of the Discord server, which the bot reads. Unique. Empty: the section is not tagged |
| `section.icon` | Pictogram | Pictogramme | No | trumpet | — | One of the section pictograms shipped with the app. Empty: the generic pictogram |
| `instrument.name` | Instrument | Instrument | Yes | Trombone Sib | 5 to 15 | Unique across the band. Never translated |
| `instrument.sectionId` | Section | Pupitre | Yes | Trombone | — | An instrument belongs to exactly one section |
| `instrument.position` | Order | Ordre | Yes | 2 | — | Order inside the section |

### Starting library
The app ships with a starting library of sections and instruments, one per interface language. At install, the band picks what it plays from it, renames and regroups as it wishes, and adds what is missing. The chosen rows are copied into `section` and `instrument`; from then on they belong to the band, and the library is not consulted again.

The library is a file of the app, not a table. French library:

| Section | Instruments |
|---|---|
| Trompette | Trompette |
| Saxophone | Sax Alto, Sax Ténor, Sax Baryton (not preselected), Sax C Melody |
| Trombone | Trombone Ut, Trombone Sib |
| P’tites basses | P’tite basse (tubas, euphoniums and the like) |
| Souba | Souba (sousaphone) |
| Percu | Batterie, Percus |
| Flûte | Flûte, Piccolo |
| Clarinette | Clarinette |

Each section of a library comes with its pictogram: in the French library, in the order of the table, `trumpet`, `saxophone`, `trombone`, `tuba`, `sousaphone`, `drum`, `flute` and `clarinet`. These eight keys are the pictograms shipped with the app; a section added by the band starts with the generic one.

The first six lines are the organisation of the band that started the project. Their instruments are the ones preselected at install, except the Sax Baryton: a band unticks what it does not play and ticks the rest. Each library says, instrument by instrument, which ones are preselected.

Each instrument of a library also comes with its aliases, the spellings that name it in the files of songs. They are copied with the instruments that are kept, and listed in the Songs domain (`songs.md`, entry 2).

### Rules
- A section with instruments cannot be deleted. An instrument played by a member, or used by a part of a song, cannot be deleted. Deleting an instrument deletes its aliases. Both can be renamed and moved.
- **The members counted on an instrument are the current ones.** An invited member and a member who left are not counted as playing it. Their record still holds the instrument, so it cannot be deleted either: an admin is told so, apart from the count, and the others are told nothing about them.
- Moving an instrument to another section moves its members with it: the section of a member is always the one of their instrument.
- After install, an admin can add sections and instruments at any time.
- The pictogram of a section is chosen by an admin, at install or in the band settings. It is shown beside the nickname of each member of the section, in the directory and wherever a member is listed with their instrument.
- A refused deletion says why, with the numbers: how many instruments the section still has, how many current members play the instrument, or how many invited or former members still hold it.

### Relations
- A section holds one to several instruments; an instrument belongs to one section.
- Parts of songs refer to an instrument (Songs domain). The known spellings of an instrument in the names of files (`instrumentAlias`) are in the Songs domain.
- **A section is present at a gig slot as soon as one of its members is.** How this makes a slot playable is detailed with the Gigs domain; it is the reason why sections are an object and not a label.

### Access rights
| Who | View | Create | Edit | Delete |
|---|---|---|---|---|
| Any signed-in member | Yes | No | No | No |
| `ADMIN` | Yes | Yes | Yes | When unused |

### Display
- Sections are listed in the order of `position`, instruments in the order of their own `position` inside their section. Equal positions are ordered by name.
- Where one instrument is chosen (the instrument of a member), instruments are listed flat, in that same order. Sections are not shown as group titles: many hold a single instrument, and the section follows from the instrument.
- Representations in the design library: `Instrument/Row` (listed with its actions, to tick, or the one chosen in a list) and `Section/Card` (a section with its instruments, to pick and to manage them). Expected: mention (the instrument beside a member's nickname).

## 3. Session and password link (`memberSession`, `memberPasswordLink`, `pushSubscription`)

### Definition
A session is a device on which a member is signed in. A password link is a single-use address that lets a member choose a password: it serves for the invitation of a new member and for a forgotten password.

### Rules
- The device holds a random token in a cookie that page code cannot read and that is sent over HTTPS only. The database holds only the SHA-256 of the token, so that a copy of the database does not let anyone sign in.
- A session ends when it has not been used for 90 days, or one year after sign-in, whichever comes first.
- A member can sign out the current device, or all their devices at once.
- **An invitation leaves by email** (from 0.4.0, issue #50). With a mail server, the link created for an invited member is sent by the app to the email of their record, at once ("Envoyer l’invitation"); the app also shows the link once, so that the member manager can send it another way if the email does not arrive. Without a mail server, the member manager copies the link and sends it by the means of his choice. It is valid 7 days and once. The email is written in the language of the band, and holds the name of the band, the nickname of the member and the link, nothing else.
- **Sending the invitation again.** On the record of an invited member, "Renvoyer l’invitation" creates a new link and sends it by email: the former link stops working. The rule "Nobody acts on the access of someone who may do more than them" applies, and no new email leaves within 5 minutes of the previous one (`emailedAt`). The new link is also shown once, in the same panel "Invitation envoyée" as at the creation, so that the member manager can pass it on by another means (Discord, SMS) when the email does not arrive (issue #73, 1.1.0).
- **A link without email.** "Copier un lien d'invitation" creates a new link and shows it once, without sending any email; the former link stops working. It is offered with a mail server too (until 1.1.0, only without one).
- **An invited member is edited like a current member** (issue #72, 1.1.0): the record of an `INVITED` member shows its form to whoever manages members (the access table says "any record"). When the email of an invited member changes, their link is cancelled at once: it went to the former address, perhaps to someone else, who could take the account with it. With a mail server, a new invitation leaves at the same time for the new address, and its link is shown once, as when it is sent again; the 5 minutes between two emails do not apply, the address being another. Without one, the member manager copies a new link (owner, 2026-11-02).
- **Invitations of an import.** An import or a reprise that adds members who have no password sends each their invitation by email, unless the admin turns off "Envoyer les invitations par e-mail" (on by default; meant to be off on a test installation). The admin who imports is never invited. See `export-import.md`. The host sends 100 emails per hour at most: a band of thirty members stays below it.
- **A link asked from the sign-in screen is sent by the app**, by email, to the address of the member (rule "Forgotten password"). It is valid 1 hour and once. The email is written in the language of the member and holds the name of the band and the link, nothing else about the member. No new email is sent to the same member within 5 minutes of the previous one (`emailedAt`): a request made sooner changes nothing, and gets the same answer on screen.
- **Sending email.** The address the app writes from and the access to the mail server are in the configuration of the server, never in the database. An instance without them has no forgotten password by email: the forgotten password screen then sends the member to those who manage members.
- **The link carries its secret after a `#`.** That part of an address is never sent to a server: the secret does not end in the log of the host. The page reads it and sends it in the body of its requests.
- Creating a new link for a member, by either way, cancels the previous one. So does changing their roles or their password (entry 1, "Rules").
- Using a password link sets the password, moves an `INVITED` member to `ACTIVE`, deletes the link and every existing session of the member, and signs the member in.
- **An invitation is completed in one request.** The link of a member still `INVITED` shows them their own record, as whoever invited them filled it in, so that they can check and complete it. Their details, their photo, their accessibility options and their password are then sent together and saved together, or not at all: an invitation that is abandoned changes nothing. Whoever holds the link reads that record; the link already lets them take the account, so it gives away nothing more. The link of a current member (a forgotten password) shows the nickname only.
- **An invitation tolerates ten refusals.** A record sent with the link of an invitation is refused when its nickname or its email is already taken, which tells whoever holds the link that someone of the band has it. These refusals are counted on the link (`refusedCount`), at the first step as at the last: at the tenth the link is deleted, the invitation shows as expired, and a member manager creates a new link.

### Limits per visitor
Decided with the owner on 2026-10-24 (issue #51, pentest), for 1.0.0. The public addresses count what each visitor does, so that one visitor can neither try secrets without end nor tie up the server (`requestLimit`).

| Addresses | What is counted | Limit per visitor |
|---|---|---|
| Sign-in, install key, install, the check, validation and use of a password link | Each wrong secret: a wrong password, install key or link | 30 in 15 minutes |
| Forgotten password | Each request | 10 in an hour |

- Beyond the limit, the address answers "too many requests" (HTTP 429) with the time to wait, until the window ends; the screens show it as a refusal or as "try again in a moment". Windows are fixed: a count starts again at the quarter or the hour.
- Wrong secrets are counted rather than requests, so that thirty members signed in on the same network at a rehearsal are not stopped. A form refused for what it holds (a password too common, a nickname already taken) is not a guess and is not counted: a band answering its invitations together on the hall's network must not lock itself out.
- The calendar address is not limited: a calendar service (Google Agenda) reads the addresses of many people from the same network address, and an address that was reset and is still read there would stop the others. Its 32 random characters cannot be guessed, and a wrong one costs the server one read.
- The visitor is known by the network address the server sees, never by what a request says of itself (`X-Forwarded-For`); an IPv6 address by its first half, which one device or one home usually holds whole. It is stored only as a keyed hash, with the kind of count, in a row deleted when its window has ended, at the next check of any visitor.
- The forgotten password limit protects the mailbox of the band as much as the members: the host sends 100 emails an hour at most, and the 5 minutes between two emails go member by member.
- The numbers are fixed in the code, like the other rules of access.

### Access rights
| Who | View | Create | Delete |
|---|---|---|---|
| A member | Nothing is listed | A session, by signing in | Their own sessions, by signing out |
| `MEMBER_MANAGER`, `ADMIN` | Whether a link is pending for a member, and until when it is valid; the link itself only at the moment it is created | A password link for any member they may act on (entry 1, rule "Nobody acts on the access of someone who may do more than them") | A pending link; all sessions of a member, by marking them `LEFT` |

### Push notifications
- A member accepts notifications device by device, when they ask for it in the app: the browser is never made to ask by itself. The device then gives the app an address and two keys (`pushSubscription`), which is all the app needs to write to it.
- A subscription belongs to a session. Signing the device out, an expired session, a changed password and leaving the band all delete the session, and the subscription with it.
- The member turns notifications off on a device from the app, which deletes the subscription. A subscription the push service reports as gone is deleted too.
- A notification names a gig or a song and nothing about a member.
- Which kinds of notifications a member receives is a setting of the account (entry 1, "Notification settings"), not of the device.

### Install guide
Decided with the owner on 2026-10-18 (issue #36), **for 0.3.1**. The app asks to be put on the home screen of a phone: installed, it opens full screen, and on an iPhone it is the only way to receive notifications.

- **When.** Once per device: right after a member signs in, or completes an invitation, on a phone or a tablet, in a browser. Never when the app is already installed (opened from its icon), never on a computer: Chrome and Edge offer to install it themselves.
- **What.** A screen that says why in one line, then how, for the device: on Android, a button "Installer l'app" that opens the install window of the browser when the browser offers one, else three steps through its menu ⋮; on an iPhone or an iPad in Safari, three steps (changed on 2026-10-24, issue #57): touch the address of the app, then "Partager" (the square with an arrow); touch [+] "Sur l'écran d'accueil", with "Ouvrir comme app web" left on; touch "Ajouter", then open the app from its new icon; on an iPhone in another browser, "open this link in Safari" with a button that copies the link. The steps are drawn with the icons of the app, never with pictures of the system, which change with each version.
- **Later.** "Plus tard" closes it. The app never offers it again by itself; it stays in the settings ("Installer l'app", in "Mon compte"), shown only while the app is not installed on that device. The button of the notifications screen on an iPhone ("Ajouter l'app à l'écran d'accueil") opens the same guide.
- **Kept on the device**, in the storage of the browser, like the text size: whether the guide was offered. Nothing is sent to the server, nothing is stored about the device.

### Personal data
- No device name is stored, and no IP address in clear. `requestLimit`: a keyed hash of the network address of a visitor of the public addresses. Purpose: the limits per visitor. Seen by no one, never logged, deleted once its window has ended, at the next check of any visitor.
- `pushSubscription`: the address and the keys of a device. Purpose: the notifications of the app, the reminders to answer for a gig and those the member chose in their notification settings (entry 1). Seen by no one, the member included; never sent to the front, never written to a log.

## 4. Storage conventions

These apply to every table of the app and are not repeated in the DBML.

- Every table carries `createdAt`, `updatedAt` and `updatedByMemberId` (the member who made the last change; empty when the app did it by itself, at install for instance). This is a technical trace, not business history: no screen shows it. One exception: `requestLimit`, a counter no member edits, whose rows last an hour at most.
- Instants are stored in UTC, in `DATETIME` columns. `TIMESTAMP` is not used: in MySQL it stops in January 2038.
- Text is compared without regard to case or accents (`utf8mb4_unicode_ci`): "Jibé" and "jibe" are the same nickname.

## 5. Open questions

None blocking. Validated by the owner on 2026-10-11 (v1.14): `section.icon`, `memberPasswordLink.emailedAt` and the 5 minutes between two emails, the forgotten password by email for current members only, the six steps of the text size, the rules found while writing the API (nobody acts on the access of someone who may do more, a member who left is not edited, the current password is asked to change it), and the invitation completed in one request.

Kept as they are, by default:

- A name holds at least one letter or digit. A nickname can still imitate another one with letters of another alphabet that look the same (a Cyrillic "А" for a Latin "A"): accepted; members know each other, and refusing mixed alphabets would refuse real names.
- A member who edits their own record learns that an email or a nickname is taken, even by an invited member or one who left, whom they cannot see: the two must be unique.
- A member changes their own email without being asked their password.
- Wrong install keys are counted per visitor (entry 3, "Limits per visitor"), since 1.0.0. On a database without its tables yet (a new host, before the install), nothing can be counted: a wrong key is then answered after one second, as before 1.0.0. The key must also be 16 characters at least: a shorter one counts as no key, and install stays closed.
- A server whose install key is still empty answers like a wrong key.

Not built yet:

- Exporting the list of members, which asks for the password again.
- The emails are plain text until 0.4.0, which draws them in HTML (issue #65, Figma page `Emails`).

Noted for later domains:

- How presence per section makes a gig slot playable: Gigs domain. `POWER_MEMBER` members count in it like `ACTIVE` ones.
- Reminders to answer for a gig are sent to `ACTIVE` members only, never to `POWER_MEMBER` ones: Gigs domain.
- The Discord account of a member (`discordUserId`): not kept with the Discord feature (owner, 2026-10-18: the band uses Discord through its channels, not through private messages). The Discord button of the member sheet is removed from Figma.
