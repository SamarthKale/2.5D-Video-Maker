# 02. The skills

A **skill** is a folder with a `SKILL.md` that teaches Claude Code how to do one kind of job. Claude reads the
description of every installed skill and loads the full instructions when a request matches (or when you name it:
"use master-animated-shorts to ..."). Installing is just copying the folder into `%USERPROFILE%\.claude\skills\`
([docs/01, step 5](01-INSTALL.md#5-install-the-skills)).

| Skill | Used for | Used in our projects | Source and licence |
|---|---|---|---|
| [master-animated-shorts](#master-animated-shorts) | Writing, directing and building every short | All five videos | Paid kit (`kit/master-animated-shorts.zip`), team use only |
| [real-sfx](#real-sfx) | Real sound effects placed on the frame | Night Shift 1-3 | Installed with the kit; config edited for us |
| [animation-styles](#animation-styles) | 39 other 2D styles drawn in code | Not yet | github.com/deenukhan/animation-styles, MIT |
| [hyperframes family](#hyperframes-family) | HTML-to-video: motion graphics, captions, titles | Not yet | HeyGen HyperFrames plugin; some parts need a HyperFrames account |
| frontend-design, theme-factory | Web pages and themed documents | Not for video | Anthropic, Apache 2.0 |

---

## master-animated-shorts

The core of the kit. It turns a topic or story into a finished vertical short in one **locked look**: flat-paint
characters (bean heads, noodle limbs, mitten hands) standing as lit cards inside real 3D sets, filmed by a camera that
never stops.

**What it holds** (`skills/master-animated-shorts/`):

| Part | What it is |
|---|---|
| `SKILL.md` | The method: topic check, hooks, five story types (Ridiculed Genius, Inside the System, Weird Recipe, Escalating Trickster, Build Chain), script voice, voiceover direction, the locked look, camera rules, captions, sound targets, a final checklist |
| `brand.json` | **Our identity settings**: voices (Qwen3-TTS Ryan for narration, Serena and others for dialogue), the commands that make voices, format 1080x1920 30 fps |
| `references/source/` | A complete Remotion + three.js project ("The Lighthouse in Pyjamas"). **Every project we made started as a copy of this.** |
| `references/light-kit/` | `lightkit.tsx`: `LitCard` (a character card lit by scene lights with a coloured rim) and `LightPost` (bloom + depth of field) |
| `references/acting/` | `ACTING.md`: 19 moods with exact face values, the motion rules (dead still between actions; wind-up, fast move, hold), `track_head.py` |
| `references/audit/` | The overlap audit: renders depth per character every frame and flags anything passing through anything |
| `references/nature/`, `templates/`, `camo-tree/` | Grass, sky and trees; the production brief and set templates; a second worked example (WW1 observation tree) |

![The skill's worked example](img/skill_demo_lighthouse_sheet.jpg)

**How we set it up.** On first run the skill asks for the owner's identity and stores it in `brand.json`. Ours (already
filled in the copy in `skills/`):

- Voice: Qwen3-TTS 1.7B CustomVoice, local and free. Narrator `Ryan`; dialogue voices `Aiden`, `Serena`, plus
  `Vivian`, `Uncle_Fu`, `Dylan`, `Eric`, `Ono_Anna`, `Sohee`.
- Draft voice: Kokoro `am_michael`, for timing tests only.
- No channel name, no recurring host. 1080x1920, 30 fps.

The skill was written for ElevenLabs; we replaced that with Qwen3-TTS in `brand.json` (the skill reads
`how_to_generate` and `notes` and follows them). `tts/kokoro/` keeps the older Kokoro setup.

**How to use it.** "Use master-animated-shorts to make a 60 s horror reel about ...". Claude writes the story, hooks,
script and shot list first, then copies `references/source` into a new project folder and builds it. See
[docs/03](03-HOW-A-VIDEO-IS-MADE.md) for every step.

## real-sfx

Sound design with **real recorded** sounds instead of synthesised ones. It reads the project's cue list (or finds the
moments in the picture), picks sounds from our library, puts each one on the exact frame at a sensible level, keeps the
music and voice, and returns a new MP4 plus a separate SFX `.wav`. It then scores its own mix (sync, loudness, pacing,
variety, speech clarity) and gives a "listen list" of moments a person should check by ear.

- Library: `sfx_library/` (Mixkit 20 sounds, the CC0 "Horror Hit Soundpack 1" from OpenGameArt 56 sounds, Kenney CC0
  UI sounds). Paths are set in `skills/real-sfx/config.json`; `library_index.json` is the tagged index.
- UI sounds come from the `uisfx` npm package in `vendor/` (`npm install` there).
- Typical run, from the skill folder:

```powershell
python scripts/from_cues.py <project folder> --video <render.mp4> --out work/cues.json
python scripts/mix.py work/cues.json --out result/film_sfx.mp4 --voice-safe
python scripts/critique.py result/film_sfx_resolved_cues.json result/film_sfx_sfx_track.wav
```

In practice you just ask Claude: "add real sound effects to Night Shift part 3 with real-sfx".

## animation-styles

Short silent videos in 39 styles (whiteboard, chalkboard, ukiyo-e, pixel art, stained glass, claymation, ...), all
drawn in code with Remotion. Needs `npm install` in its folder; `npm run list` prints the styles. Ask: "use
animation-styles to make a 5-second video of [idea] in ukiyo-e style". Its own guide: `skills/animation-styles/SETUP.md`.

## HyperFrames family

`hyperframes`, `hyperframes-cli`, `hyperframes-registry`, `media-use`, `reverse-any-video`, `style-sampling`: HeyGen's
HTML-to-video toolkit (about 450 ready-made blocks: titles, captions, transitions, charts). Useful for overlays, title
cards and explainers. Some features (reverse, style sampling, generated media) need a HyperFrames/HeyGen account; the
skills say so when they need it. Not used in our films so far.

## frontend-design, theme-factory

Anthropic's skills for web pages and for styling documents and slides with a theme. Not part of the video pipeline.

---

## Licences

- **master-animated-shorts** (`kit/master-animated-shorts.zip`, `skills/master-animated-shorts/LICENSE.md`): a paid,
  non-transferable licence to install and use it on computers you or your own team control, including commercial
  videos. It may **not** be resold, shared outside the team, given away or published, and that includes modified copies.
  This is why the repo is private.
- **Voices**: Qwen3-TTS weights are Apache 2.0; Kokoro is Apache 2.0. Commercial use allowed.
- **Sound effects**: Mixkit sounds under the Mixkit free licence; the OpenGameArt horror pack and Kenney packs are
  CC0 (checked on their pages when downloaded).
- **The "Aeroplane" song** (Paal Dabba, Think Indie) is a commercial track. It is not in this repo. We only use it for
  timing and previews; the posted version has no audio and the song is added from Instagram's music library.
- Every video's own `NOTES.md` in `renders/` has its honesty note: what is invented, what was not checked.
