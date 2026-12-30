# Changelog

What changes in the app, version after version. This file is written by
`npm run changelog` from `web/src/changelog/en.json`: do not edit it by hand.

## 1.2.0 — 2026-12-29

### Added

- The list of gigs lets you answer a gig directly, without opening it, as on the home screen.
- A comment of 140 characters can be left with an answer to a gig, for each slot. The whole band reads it in “Qui vient”, and nobody is notified.
- The slots of a gig are put in order by dragging them, or with Alt and the arrow keys.
- An overview of the gigs to come (“Vue d’ensemble”), for the board: where each one stands, with “Valider” and “Relancer” on the spot.
- A role “Bureau” (the board): it allows managing the gigs.
- A status “Guest”, in line with the statutes of the band: no reminder to answer, out of the directory and of who comes by default, no rating of songs.
- A song in progress can be added to a setlist, marked as such in the list of songs. The generator never proposes one.

### Changed

- The home screen was reviewed: the new songs no longer cover the gigs, they are at the bottom. The next 3 gigs come first, then the gigs without an answer. As long as some gigs have no answer, an alert leads straight to that section.
- In the list of gigs, “Annulés” and “Passés” show only those gigs, one filter at a time; the past gigs are sorted from the latest to the oldest.
- Who comes shows in full on every gig: confirmed, in progress, and past (“Qui est venu”).
- The directory shows active members and power members. “Actifs”, “Power members” and “Guests” each show those members alone, one filter at a time.
- In the MIDI player, a section of several instruments no longer covers the others: its tracks share their volume.
- The Live mode follows the light or dark appearance.

### Fixed

- A file dropped on a song is no longer left out when the song is saved right after: “Enregistrer” waits until the app has recognised it.
- Emojis made of several (a profession, a family) are no longer cut in two when saved.

## 1.1.0 — 2026-11-01

### Added

- Sending an invitation again shows a confirmation panel, and the link to pass on by another means if the email lands in spam. “Copier un lien d’invitation” gives a link without any email.
- When editing a song, “Ne pas prévenir la fanfare” saves its files without any notification, for a technical correction.
- A gig with an address and no GPS coordinates shows its map: the server finds where the address is (OpenStreetMap), the form says so under the field, and coordinates typed by hand still win.
- From a song, “Toutes les partitions” downloads every part in one .zip.
- A member can hold a secondary instrument and say which one they bring to a gig; the gig counts them in that section.
- A member can let one other member answer gigs for them (“Peut répondre pour moi”).

### Changed

- The Live mode was redesigned: “Jouer avec le MIDI” is easier to see, written in full. The button at the left opens a panel with both the manual tempo and the tap. A settings screen chooses how the lines jump and whether a visual metronome shows. When the MIDI plays, a playhead moves at the tempo of the song. The size of the score can be adjusted. The controls can be made smaller to leave more room to the score. In landscape the score scrolls as one continuous line; on a tablet or a computer it is one column at the width of the screen.
- On a device older than the app (before iOS 16.4), the PDF, MIDI and Live modes say so and offer to download the part, instead of blaming the network.
- Only the power members who answered show in the attendance, whatever their answer. Who manages gigs finds those who did not answer in a folded group at the end, to keep answering for them.
- The texts of the interface were rewritten so as not to show a gender (epicene wording).

### Fixed

- Fixed the wrong key of a MuseScore file edited by a script (e.g. “8 bit”).
- When the first measure has no tempo, the tempo of a song is the one where the music starts; the MIDI player and the Live mode no longer play it too fast.
- The MIDI player plays on a computer whose sound takes time to start (a Bluetooth headset, Safari, Windows). When the sound of the device does not start, the app says so and offers to try again, instead of blaming the network.
- The record of an invited member can be edited, its email included; a changed email cancels the former invitation link and sends a new one to the new address.
- In the list of songs, the filters “Proposés” and “Abandonnés” show those songs alone, one filter at a time.
- Scores show on browsers a year or two old (iOS 17 and 18 among them): they get a version of the PDF reader written for them.
- On iPhone and iPad, downloading a file goes through the share sheet (“Enregistrer dans Fichiers”, AirDrop…) instead of opening it in the app with no way back.
- After an update of the app, when the database must follow before anything works, the app opens on the update screen instead of an error: the admins apply the update there; the others only have to come back in a moment.

## 1.0.0 — 2026-10-24

### Changed

- A new password has 15 characters at least, and can be neither among the most used passwords nor built from the email or the name of the band. A password chosen before still signs in.

### Fixed

- Security fixes following the pentest.
- On a computer, a click anywhere on the line of a member in “Manage members” opens their record, the “…” at its end included.
- The icon of the band now shows at the top of the emails, whatever the mail app.

## 0.4.0 — 2026-10-24

### Added

- The admin can export the data of the band, import an export, and load a band from spreadsheets (members, songs, gigs, answers), from the band settings. The browser then makes the MIDI file and the score of each MuseScore file loaded.
- An invitation leaves by email, and can be sent again from the record of the invited member.
- The setlist generator asks for a length, 45 minutes to start with, set by the admin.

### Changed

- Ten accent colours, four of them new; a colour chosen before moves to the one that replaces it.
- The emails of the app are drawn in the colours of the band.
- The length of a setlist is shown above its songs, and under its title when it is read.
- A new member starts in the dark scheme.

### Fixed

- The browser tab shows the icon of the band in Safari too.

## 0.3.2 — 2026-10-24

### Added

- In the list of songs of a setlist, the songs not played yet in the gig can be filtered, and by mood.
- A gig shows the messages of its Discord channel that tag the app.

### Changed

- A song shows the Discord messages that tag both the app and the section of the signed-in member; the tag of the app is taken out of the message.
- A song you have not rated yet says so, and a rating more than a year old asks whether you still agree.
- The steps to install the app on an iPhone follow Safari as it is today.
- The mood “Medium” is now called “Normal”.

### Fixed

- The Live mode draws the key signature of scores saved with MuseScore 4.

## 0.3.1 — 2026-10-23

### Added

- After sign-in, a phone offers once to put the app on its home screen, with the steps for that phone. It stays in the settings, under “Install the app”, while the app is not installed.

### Changed

- The names, email addresses, phone numbers and addresses of members are encrypted in the database.
- An “if needed” answer now counts for whether a gig can be played, and the gig names who it counts on.
- A song has a mood and the places of a set it can be played at, instead of its categories, and a copyright field. The setlist generator follows them.
- A band without Discord no longer sees it in the form of a song.

### Fixed

- The browser tab shows the icon of the band.

## 0.3.0 — 2026-10-18

### Added

- Discord: the songs and gigs open their channel, and the sheet of a song shows the latest messages that tag your section.
- Choose how each notification reaches you: by notification, by email, or both.
- The band can give the installed app an icon of its own.
- Songs now have a length and style and difficulty information, used by the new setlist generator.
- The MIDI player can loop over several rehearsal marks that follow each other.

### Changed

- The reminders to answer reach you by email when none of your devices receives notifications.

### Fixed

- An instrument hidden or left empty in the MuseScore file no longer shows in the MIDI player nor in the Live mode.

## 0.2.0 — 2026-10-16

### Added

- New types of notifications in a new settings screen: playable and confirmed gigs, the live setlist, new songs, new MuseScore files, new parts for your instrument.
- Calendar sync of your gigs.
- In a setlist, add songs from the list of every song; dots show how often a song is already played at the gig.
- The Live mode can follow the MIDI player: the score scrolls with the music.

### Changed

- In a setlist, swipe a song to the left to remove it.
- The phone that moves the live setlist no longer receives a next song notification.

### Fixed

- The waveform of a recording shows its quiet and loud parts again.
- On iPhone, no more dark band at the top of the installed app.

## 0.1.1 — 2026-10-16

### Changed

- The app now shows this changelog.
- The text size adjustment is now a per-device setting.
- A gig confirmed by mistake can go back to Accepted or Proposal.
- The address of a gig and the description of a setlist fit on several lines.

### Fixed

- The end date of a gig can be removed.
- When adding a song to a setlist, the suggestions no longer hide under the keyboard.
- On iPhone, the MIDI player no longer stays silent when you come back to the app.

## 0.1.0 — 2026-10-13 — the first beta

### Added

- The first beta: the members of the band, the songs with their recordings, MIDI files, scores and reading mode, the gigs with the answers of everyone, and the setlists.
