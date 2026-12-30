# Business dictionary — Songs domain

> v1.15 — 2026-12-30 · For 1.2.0, decided by the owner · No change to the tables · A guest does not see the averages of the band either: they are in the card a guest does not have (issue #90)
> v1.14 — 2026-12-29 · For 1.2.0, decided by the owner · No change to the tables · The latest songs of the home screen: the songs in progress, then the three latest of the repertoire by `inRepertoireOn` (issue #92); a guest rates no song (issue #90); the tracks of a section of several instruments are turned down (issue #87); a song in progress can be added to a setlist, never proposed by the generator (issue #86)
> v1.13 — 2026-11-08 · For 1.1.0, asked by the owner after a try on beta · No change to the tables · In landscape the reading position is half a measure from the left edge; the MIDI of the Live mode pauses when the phone locks
> v1.12 — 2026-11-07 · For 1.1.0, decided by the owner · No change to the tables · The parts of the secondary instrument of a member (Members domain) are theirs too
> v1.11 — 2026-11-01 · For 1.1.0, to validate by the owner · No change to the tables · The tempo of a file is the one in force at its first note (issue #71); the engine of the app reads a third thing of MuseScore 4 wrongly, the order of `<tpc>` and `<tpc2>` (issue #71); the Live mode reworked (issues #69, #74, #75, #76, #77): one column from 768, one line in landscape, the switch "Jouer avec le MIDI", the Tempo sheet, the reading settings kept on the device, the visual metronome, the playhead, hidden controls; a quiet change of a song, without notification; the two filters of the list show their status alone, one at a time; the visual metronome follows the MIDI switch until the member chooses; every part of a song in one archive (2026-11-04)
> v1.10 — 2026-10-24 · Validated by the owner, for 0.3.2 · Model: `songs.dbml` v1.10 · Migration: `016_memberSongRatedOn.sql` · A song the member has not rated stands out on its sheet, and levels older than a year are asked again (`memberSong.ratedOn`, issue #44); the Discord card of a song shows the messages that tag both the app and the section, without the tag of the app, all of them (issue #45); the mood Médium is labelled Normal
> v1.9 — 2026-10-23 · Validated by the owner, for 0.3.1 · Model: `songs.dbml` v1.9 · The mood of a song and the places a set can give it replace its categories, "can also be" and "never first" (issue #47); the copyright of a song (issues #47 and #46); the form of a song shows nothing of Discord for a band without it (issue #49)
> v1.8 — 2026-10-18 · Validated by the owner (0.3.0) · No change to the tables · A part hidden in the MuseScore file is shown neither by the MIDI player nor by the Live mode (issue #35)
> v1.7 — 2026-10-18 · Validated by the owner (0.3.0) · Model: `songs.dbml` v1.7 · No migration yet · What the setlist generator reads, taken from the repertoire file the band used until now (issue #25): the length of a song, the day it entered the repertoire, its categories, never first, tiring and tricky for some sections; the Discord channel shown to every member as a link (issue #33); a MIDI track without notes is not shown (issue #35); the loop of the MIDI player over several rehearsal marks that follow each other
> v1.6 — 2026-10-16 · No change to the tables · Milestone 0.2.0, with Members v1.21 (migration `013_notificationsAndCalendar.sql`): the notifications of a new song, a new MuseScore file and a new part (issue #23); the outline of a recording measures its loudness, and an outline of an older kind is computed again (issue #29); the Live mode driven by the MIDI player (issue #10)
> v1.5 — 2026-10-13 · Decided with the design of the home screen (Figma, page `Home`): the latest songs of the repertoire. No change to the schema
> v1.4 — 2026-10-13 · Dictation of a setlist, decided with the owner after its prototype: the phrases it learns for a song (`songSpokenName`, entry 4), edited by whoever manages songs in the form of the song (Figma, page `Songs`, section 7) · Migration: `011_songSpokenName.sql`
> v1.3 — 2026-10-13 · The reading mode ("Live") and the rehearsal marks, settled with the owner while they were built: only real rehearsal marks count; the part of the member's instrument; repeats and voltas followed, jumps in words not; the tempo of the band, else the one of the score, or tapped. No change to the schema
> v1.2 — 2026-10-13 · Validated by the owner on 2026-10-13 · The MIDI file and the MusicXML of a song are produced from its MuseScore file by the browser that imports it (`song.musicXmlPath`); an instrument chosen by hand during an import can be remembered as an alias; the aliases are managed in the band settings by whoever manages songs; the tracks of the MIDI player are read with the same aliases · Migration: `007_songMusicXml.sql`
> v1.1 — 2026-10-12 · Model: `songs.dbml` · Rules settled with the design of the screens, no change to the schema. Validated by the owner on 2026-10-12 for what the simple version of songs uses (last file wins, files changed by dropping, download everything, peaks computed once by the browser, deletion asks first); the two rules about the tempo and the rehearsal marks wait for the MIDI player and the reading mode · Migrations: `006_songs.sql`
> v1.0 — 2026-10-12 · Validated

The songs named in this document are well-known ones, taken as examples: they are not the repertoire of a band. The names of members are made up.

## 1. Song (`song`)

### Definition
A piece the band plays, is learning or considers learning. Every song is a cover: it has an original title, an original artist and the cover art of the original. In the French locale a song is a "morceau".

### Fields
| Field | Label (en) | Label (fr) | Required | Example | Realistic length | Rules |
|---|---|---|---|---|---|---|
| `name` | Internal name | Nom interne | Yes | Crazy · Seven Nation | 3 to 30 | The name the band gives to the song, shown everywhere. Unique, compared without regard to case or accents. Never translated |
| `originalTitle` | Original title | Titre original | Yes | Crazy in Love · Seven Nation Army | 3 to 60 | Never translated |
| `originalArtist` | Original artist | Interprète original | Yes | Beyoncé feat. Jay-Z · The White Stripes | 3 to 50 | Free text: one field, even for several artists. Never translated |
| `copyright` | Copyright | Droits d'auteur | No | Jack White · Beyoncé Knowles, Shawn Carter, Rich Harrison, Eugene Record | 10 to 200 | Authors and composers, as the collecting society knows them (the Sacem in France). Free text, never translated. Used by the Sacem credits (issue #46, 0.3.2) |
| `bpm` | Tempo (bpm) | Tempo (bpm) | No | 104 | 2 to 3 digits | A whole number from 20 to 400. Filled only when the band plays at another tempo than the one of the MuseScore file. Empty: the tempo of the file |
| `status` | Status | Statut | Yes | IN_REPERTOIRE | — | See life cycle |
| `versionOn` | Last update | Dernière mise à jour | No | 2026-09-14 | — | The day the arrangement last changed. Typed by hand, never in the future |
| `versionNote` | Version note | Note de version | No | Nouveau pont avant le dernier refrain, la fin est doublée | 0 to 300 | Can hold several lines |
| `clipUrl` | Video clip | Clip | No | https://www.youtube.com/watch?v=… | 30 to 100 | The address of a YouTube video. Played inside the app. See "Clip" |
| `clipThumbnailPath` | Clip thumbnail | Vignette du clip | No | — | — | Never typed: fetched by the server. See "Clip" |
| `discordChannelId` | Discord channel | Salon Discord | No | 1203984756120394875 | 17 to 20 digits | Digits only. Unique: one channel per song. Typed as the link of the channel ("Copier le lien du salon" in Discord) or as its identifier; the app keeps the identifier, and refuses a link of another server than the band's |
| `durationSeconds` | Length | Durée | No | 3:52 | 4 to 5 | Typed as m:ss, from 0:10 to 20:00. See "Setlist attributes" |
| `inRepertoireOn` | In the repertoire since | Au répertoire depuis | No | 2015-01-01 | — | Never in the future. See "Setlist attributes" |
| `mood` | Mood | Ambiance | Yes | PARTY | — | One of Chill, Normal, Teuf. Normal by default. See "Setlist attributes" |
| `songPosition` | Possible positions | Positions possibles | Yes | SECOND_HALF, END | — | One to five of Début, 1re moitié, Milieu, 2e moitié, Fin. A new song gets 1re moitié, Milieu and 2e moitié. See "Setlist attributes" |
| `songTiringSection` | Tiring for | Fatigant pour | No | Trompette | — | Zero to several sections |
| `songTrickySection` | Tricky for | Ça tricote pour | No | Saxophone | — | Zero to several sections |
| `coverPath` | Cover art | Jaquette | No | — | — | An image file: JPEG, PNG or WebP, square. See "Files" |
| `museScorePath` | MuseScore file | Fichier MuseScore | No | — | — | A `.mscz` file. See "Files" |
| `midiPath` | MIDI file | Fichier MIDI | No | — | — | A `.mid` or `.midi` file. See "Files" |
| `audioPath` | Recording | Enregistrement | No | — | — | The song played by the band: an mp3 or m4a file. See "Files" |

### Life cycle
| Status | Meaning | Goes to | Trigger | Effects |
|---|---|---|---|---|
| `PROPOSED` | Proposed for the repertoire, not started. The status of a new song | Any other | Whoever manages songs sets it by hand | None |
| `IN_PROGRESS` | Being arranged and learned | Any other | By hand | None |
| `IN_REPERTOIRE` | Played by the band | Any other | By hand | None |
| `TEMPORARY` | Learned for one occasion and playable, not meant to stay in the repertoire | Any other | By hand | None |
| `ABANDONED` | No longer played, or given up before it was ready | Any other | By hand | Nothing is erased: record, files and levels are kept |

The status labels in French are "Proposé", "Montage en cours", "Au répertoire", "Temporaire" and "Abandonné". A song has one status at a time: a temporary song is not also "in progress". No status changes by itself, and every status can follow every other: a song given up can be taken up again.

### Files
- **Stored as files, not in the database**, under a name chosen by the app, never the name of the uploaded file. The database holds the path: a file is not found by a name built from the name of the song, so renaming a song touches no file. A backup is the database and the storage folder together.
- **One file of each kind per song at most.** Sending a new one replaces the old one, which is deleted. Every file can also be removed.
- **None is required.** A song that is only proposed has no file yet.
- **Never public.** Every file is served to signed-in members only, through the API.
- **What a file is is decided from its content**, and its extension has to agree.
- **Cover art.** JPEG, PNG or WebP, no SVG. Always square: the browser crops the image to a centred square and reduces it to 1024 pixels a side before sending it, as for the photo of a member, and the server accepts a square image of that size at most.
- **Recording.** A recording of the band itself, not the original: mp3 or m4a.
- **Size limits** (decided on 2026-10-12): 10 MB for the MuseScore file and for the recording, 5 MB for a part, 1 MB for the MIDI file, 10 MB for the MusicXML file, 2 MB for the cover art once reduced.
- **Downloading.** A file is offered under a readable name built by the app from the name of the song, and the instrument for a part.
- **Downloading everything.** From the list of songs, a member downloads in one `.zip` archive the parts of their own instrument, every recording, every MIDI file or every MuseScore file, for the songs the list shows (search and filters included). The server builds the archive on demand; nothing is stored.
- **Every part of a song** (owner, 2026-11-04, for 1.1.0). From a song, a member downloads every part of the song in one `.zip` archive, one PDF per instrument, in the order of the band's instruments, built by the server on demand like "Downloading everything"; nothing is stored. The archive is named after the song ("Partitions - Seven Nation Army.zip") and each PDF after the song and the instrument ("Seven Nation Army - Sax Alto.pdf"), by the rule "Downloading". Offered when the song has at least one part. Every member.
- **The waveform of a recording.** The MP3 mode draws the recording as bars the member touches or drags. Its outline is computed once per recording, not each time it is played: by the browser that sends the recording, and kept in a small file beside it, which goes when the recording goes. Each bar is the loudness of its slice of the recording (the root mean square of its samples), against the loudest slice: a quiet intro is low, a chorus high. The loudest sample of each slice was used until 0.2.0, and gave a flat outline on every recording, since a produced recording reaches its peak almost everywhere (issue #29). The outline says how it was computed: an outline of the older kind is not shown, and is computed again by the browser of whoever manages songs, the next time they open the MP3 mode of the song (decided with the owner on 2026-10-16). Until then the waveform is a plain line of bars.
- **Generated files.** The MuseScore file is the source of the score. When one is sent, the browser of whoever sends it produces two files from it and sends them with it: the MIDI file, whose tracks are named after the staves of the score, and the score as MusicXML, which the reading mode shows. Both replace the ones in place. MuseScore cannot run on the host, so nothing is converted there. The engine of the app (`webmscore`, a MuseScore 3 engine) reads three things of a MuseScore 4 file wrongly, and the app rewrites the file before giving it to the engine: a line it does not know, a part written in concert key, and a `<tpc2>` written before `<tpc>` in a note (seen in files edited by a script; the MuseScore 3 engine then plays the staff at a wrong pitch, issue #71, 1.1.0).
- **Rehearsal marks.** The rehearsal marks of the MuseScore file ("Repère", added with Ctrl+M) are offered by the MIDI player to choose the range it plays again (they are written in the MIDI file the app produces, each at the measure it is played at), and by the reading mode to choose where to start (it reads them in the score). A staff text or a system text is not a mark: it can say anything (owner, 2026-10-13).
- **A loop over several rehearsal marks** (decided on 2026-10-18, 0.3.0). The marks of the loop are boxes to tick, not a single choice: one mark, or several that follow each other. Ticking a mark further on ticks those between, so the range has no hole; unticking the first or the last mark shortens the range; unticking a mark in the middle ends the range just before it. The loop goes from the first measure of the first mark to the last measure of the last mark, and the two measure fields follow. The button says the measures ("Boucler les mesures 17 à 40").
- **The reading mode ("Live")** shows the part of the member's instrument, found by the name of its staff as a track is (entry 2, "Reading the name of a track"); any other part is one tap away. The score moves at the tempo: the one of the band (`bpm`), else the one of the file (rule "The tempo of a file"), or the one the member taps. Repeats and voltas are followed, and bring the score back; a jump written in words (D.S., D.C., to the coda) is not, and the member drags the score there (owner, 2026-10-13).
- **The layouts of the reading mode** (1.1.0, issues #69 and #75). Below 768 in portrait, the score is drawn in lines that rise. Below 768 in landscape, the part is one continuous line, drawn at 150 % of the chosen size, that scrolls to the left; the reading position is half a usual measure from the left edge (half the median width of the measures drawn, 44 px at least and a quarter of the width at most), so that the end of the measure before stays in sight, and the controls are a vertical bar at the right. From 768, the score is one continuous column at the width of the pane (at most 1232 px), never lines placed side by side.
- **The tempo is set in one place** (1.1.0, issue #74). The Tempo tile opens the Tempo sheet: the tempo is set with − and + (by 4), or tapped on a pad (the eighths in compound time). Tapping starts the reading on the next 1 at the tapped tempo, and closes the sheet.
- **The reading settings** (1.1.0, issues #76 and #77): the scrolling (continuous; quick jump, the default; slow jump), the size of the score (50 to 150 %, by 10; 100 by default), the visual metronome (until the member chooses, on when "Jouer avec le MIDI" is on and off otherwise; once chosen, kept like the others: owner, 2026-11-03) and hiding the controls while playing (off by default). They are kept on the device, for the member (the storage of the browser, under a key holding the member identifier, as the install guide), and never sent to the server. Reduced motion (the option of the member or the device) forces the quick jump, without transition. The scrolling setting does not apply in landscape, where the line moves continuously.
  - **Continuous**: the score moves all the time, so that each line reaches the reading line exactly when it starts. **Quick jump**: the score moves one line at its start, in 0.4 s. **Slow jump**: the score moves in 1.2 s, starting one beat before the line ends.
  - **The visual metronome** counts the beats of the time signature (the dotted quarter in 6/8), the first one marked; the beat being played grows in its place, the others do not move.
  - **Hidden controls**: by the setting while it plays, or by the chevron of the controls. The top bar and the controls disappear, the metronome stays, and a handle at the bottom shows the measure and the tempo; a tap on it or on the score shows the controls again, and so does a new reading.
- **Not kept**: the switch "Jouer avec le MIDI" (off at each opening) and the tempo (the band's, else the file's, at each opening). The MIDI tracks and the volume of the muted tracks stay the state shared with the MIDI mode of the song.
- **The reading mode driven by the MIDI player** (decided on 2026-10-15, issue #10; changed in 1.1.0, issue #76). The switch "Jouer avec le MIDI" of the reading mode replaces the piano button and the sheet "Lire avec le MIDI". When it is on, Play starts the MIDI player from the start measure at the tempo shown, and the score follows the position of the player, repeats and codas included, instead of the clock of the tempo. The tempo then takes the bounds of the MIDI player (one third to one and a half the tempo of the file; the band's is always reachable). Tapping the tempo works with the MIDI too: the player starts on the next 1 at the tapped tempo. The tracks (mute) and the volume of the muted tracks are set in the reading settings, under "Pistes du MIDI", shown only when the song has a MIDI file. While it plays, a chip says so ("Suit le MIDI · 124 · 6 pistes") and opens the reading settings. A song without a MIDI file, or whose conversion failed, shows the switch disabled, with the reason. There is no MIDI player of its own outside the song (no mini-player), and no loop in the reading mode.
- **The playhead.** None when the clock moves the score: the band never keeps a perfect tempo. When the MIDI player drives, a vertical line in the accent moves across the current line, placed inside the measure from the position of the player. In landscape it is the fixed reading position, the line moving under it. The line moves with no jump from one measure to the next. When the phone locks or the app is left while the MIDI plays (on a computer, another tab too), the MIDI pauses at the measure being heard: the device stops its sound and does not start it again without a gesture, so the member plays again from the start of that measure. A tapped tempo that waits for its 1 does not start while the phone is locked.
- **When the conversion fails**, the MuseScore file is kept and the import says that the MIDI player and the reading mode have nothing for this song. A `.mid` or a MusicXML file exported by hand from MuseScore and dropped with the others is then used: a file dropped by hand counts only when the MuseScore file gave none. Without one, the MIDI file and the MusicXML the song had from an earlier MuseScore file are removed: they are no longer those of its score.

### Import
Whoever manages songs drops the files of a song together, in any number and any order, and the app puts each one in its place.

| The file is | It becomes |
|---|---|
| A JPEG, PNG or WebP image | The cover art |
| A `.mscz` file | The MuseScore file |
| A `.mid` or `.midi` file | The MIDI file, when the MuseScore file gives none |
| A `.musicxml` or `.mxl` file | The MusicXML file, when the MuseScore file gives none |
| An mp3 or m4a file | The recording |
| A PDF | The part of the instrument its name tells (entry 2, "Reading the name of a file") |

A NoteWorthy file (`.nwc`), which the earlier app kept, is no longer one of them: every song has a MuseScore file.

- **Nothing is saved before it is shown.** The app shows where each file goes, and whoever manages songs corrects or confirms. A PDF whose name tells no instrument, or two instruments, is shown without one and is given one by hand.
- **Two files for the same place** (two images, two PDFs of one instrument) ask nothing: the last one dropped wins. The case is rare, and a question would cost more than it saves.
- **A file of another kind is refused**, with its name and the reason. The other files are kept.
- **A file that takes the place of an existing one is announced** before it replaces it.
- **The files of an existing song are changed the same way.** There is no field per part: files dropped on a song take the place of the file of the same role, by the rules above, and the rest stays. The files about to be replaced are listed, each can be withdrawn, and nothing changes before the form is saved.
- This is what the import of the earlier app of the band did. Two things differ: a file is no longer renamed after the song, and it is no longer found by its name but by the path the database holds.

### Clip
- **YouTube only, for now.** The address has to be the one of a YouTube video, in one of the forms YouTube gives (`youtube.com/watch?v=…`, `youtu.be/…`); any other address is refused. It is stored as typed, and the app reads the identifier of the video from it.
- **The clip is played inside the app**, on the sheet of the song, which shows the thumbnail of the clip with a play button.
- **Nothing is loaded from the video site before the member asks to play.** The player of the site is loaded when the member presses the button, in the mode of YouTube that sets no cookie before playing. Opening a song therefore reports nobody to the video site.
- **The thumbnail is kept by the app** (`clipThumbnailPath`). When the address is saved, the server fetches the thumbnail of that video from the image server of YouTube, once, and stores it with the other files of the song; it is then served like them, to signed-in members only. A thumbnail shown straight from YouTube would report every member who opens the song. The server only ever asks that one image server, for an identifier it has checked: the address typed is never fetched.
- **The thumbnail follows the address**: fetched again when the address changes, deleted when it is removed. Nobody uploads it. When it cannot be fetched, the clip is saved all the same and the cover art stands in for the thumbnail.

### Rules
- **Two songs cannot have the same internal name.** Two songs can have the same original title: two arrangements of one original.
- **The tempo of a file is the one in force at its first note** (1.1.0, issue #71). In the MIDI file: the tempo in force at the tick of the first note of any track, not the first tempo written (MuseScore writes its default 120 at the start when the tempo mark is not on the first measure). In the MusicXML: the last tempo written before, or in, the first measure that holds a note in any part. This covers a silent first measure, a count-in and an anacrusis. The MIDI player (the tempo shown, its speed, the length of the song) and the reading mode use it. Songs imported before 1.1.0 keep their files until their MuseScore file is dropped again.
- **The tempo of the band wins.** Where a tempo is used (MIDI player, reading mode), it is `bpm` when filled, the tempo of the file otherwise.
- **A section of several instruments sounds as one** (1.2.0, issue #87, decided on 2026-12-29). The instruments of one section often play the same notes (three saxophones, two trombones), and in the MIDI player their section covered the others. The volume of each track is divided by the square root of the number of tracks of its section that the player shows for this song: 71 % each for two tracks, 58 % for three; a track alone in its section keeps 100 %. The section of a track is the one of the instrument it was attached to (entry 2); a track attached to no instrument counts alone. A muted track still counts in its section: muting one saxophone does not make the others louder. The volume of the muted tracks (0 to 30 %) applies after it. In the MIDI mode and in the reading mode when the MIDI plays. Nothing is stored and the member sets nothing. The square root is a starting value, to adjust in one place of the code after listening.
- **A tempo counts the beat of the time signature**: the quarter note in 4/4, the dotted quarter in compound time (6/8, 12/8). A member who taps the tempo in compound time taps the eighth notes, and the app shows the tempo converted (186 to the eighth is 62 to the dotted quarter).
- **Rehearsal marks and time signature come from the MuseScore file**, through what the reading mode reads of it. The reading mode offers the marks (A, B, Coda…) as starting points only when the file has some.
- **The version is typed, not deduced.** Replacing a file does not change `versionOn`: whoever manages songs says when the arrangement really changed, and what changed. Only the current version is kept: there is no history of versions.
- **The latest songs** (changed in 1.2.0, issue #92, decided on 2026-12-29). The home screen ends with two short lists. "En montage": every song in `IN_PROGRESS`, by name. "Nouveaux au répertoire": the three songs in `IN_REPERTOIRE` whose `inRepertoireOn` is the most recent, the latest first; two songs of the same day are told apart by their identifier, the highest first; a song without `inRepertoireOn` comes after the others. A list without songs is not shown, and nothing is shown when both are empty. A row opens the song. The songs created last were shown until 1.1.0 (the creation date of the technical audit trail): a song created long ago and put in the repertoire today is now one of the latest.
- **Deleting a song** is for a song created by mistake. It deletes its files, its parts and the levels members gave it. A song used by a setlist cannot be deleted (Gigs domain, `setlistSong`).
- **Deleting always asks first**, says what goes with the song and that it cannot be undone, and offers to set the status to `ABANDONED` instead.

### Setlist attributes
Taken on 2026-10-18 from the repertoire file the band kept for its setlist generator (`repertoire.yml`, issue #25), without what the band no longer wants: the songs that need two basses, the titles for the Sacem, the full title (the original title and artist already say it).

Changed on 2026-10-23 (issue #47): the categories, "can also be" and "never first" are replaced by a mood and possible positions. No song had them filled: nothing is carried over.

| Mood (`mood`) | Label (fr) | For the generator |
|---|---|---|
| `CHILL` | Chill | Drawn more often near the start of a set |
| `MEDIUM` | Normal | Drawn anywhere |
| `PARTY` | Teuf | Drawn more often near the end of a set |

| Position (`songPosition`) | Label (fr) | The places of a set it covers |
|---|---|---|
| `START` | Début | The first three songs |
| `FIRST_HALF` | 1re moitié | The first half, after the first three songs |
| `MIDDLE` | Milieu | The middle 30 % of the set |
| `SECOND_HALF` | 2e moitié | The second half, before the last three songs |
| `END` | Fin | The last three songs |

- **A song is placed only where one of its positions allows.** The first three places take only the songs that have Début, the last three only those that have Fin; in a set of five songs or fewer, a place that is among both takes either. The other places belong to their half, and to the middle when they fall in the middle 30 % of the set: a song that has one of these goes there. A place is counted at its centre: place *p* of *n* is at (*p* − ½) / *n*; the first half is below ½, the second from ½, the middle from 0.35 to 0.65.
- **At least one position.** A song without any cannot be saved. "Never first" is gone: a song without Début is never among the first three.
- **Tiring** for some sections (`songTiringSection`): the song is never placed in the second half of a set, except among the last three songs when it has Fin: Fin wins (decided on 2026-10-23). The sections say for whom, for information.
- **Tricky** for some sections (`songTrickySection`, "ça tricote"): two songs tricky for the same section never follow each other (decided on 2026-10-18; the file of the band said any two tricky songs, but a hard song for the saxophones then one for the trumpets tires nobody twice).
- **Length** (`durationSeconds`). When a MIDI file is sent, or produced from the MuseScore file, its length is proposed, repeats played, at the tempo of the band when `bpm` is filled (the length of the file times its tempo divided by `bpm`, both counted on the beat of the time signature). Never the length of the recording: it can hold applause and talk (decided on 2026-10-18). Whoever manages songs corrects it; a length typed by hand is not replaced by a file sent afterwards. Gives the length of a setlist (Gigs domain).
- **In the repertoire since** (`inRepertoireOn`). Set to the day the status first becomes `IN_REPERTOIRE`; corrected by hand, for the songs of before the app (the import kit sets the 1st of January of the year of the file). The sheet of the song shows the year. **A song is new** for 2 months after this day (decided on 2026-10-18): the generator leaves it out unless asked. It replaces the tag "nouveau" of the file of the band, which had to be removed by hand.
- **The latest songs** of the home screen are ordered by `inRepertoireOn` since 1.2.0 (rule "The latest songs").

### Notifications
Decided on 2026-10-16 (issue #23), with the settings of each member (Members domain, "Notification settings"). A notification names the song, never a member, and opens it.

| Event | Setting | To whom | Text (fr) |
|---|---|---|---|
| A song is created, whatever its status (decided with the owner) | `notifySongNew` | Every current member | "Les Krapos – Nouveau morceau", "Rasputin – Boney M." (the original artist, a required field) |
| The MuseScore file of a song is replaced by another one | `notifySongScore` | Every current member | "Les Krapos – Nouveau MuseScore", "Rasputin : la partition a changé" |
| A part is added to a song, or replaced | `notifySongPart` | The current members who play the instrument of the part, or hold it as secondary instrument (1.1.0) | "Les Krapos – Nouvelle partition pour toi", "Rasputin – Sax ténor" |

- A song becomes news once: a MuseScore file given to a song that had none, and the parts sent in the first hour after the song was created, notify nothing; "Nouveau morceau" covers the files of an import.
- The device that sent the song or the file does not receive the notification.
- **A quiet change** (1.1.0, added on 2026-11-01). The files card of the edit form ends with a switch "Ne pas prévenir la fanfare", off each time the form opens. When it is on, the MuseScore file and the parts saved with that form send no notification (`notifySongScore`, `notifySongPart`). It is meant for a correction that does not change the music (a MuseScore file saved again to fix its MIDI). A new song always notifies (`notifySongNew`): the switch is not on the creation form. Nothing is stored: the choice lives in the request, not in the song.

### Relations
- Part: a song has zero to several parts, one per instrument at most (entry 2).
- Member: a member gives a song a mastery level and an enjoyment level (entry 3).
- Setlists refer to songs (Gigs domain, `model/gigs.md`); their dictation learns phrases for a song (entry 4). Rehearsals will too (later feature, overview model).

### Access rights
| Who | View | Create | Edit | Change status | Delete |
|---|---|---|---|---|---|
| Any signed-in member | Every field and every file, whatever the status; `discordChannelId` as a link to the channel (changed in v1.7) | No | No | No | No |
| `SONG_MANAGER`, `ADMIN` | The same | Yes | Yes, files included | Yes | Yes |

### Instance settings
- The Discord server of the band (`band.discordServerId`, Band domain). Without it, `discordChannelId` cannot be typed and no link is shown. A band without Discord leaves both empty.
- The time counted between two songs of a setlist (`band.setlistGapSeconds`).

### Personal data
- None. A song holds nothing about a person of the band.

### Display
- The internal name is the name shown in every representation. The original title and the original artist appear on the sheet of the song.
- **The list of songs** shows the songs in the repertoire, in progress and temporary, by name. Two filters, "Proposés" and "Abandonnés", both off when the screen opens: each shows the songs of its status alone, and only one is on at a time, turning one on turns the other off (owner, 2026-11-02). The table of those who manage songs filters the same way.
- Missing cover art: the placeholder of `Song/Tile` (the music icon on a plain square).
- Missing tempo, version, clip, length or file: the line is not shown.
- **Discord** (issue #33, decided on 2026-10-18). A song that has a channel shows, at the end of its sheet, a card "Discussion": the messages of its channel that tag the app and the section of the member, then a button that opens the channel in Discord. The app reads the last 100 messages of the channel through the bot of the band (Band domain, "Discord") when a member opens the song, keeps those that mention both the app (the bot of the band, or the role Discord gives it) and the Discord role of the section of the member (`section.discordRoleId`), and shows all of them, the latest first (changed on 2026-10-24, issue #45: a message is meant for the app only when it tags it; there is no limit). The tag of the app is taken out of the text shown. Each message shows who wrote it (their name on Discord), the day, and the text over four lines at most. A tap on a message opens it in Discord. What Discord answers is kept 10 minutes on the server, never in the database: the messages belong to Discord. Without a bot, without a role for the section, or when nothing tags it, the card holds the button only; when Discord does not answer, the button too, with no error shown.
- **The setlist attributes** are shown on the sheet of the song, in "À propos" (changed in v1.9): the year it entered the repertoire, the length as m:ss, the mood ("Ambiance"), the positions in the order of a set ("Positions": "2e moitié, fin"), tiring and tricky with their sections, then the copyright ("Droits d'auteur") last. A line without a value is not shown.
- **A band without Discord** (`band.discordServerId` empty, issue #49, decided on 2026-10-23): the form of a song shows nothing of Discord. Its card is titled "Clip" and holds the clip only; with Discord it is "Clip et Discord". A band that does not use Discord never sees it. The sheet of a song shows no Discord card.
- **A MIDI track without any note** (an instrument kept in the MuseScore file with an empty staff) is not shown by the MIDI player nor by the Live mode (issue #35).
- **A part hidden in the MuseScore file** (the instrument unticked in MuseScore, its staff invisible) is not shown either, even when it holds notes (decided on 2026-10-18, issue #35: a hidden cornet with a few leftover chords showed as an almost empty track). The browser that reads a MuseScore file leaves it out of the MIDI file and of the MusicXML it produces. A song sent before 0.3.0 keeps its files until its MuseScore file is sent again.
- Representations in the design library (Figma, checked on 2026-10-13): `Song/Tile` (the cover, everywhere), `Song/Row` (the list; `Selected` beside the song on a desktop), `Song/Card` (the grid), `Song/Header` (Large over the cover on a phone, Compact on larger screens), `Song/Mention` (the mini-player), `Song/TableHeader` and `Song/TableRow` (the table of those who manage songs), `SongFile/Row` (a file placed by the import), `Song/PickerRow` (a song in the list that adds songs to a setlist, with its `PlayedDots` and, for a song in progress, its status: Gigs domain). Missing: none needed yet.

## 2. Part and alias (`songPart`, `instrumentAlias`)

### Definition
A part is the score of one instrument in a song, as a PDF already laid out; in the French locale a part is a "partition". An alias is a known spelling of an instrument in the names of files.

### Fields
| Field | Label (en) | Label (fr) | Required | Example | Realistic length | Rules |
|---|---|---|---|---|---|---|
| `songPart.instrumentId` | Instrument | Instrument | Yes | Sax Alto | — | One of the instruments of the band |
| `songPart.pdfPath` | Score | Partition | Yes | — | — | A PDF file. A part without its PDF does not exist |
| `instrumentAlias.alias` | Known spelling | Orthographe connue | Yes | sax mib · sxm · trombone | 2 to 25 | One or several words. Stored in lowercase, without accents. Unique across all instruments |

### Rules
- **One part per instrument and per song at most.** There is no second voice and no full score: a full score is printed from the MuseScore file. Sending a PDF for an instrument that already has one replaces it.
- **A member opens their own part first.** The part shown first is the one of the instrument of the member; every other part stays one tap away.
- **The parts of the secondary instrument are the member's own too** (1.1.0, decided on 2026-11-07). Where the app speaks of the part of the member — the part opened first, "Ma partition", "Toutes mes partitions", the own track of the MIDI player, the notification "Nouvelle partition" (`notifySongPart`) — a member who holds a secondary instrument (Members domain) has two: the part of their instrument first, the part of their secondary instrument right after, both marked as theirs. "Toutes mes partitions" takes both; `notifySongPart` reaches the members who hold the instrument of the part as instrument or as secondary instrument. The reading mode opens the part of the instrument; the part of the secondary instrument is one tap away, as any other, listed first.
- **An instrument that has a part cannot be deleted** (Members domain, entry 2). Deleting an instrument deletes its aliases.

### Reading the name of a file
The earlier app of the band read file names with rules written in its code for the instruments of one band. Here the same rules are data, so that each band has its own.

- The name of the file is cut into words: lowercase, accents removed, everything that is not a letter or a digit is a separation. `Crazy_Sax-Mib.pdf` gives `crazy`, `sax`, `mib`, `pdf`.
- **An alias matches when all its words are in the name**, in any order, as whole words: `tb` is not found in `tbut`.
- **The alias with the most words wins.** `trombone` names the Trombone Sib and `trombone ut` the Trombone Ut: `Crazy trombone ut.pdf` is the Trombone Ut. This is how a default is written: the short alias goes to the instrument meant when nothing more is said.
- **The name of an instrument is always an alias of it**, without being written in the table.
- When the winning aliases name two instruments, or when no alias matches, the import asks (entry 1, "Import"). The instrument is then chosen by hand.
- **A choice made by hand can be remembered.** Beside the instrument chosen, a box "Remember this name for next time" ("Retenir ce nom pour la prochaine fois"), off by default. Ticked, the words of the name of the file that are not words of the name of the song become an alias of the instrument, saved with the song. When these words are already an alias of another instrument, or when none is left, nothing is added and the import says so.
- A word of the name of the song can match an alias: the import shows what it understood before saving, and is corrected there.

### Reading the name of a track
The MIDI player shows one line per track of the MIDI file.

- **A track is named after its staff.** A MuseScore file gives each part two names: the one printed on the staff (`Basse`, `Souba`) and the one of the sound chosen to play it (`Euphonium`, `Sousaphone`). A MIDI file exported by MuseScore carries the second. The MIDI file the app produces carries the first: the name the arranger wrote.
- **The name of a track is read as the name of a file is**: cut into words, matched against the same aliases, the alias with the most words wins.
- **The aliases are one list.** A spelling met only in tracks (`trumpet`, `drumset`) is added to the instrument like any other.
- **A track that is recognised is shown under the name of its instrument**, with the pictogram of its section. The tracks of the instrument of the member are the ones drawn as their own.
- **A track that is not recognised is still shown and played, under the name it has in the file.** It is nobody's own track. The same when its name tells two instruments.
- **Two tracks can be the same instrument**: both are shown, in the order of the file.
- **A name alone cannot always tell.** A staff named `Tuba` is the Souba in the starting library, whoever plays it: when it is the part of the P’tite basse, the staff is renamed in MuseScore (`Basse`) and the file sent again.
- Any signed-in member may ask which instrument a name of track is: the MIDI player needs it. The answer gives the instrument, never the list of the aliases.
- Nothing is saved: the tracks are read each time the file is opened, so adding an alias is enough to recognise a track of every song.

### Managing the aliases
- The aliases are listed in the band settings, one line per instrument in the order of the band ("Orthographes connues"). Whoever manages songs adds and deletes them there; a member who manages songs without being an admin sees this one entry of the band settings.
- **An alias is cleaned before it is saved**: lowercase, accents removed, words separated by one space. An alias with no letter and no digit is refused.
- **An alias names one instrument.** One that another instrument already has is refused, and the refusal names that instrument. The name of an instrument cannot be given as an alias to another one.

### Starting aliases
The starting library of sections and instruments (Members domain, entry 2) comes with the aliases of its instruments, copied at install with the instruments that are kept. French library, from the rules of the earlier app, and the names MuseScore gives to staves in English (owner, 2026-10-13):

| Instrument | Aliases |
|---|---|
| Trompette | `trompette`, `trompettes`, `tp`, `trumpet`, `cornet` |
| Sax Alto | `sax`, `saxo`, `saxophone`; each of the three with `alto` or `mib`; `sxm` |
| Sax Ténor | `sax`, `saxo` or `saxophone`, each with `tenor` or `sib`; `sxt` |
| Sax C Melody | `sax`, `saxo` or `saxophone`, each with `ut`, `melody` or `melodie`; `sxc` |
| Trombone Sib | `trombone`, `trombone sib`, `tb` |
| Trombone Ut | `trombone ut`, `tbut` |
| P’tite basse | `basse`, `basses`, `bs`, `french horn` |
| Souba | `souba`, `soubassophone`, `sb`, `sousaphone`, `tuba` |
| Batterie | `batterie`, `drumset` |
| Percus | `percu`, `percus`, `percussion`, `percussions`, `bongo` |

### Relations
- A part belongs to one song and to one instrument.
- An instrument has zero to several aliases; an alias names one instrument.

### Access rights
| Who | View | Create | Edit | Delete |
|---|---|---|---|---|
| Any signed-in member | Every part of every song | No | No | No |
| `SONG_MANAGER`, `ADMIN` | The same, and the list of the aliases | Parts and aliases | Parts. An alias is not edited: it is deleted and added again | Parts and aliases |

### Display
- Parts are listed in the order of sections and instruments (Members domain, entry 2).
- Representations in the design library: `SongPart/Row` (the part picker: available, shown, missing) and `SongPart/Track` (one instrument in the MIDI player: own or not, muted or not).

## 3. Levels of a member on a song (`memberSong`)

### Definition
What a member says of a song: how well they play it (mastery) and how much they like playing it (enjoyment, the "kif" in the French locale). The band reads them together to see which songs should leave the repertoire. They do not serve to prepare setlists.

### Fields
| Field | Label (en) | Label (fr) | Required | Example | Realistic length | Rules |
|---|---|---|---|---|---|---|
| `masteryLevel` | Mastery | Maîtrise | No | 4 | 1 digit | A whole number from 1 to 5. Empty: not said |
| `enjoymentLevel` | Enjoyment | Kif | No | 5 | 1 digit | A whole number from 1 to 5. Empty: not said |
| `ratedOn` | Rated on | Noté le | No | 2026-03-14 | — | Never typed. Set to the day the member sets or changes a level, or confirms them ("Toujours d'accord"). Emptied with the two levels |

### Rules
- **Each member sets their own levels, and nobody else does**, an admin included.
- **A guest sets none** (1.2.0, issue #90, decided on 2026-12-29). A member whose status is `GUEST` is not asked what they think of a song: the card "Toi et ce morceau", the message of a song not rated yet and the question asked again after a year are not shown to them, and the API refuses their levels. The averages of the band are shown in that card only, so a guest does not see them (owner, 2026-12-30: the simplest); nothing hides them otherwise. The levels of a member who becomes a guest are erased, as when a member leaves; a guest who becomes `ACTIVE` or `POWER_MEMBER` starts without levels.
- **The two levels are independent**, and each can be emptied again.
- **A level is about the song as the member plays it today.** It is kept when the member changes instrument or when the arrangement changes: the member updates it.
- **The band sees averages, never a person.** For each song and each of the two levels: the average of the current members who answered, and how many answered. No screen and no answer of the API gives the level of a named member to anyone else.
- **Erased when the member leaves.** The purpose ends with the membership.
- **Not rated yet** (issue #44, decided on 2026-10-24). On the sheet of a song the member has not rated (both levels empty), a Neutral Message at the top says so and sends to the card "Toi et ce morceau", which is outlined with the accent.
- **Asked again after a year.** When `ratedOn` is more than 12 months old, the card is outlined and asks "Toujours d'accord ?"; the member changes a level, or confirms with "Toujours d'accord". Both set `ratedOn` to today. Nothing else changes: the average of the band keeps every answer.

### Access rights
| Who | View | Set |
|---|---|---|
| A current member, not a guest | Their own levels; for each song, the average and the number of answers of the band | Their own |
| `SONG_MANAGER`, `ADMIN` | The same: no role shows the level of a named member | Their own |

### Personal data
- `masteryLevel`, `enjoymentLevel`, `ratedOn`: what a member thinks of their own playing and of a song, and since when. Purpose: knowing which songs the band masters and enjoys least, to decide which ones leave the repertoire. Given by the member, optional, seen by the member only, shown to the others as an average, erased when the member leaves, never in an export, never written to a log.
- Known limit: with very few answers, an average tells a level. With one answer it is the level of whoever answered, whom nothing names.

## 4. What the dictation learned (`songSpokenName`)

### Definition
A phrase the dictation of a setlist heard for a song, besides its name, kept so that it recognises the song the next time: “seven nation armee” for Seven Nation, “the bay” for a short title it keeps mishearing. In the French locale a “façon de le dire”.

### Fields
| Field | Label (en) | Label (fr) | Required | Example | Realistic length | Rules |
|---|---|---|---|---|---|---|
| `phrase` | Way to say it | Façon de le dire | Yes | seven nation armee · the bay · dance | 2 to 60 | Cleaned before it is saved: lowercase, accents removed, letters said one by one joined into one word, words separated by one space. Unique across all songs |

### Rules
- **The dictation runs in the browser** (the speech recognition of the device). On an iPhone the sound goes to Apple, in Chrome to Google unless the device recognises it itself: the privacy notice says so. Only text reaches the app, and only the phrases it learns are kept.
- **What is offered**: the songs a setlist can hold (Gigs domain: in the repertoire, temporary or in progress). The dictation compares what it heard with their names and with their phrases. A phrase heard exactly wins at once; otherwise the closest name or phrase is added when it is clearly ahead, the member chooses when two are close (“Tu as dit « crazy » : lequel ?”), and nothing is added when nothing is close.
- **Learned from a choice, never from typing.** The phrase heard is saved for a song when the member who dictates chooses it among songs that sound alike, or replaces, right after, the song the dictation added by another one. A phrase equal to the cleaned name of the song is not saved: the name already counts.
- **One phrase names one song.** Learned again for another song, it moves to that song: the last choice wins. Added by hand while another song has it, the app asks first, then moves it.
- **20 phrases per song at most.** Learning one more drops the oldest learned.
- **Edited by hand** in the form of the song, in “Façons de le dire”: deleted one by one, added one by one, saved at once, as the known spellings. A phrase is not edited: it is deleted and added again.
- Deleting a song deletes its phrases. A change of status keeps them.

### Relations
- A song has zero to twenty phrases; a phrase names one song.

### Access rights
| Who | View | Learn (by dictating) | Add, delete by hand |
|---|---|---|---|
| Any signed-in member | No | No | No |
| `SETLIST_MANAGER` | The phrases of the songs a setlist can hold, for the dictation | Yes | No |
| `SONG_MANAGER` | Every phrase, in the form of the song | Yes, when they also manage setlists | Yes |
| `ADMIN` | Every phrase | Yes | Yes |

### Personal data
- None. A phrase is the text of a title as the dictation heard it; who said it is not kept (`updatedByMemberId` is the technical trace of every table, emptied when the member is deleted). No sound is ever sent to the app.

### Display
- The form of the song (Figma, page `Songs`, section 7): a card “Dictée” after “Le morceau”, one `ListRow` “Façons de le dire” with the phrases in its detail, comma separated, as stored; it opens a `BottomSheet` (a `Dialog` from 1024) listing them, each with the trash, and “Ajouter une façon de le dire” as the last row.
- The dictation itself: Gigs domain, the form of a setlist (Figma, page `Gigs`, section 11).

## 5. Open questions

Decided by the owner on 2026-10-23 (v1.9): a mood and possible positions replace the categories; at least one position, the three of the middle for a new song; Fin wins over tiring; Chill drawn near the start, Teuf near the end; one copyright field, shared with the Sacem credits; the form of a song shows nothing of Discord when the band has none.

Decided by the owner on 2026-10-18 (v1.7): Discord shows the messages that tag the section of the member, then the link; a song is new for 2 months; tricky for the same section; the length read from the MIDI file; a MIDI track without notes is hidden; the loop can span several rehearsal marks that follow each other.

Proposed, to settle while it is built: a MIDI file dropped with a MuseScore file is replaced by the one the MuseScore file gives ("Import"); the import could say so (issue #35).


None blocking. Validated by the owner on 2026-10-12 (v1.0).

To settle while the feature is built:

- The app does not keep the name a file had on the device, by design ("Files"). The edit screen of Figma writes "Freed_tb_v3.pdf · remplace Freed_tb.pdf": the built screen says that the new file replaces the one in place, without naming it.
- The tempo of the MuseScore file is shown by Figma on the song and under the tempo field ("124"). The MIDI player and the reading mode read it; the screen of the song and the edit form do not yet, and show the tempo only when the band has its own.
- The gauge of parts of the management table counts against every instrument of the band, those nobody plays included (confirmed on 2026-10-12).
- The sound of the MIDI player comes from recorded samples of instruments, served by the app and never fetched from another site. The set of samples and its licence are validated with the dependency; it covers the instruments of a brass band, and another instrument is played with the nearest one.
- The MIDI file is produced by a MuseScore engine of 2023 (`webmscore`): to listen to on a few real songs. A file saved by a later MuseScore may one day not open: the files exported by hand are the way out.
- The titles written in the files of the band are not reliable ("Titre"): the record of a new song is prefilled from the name of the file.

- Whether the host lets the server fetch an image from another site: to check on the OVH plan. Without it, the cover art stands in for the thumbnail.
- The `.zip` of "Download everything": its size and the time to build it on the shared hosting, checked with the real repertoire.
- Offline: not a priority (scoping document). The screens show a message when the network is missing; whether the list of the last visit stays readable depends on what the front keeps.

- The screens of the domain are drawn in Figma, page `Songs` (2026-10-12).
- The aliases of the starting library are written here; the library file of the app (`api/resources/instrumentLibrary.fr.json`) receives them with the feature. An instance installed before has none: whoever manages songs adds them.

Decided by the owner on 2026-10-12: the five statuses and the meaning of `TEMPORARY`; the recording is one of the band, optional; one PDF per instrument, no full score; levels seen as averages only, to decide which songs leave the repertoire; only the current version is kept; the Discord channel is stored and not shown before the Discord feature; a song can be deleted; the cover art is cropped to a square of 1024 pixels; the clip is played inside the app, YouTube only for now, and its thumbnail is fetched and kept by the server; every song has a MuseScore file and NoteWorthy files are not kept; the rule that reads the name of a file and the starting aliases; an instrument chosen by hand during an import adds no alias by itself (changed in v1.2: it can be remembered).

Decided by the owner on 2026-10-13 (v1.4): the dictation of setlists is built with them, and learns from the choices of whoever dictates.

Proposed with the design of the screens on 2026-10-12 (v1.1, to validate): two files for the same place, the last one wins; the files of a song are changed by dropping, never one field per part; download everything as a `.zip`; the peaks of a recording computed once; a tempo counts the beat of the time signature; rehearsal marks and time signature read from the MuseScore file; deleting asks first and offers `ABANDONED` instead.
