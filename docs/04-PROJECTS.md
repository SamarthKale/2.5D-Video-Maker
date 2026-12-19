# 04. The projects

Two series so far, both starring the same two characters:

- **Aarav**: messy dark hair, mustard hoodie. Voice: Qwen3-TTS `Ryan`.
- **Meera**: long hair, bindi, nose ring, teal kurta with a sash. Voice: Qwen3-TTS `Serena`.

All are 1080x1920 at 30 fps. The compressed copies are in `renders/`; each film's full notes are next to it.

| Project | Folder | Length | Status |
|---|---|---|---|
| Night Shift, Part 1 | `projects/night-shift/part-01` | 58.9 s | Done. **Do not change** (owner's rule) |
| Night Shift, Part 2 "The rules" | `projects/night-shift/part-02` | 59.2 s | Done as v1. Meera's lines are in Ryan's voice; a v2 with Serena was offered but not approved yet |
| Night Shift, Part 3 "Night shift" | `projects/night-shift/part-03` | 89.6 s | Done. Ends on an open choice; Part 4 follows option 1 |
| Aeroplane v1 (lip sync) | `projects/aeroplane/film` | 64.4 s | Done, kept as is |
| Aeroplane v2 "The Lane" | `projects/aeroplane/film2` | 64.4 s | **Current.** Done, waiting for the owner's watch with sound |

---

## Night Shift (horror series)

A 10-part zombie love story in Mumbai. The full outline is in `projects/night-shift/part2_outline.txt`. Logline: every
night, his zombie girlfriend borrows his body, and he wakes up inside her corpse. One reel per part, about 60-90 s.

### Part 1

![Night Shift 1, a frame every 5 s](img/night-shift_part01_v1_sheet.jpg)

- Meera is bitten saving Aarav; he chains her in the bathroom, falls asleep against the door, and wakes up in her body.
- Sets: a Mumbai chawl lane with a kaali-peeli taxi (modelled from Lohar Chawl and Premier Padmini photos), the flat's
  bathroom.
- Sound: an original synthesised music-box and drone score (`voice/score.py`), plus 14 real effects from Mixkit placed
  by real-sfx.
- Video: [renders/night-shift_part01_v1.mp4](../renders/night-shift_part01_v1.mp4). Notes:
  [Night_Shift_Part01_v1_NOTES.md](../renders/Night_Shift_Part01_v1_NOTES.md)

### Part 2: The rules

![Night Shift 2, a frame every 5 s](img/night-shift_part02_v1_sheet.jpg)

- The swap rules: she gets the nights, he gets the days. Sticky notes on the mirror, a voice memo, the "thousand
  radios" hum.
- First use of the CC0 horror hit pack (5 placements only) and one whispered line ("So please... keep dreaming").
- Known issue: Meera's lines are spoken in Ryan's voice. A v2 with Serena has been offered, not approved.
- Video: [renders/night-shift_part02_v1.mp4](../renders/night-shift_part02_v1.mp4). Notes:
  [Night_Shift_Part02_v1_NOTES.md](../renders/Night_Shift_Part02_v1_NOTES.md)

### Part 3: Night shift

![Night Shift 3, a frame every 5 s](img/night-shift_part03_v1_sheet.jpg)

- 31 shots across five sets (bathroom, kitchen, balcony garden, stairwell, lane) and a mud-print trail to a manhole.
- Three voices: Ryan (Aarav), Serena (Meera's song and the final video message), Uncle_Fu (the whispered counting).
- Ends with an on-screen choice: "1 GO FIND THEM / 2 LOCK THE DOOR / WHICH ONE WOULD YOU CHOOSE?"
- Video: [renders/night-shift_part03_v1.mp4](../renders/night-shift_part03_v1.mp4). Notes:
  [Night_Shift_Part03_v1_NOTES.md](../renders/Night_Shift_Part03_v1_NOTES.md)

The SFX-only track of each part is in `renders/night-shift_part0N_sfx_track.m4a`.

---

## Aeroplane (music video for an Instagram reel)

Made to the song **"Aeroplane" by Paal Dabba** (Think Indie) from an Instagram reel. The song is never redistributed: we
use it only for timing and a preview. Each version is delivered twice:

- `*_preview.mp4`: the song baked in, to check the sync.
- `*_upload_noaudio.mp4`: no audio. This is the one to post; add the song in Instagram's music picker at **0:00**.

### v1: lip sync (`projects/aeroplane/film`)

![Aeroplane v1, a frame every 5 s](img/aeroplane_v1_lipsync_preview_sheet.jpg)

- A standalone romance on two Mumbai terraces under the flight path; Aarav sings, Meera reacts; paper aeroplanes go
  across the gap.
- Demucs split the vocals on the GPU; librosa made a per-frame mouth track (jaw, vowel shape, held notes), so the
  singing mouth (`mouth: 'sing'` in `draw.ts`) follows the real vocal.
- Notes: [Aeroplane_MeeraAarav_v1_NOTES.md](../renders/Aeroplane_MeeraAarav_v1_NOTES.md)

### v2: "The Lane" (`projects/aeroplane/film2`, current)

![Aeroplane v2, a frame every 5 s](img/aeroplane_v2_the-lane_preview_sheet.jpg)

The owner's brief: no lip sync; emotions instead. Meera is angry with Aarav, pushes him away and walks off, runs into
four goons, and Aarav steps in front of them and scares them away right on the song's climax.

- **Story**: 20 shots, every cut on a downbeat. Plan in `projects/aeroplane/STORY_v2.md`; the shot table is in
  [Aeroplane_TheLane_v2_NOTES.md](../renders/Aeroplane_TheLane_v2_NOTES.md).
- **The drop (47.3 s)**: Aarav roars, the street lamp flares, the camera jolts, the goons flinch and run; one trips.
- **No lip sync**: 27 held expressions that change on a beat (fury, shouting with steam, a single tear that stays until
  the hug, gritted teeth, the roar, the goons' smug leer and terror).
- **New set**: a narrow Mumbai lane at night, built in `world.tsx`: shutters with painted signboards (Sai Vada Pav,
  Medical, Hardware), chawl balconies with washing, a yellow-and-black curb, puddles, a chai stall under a tube light,
  a taxi, scooters, bunting, sodium lamps, alley mouths where the goons wait.
- **New cast**: four goons in `chars.ts` + `nskit.ts` (the boss: red shirt, gold chain, mustache, scar; check shirt;
  bald in a vest; cap and stripes).
- **No weapons, no hitting**: Aarav wins by presence alone.
- Key timings are in `src/cues.ts`, object `T` (push, goons, skid, step, drop, flee, hug) and the `CUTS` list.
- `world_v1_terraces.tsx.bak` is the v1 set kept for reference.

### Getting the song back

`public/song.wav` is not in git. To render the preview with sound, get the reel's audio and put it in both films:

```powershell
cd C:\2.5D-Video-Maker\projects\aeroplane
python -m pip install yt-dlp
New-Item -ItemType Directory -Force src_audio | Out-Null
yt-dlp -x --audio-format m4a -o "src_audio/reel.%(ext)s" "https://www.instagram.com/reel/DhBoSn2xJ73/"
ffmpeg -i src_audio\reel.m4a -ar 44100 -ac 2 src_audio\reel.wav
Copy-Item src_audio\reel.wav film\public\song.wav; Copy-Item src_audio\reel.wav film2\public\song.wav
```

The file should be 64.39 s, 44.1 kHz stereo. If Instagram asks for a login, add `--cookies-from-browser chrome`, or
download the reel audio any other way you're allowed to. Without the song, render with
`--props='{\"noAudio\":true}'`.

---

## Re-rendering any project at full quality

```powershell
cd C:\2.5D-Video-Maker\projects\<series>\<project>
npx remotion render src/index.ts Film out/full.mp4 --gl=angle --crf=17 --concurrency=4 --audio-bitrate=256k
```

Night Shift parts play `public/mix.wav` (voice + score, included in the repo). That render has no sound effects: the
delivered versions had real-sfx applied afterwards (see [docs/03, step 9](03-HOW-A-VIDEO-IS-MADE.md#9-real-sound-effects)).
