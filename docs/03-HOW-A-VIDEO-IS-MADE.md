# 03. How a video is made

Every video here was made by Claude Code following the `master-animated-shorts` skill, with a person giving the story
and reviewing. This page shows the steps, which file each step writes, and the command behind it, so you can follow
along or do a step by hand.

```mermaid
flowchart LR
  A[Story / outline] --> B[Brief: hooks, script,<br/>shot list]
  B --> C[Voice lines.json]
  C --> D[Qwen3-TTS on GPU<br/>say.py]
  D --> E[Whisper check<br/>every word]
  E --> F[assemble.py<br/>tight voice + timings]
  F --> G[src/words.json]
  G --> H[cues.ts cast.ts<br/>world.tsx]
  H --> I[Stills + contact sheet<br/>review rounds]
  I -->|fix| H
  I --> J[Overlap audit]
  J --> K[Score + voice<br/>public/mix.wav]
  K --> L[Remotion render<br/>--gl=angle]
  L --> M[real-sfx<br/>real sound effects]
  M --> N[MP4 + NOTES.md]
```

For a **music video** the voice steps are replaced by song analysis (step 3b): the song gives the timing instead of
words.

---

## 1. Story and brief

Claude writes `PRODUCTION_BRIEF.md` in the project folder before building anything: topic check, three hooks and the
pick, three titles, the script as a timed table, character cards, set sheets, the shot list (time, line, visible light,
camera start and end, faces) and an honesty note. Look at any project's brief, for example
`projects/night-shift/part-03/PRODUCTION_BRIEF.md`.

For music videos the plan is a story file instead: `projects/aeroplane/STORY_v2.md` (20 shots, each cut on a downbeat).

## 2. A new project = a copy of the source film

Each project folder is a copy of the skill's worked example (`references/source`), with the story files replaced:

| File | Holds | Changed per film? |
|---|---|---|
| `src/cues.ts` | **The contract**: timings, cuts, set coordinates, palettes per shot, every camera key | Yes |
| `src/cast.ts` | Acting: who stands where, which face and pose, when | Yes |
| `src/chars.ts` | Costumes and head shapes of the cast | Yes |
| `src/world.tsx` | The 3D set: buildings, props, lamps, sky, textures | Yes |
| `src/words.json` / `src/track.json` | Word timings (from the voice) or beat timings (from the song) | Yes |
| `src/Scene.tsx` | Light wiring: which lamps light the cards, bloom, depth of field | Sometimes |
| `src/draw.ts` | The character painter (faces, outlines, mouths, tears, sweat) | Rarely |
| `src/nskit.ts`, `seakit.ts`, `genie.ts`, ... | Costume kits plugged into the painter (`nskit.ts` = our Indian cast: kurtas, sarees, the goons) | When needed |
| `src/lightkit.tsx`, `lookmotion.ts` | Light kit and the motion filter | Never |
| `tools/` | Stills, contact sheets, audit, captions, transcription, mixing | Never |

Everything is a function of time `t`: no state between frames and no `Math.random` (we use a seeded `rnd()`), so any
frame can be rendered on its own and renders are identical every time.

## 3a. Voice (story films)

`voice/lines.json` holds each line in order with its speaker and direction:

```json
[{"speaker": "Ryan",   "instruct": "low, wry, conversational", "text": "We share one life now.", "pause": 0.12},
 {"speaker": "Serena", "instruct": "soft, teasing",            "text": "Told you I'd always save you.", "pause": 0.2}]
```

```powershell
C:\2.5D-Video-Maker\tts\qwen\venv\Scripts\python.exe C:\2.5D-Video-Maker\tts\qwen\say.py voice\lines.json voice\raw.wav
python voice\check.py          # Whisper transcribes every take and compares it with the script
C:\2.5D-Video-Maker\tts\qwen\venv\Scripts\python.exe C:\2.5D-Video-Maker\tts\qwen\say.py voice\lines.json voice\raw.wav 4 7   # re-take lines 4 and 7 only
python voice\assemble.py       # trims each take by level, joins with the directed gaps -> voice_tight.wav, lines_timed.json, word timings
```

`say.py` keeps one file per line, so re-takes are cheap. A take that misses or mangles a word is redone (Part 2's
"chai" was heard as "hi huh" and re-recorded with a comma before it).

Put emotion in `instruct` as plain English ("hushed, trembling", "the only whispered line"); never put [tags] in
`text`. Voice casting is fixed: see [docs/05](05-RULES-AND-LESSONS.md#voice-casting).

## 3b. Song analysis (music videos)

```powershell
cd C:\2.5D-Video-Maker\projects\aeroplane
..\..\tts\qwen\venv\Scripts\python -m demucs -d cuda -o src_audio\sep src_audio\reel.wav   # split vocals from music on the GPU
..\..\tts\qwen\venv\Scripts\python tools\analyse.py     # beats, 34 downbeats, sections, phrases -> analysis/song.json, overview.png
..\..\tts\qwen\venv\Scripts\python tools\singers.py     # how many singers (pitch + timbre clustering)
..\..\tts\qwen\venv\Scripts\python tools\film_track.py  # per-frame track (jaw, mouth shape, beats) -> film/src/track.json
```

![Song analysis overview](img/aeroplane_song_analysis.png)

Cuts land on downbeats, and the story's climax lands on the drop (47.3 s in "Aeroplane"). v1 used the per-frame mouth
track for lip sync; v2 drops lip sync and uses only the beats.

## 4. Set, cast and camera

Claude writes `world.tsx` (the set), `chars.ts` and `cast.ts` (who does what), and the camera keys in `cues.ts`. Rules
from the skill that matter most:

- **One visible light per shot** (a street lamp, a tube light, a window). It tints the characters and draws their rim.
- **Characters are dead still between actions.** Every action is a slow wind-up, a fast 3-7 frame move, then a hold.
  Faces change on one frame and hold. No idle wobble.
- **The camera always moves**: slow drifts, push-ins on the big moment, a hard cut on the beat, jolts on impacts.
- **Depth of field on every shot**: each camera key sets aperture `ap` and focus distance `fd`.

## 5. Stills and review rounds (the most important step)

Before any full render, render one still per shot and look at all of them together:

```powershell
node tools/stills.mjs r1 45 144 270 348 435 558 675 738   # one frame per shot -> out/stills/r1_<frame>.jpg
python tools/sheet.py r1 5                                # contact sheet, 5 per row -> out/stills/r1_sheet.jpg
```

Check every frame for: the lens inside a wall or a character, faces cut by the frame edge, the subject missing, murky
or blown-out light, the wrong character in a close-up. Fix camera keys and positions, render the next round, repeat.
Aeroplane v2 took four rounds:

| Round 2 (problems: camera inside Meera's face in shot 6, wrong subject in shot 9, a wall over shot 16) |
|:---:|
| ![review round 2](img/aeroplane_v2_review_round2.jpg) |

| Round 4 (fixed: the boss in his red shirt, goons visibly fleeing, Aarav holds the frame) |
|:---:|
| ![review round 4](img/aeroplane_v2_review_round4.jpg) |

Night Shift Part 3 review sheets:

![Night Shift 3 review](img/ns_part-03_p3a_sheet.jpg)

## 6. Checks

```powershell
node tools/audit.mjs            # every frame: is any character card buried in the set or another card? -> out/audit.jsonl
python tools/audit_overlay.py out/audit.jsonl r1 558   # draws the flags on still r1_558 (red = buried, cyan = touching)
node tools/facecheck.mjs        # faces that flash for 1 frame, mouths flapping without a sound
node tools/run-ts.mjs tools/cam_check.ts   # the camera never enters the set
```

Flags kept on purpose (a hand on a shoulder, a chain in a hand) are listed in the video's NOTES.

## 7. Music and mix

`voice/score.py` synthesises an original score (music box, drones, hums; no licence questions) timed to
`lines_timed.json` and mixes it with the voice into `public/mix.wav`, which the film plays. Music videos play the song
instead (`public/song.wav`).

## 8. Final render

```powershell
npx remotion render src/index.ts Film out/film_v1.mp4 --gl=angle --crf=17 --concurrency=4 --audio-bitrate=256k
```

A full render takes a while: run it in the background and keep working.

For a music video, also make the silent upload version (the song is added inside Instagram):

```powershell
ffmpeg -i out/film_v1.mp4 -c:v copy -an out/film_v1_upload.mp4
```

## 9. Real sound effects

Ask Claude to run **real-sfx** on the render. It reads the project's cues, places real recordings from `sfx_library/`
on the frames (impacts, whooshes, risers, horror hits), keeps the voice clear, and writes the final MP4 and an SFX-only
track. Its critique scores and listen list go into the NOTES.

## 10. Deliver

Final files go to the project's `renders/` folder with a version in the name (`Night_Shift_Part03_Ryan_v1.mp4`),
never overwriting an earlier version. Next to each video, a `_NOTES.md` with: specs and loudness (-14 LUFS, true peak
under -1 dBTP), the script as voiced, the sound list, which checks passed and which were not run, and the honesty note.
Claude cannot listen to audio, so every NOTES says what a person still has to check by ear.
