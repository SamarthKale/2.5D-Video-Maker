# 2.5D Video Maker

Everything needed to make vertical (9:16) **2.5D animated shorts and music videos** with Claude Code: flat-painted
characters in lit 3D worlds, local voices on the GPU, real sound effects, all rendered in code.

This repo is the whole working kit as it runs on the main PC: the skills, the original skill zip, the voice scripts, the
sound library, every project we made (Night Shift parts 1-3, the "Aeroplane" music video v1 and v2), the finished
videos, and notes on how each one was built.

> **Private repo.** The `master-animated-shorts` skill is a paid product, licensed for your own team (see
> [`kit/LICENSE` notes](docs/02-SKILLS.md#licences)). Do not make this repo public or share it outside the team.

![Remotion Studio with the Aeroplane v2 project open at the climax (0:47)](docs/img/remotion_studio_drop.jpg)

---

## What we have made so far

| Night Shift, Part 1 | Night Shift, Part 2 | Night Shift, Part 3 | Aeroplane v1 (lip sync) | Aeroplane v2 "The Lane" |
|:---:|:---:|:---:|:---:|:---:|
| ![](docs/img/night-shift_part01_v1.gif) | ![](docs/img/night-shift_part02_v1.gif) | ![](docs/img/night-shift_part03_v1.gif) | ![](docs/img/aeroplane_v1_lipsync_preview.gif) | ![](docs/img/aeroplane_v2_the-lane_preview.gif) |
| 59 s horror reel | 59 s, "the rules" | 90 s, open ending | 64 s music video | 64 s music video (current) |
| [video](renders/night-shift_part01_v1.mp4) | [video](renders/night-shift_part02_v1.mp4) | [video](renders/night-shift_part03_v1.mp4) | [video](renders/aeroplane_v1_lipsync_preview.mp4) | [video](renders/aeroplane_v2_the-lane_preview.mp4) |

The videos in `renders/` are compressed copies (720x1280) so the repo stays small. Full-quality 1080x1920 files are
made by re-rendering the project (one command, see [docs/03](docs/03-HOW-A-VIDEO-IS-MADE.md#8-final-render)).

Frames from the latest film, one every 5 seconds:

![Aeroplane v2, a frame every 5 s](docs/img/aeroplane_v2_the-lane_preview_sheet.jpg)

---

## Start here (new teammate)

1. **Install the tools**: Git, Node.js, Python, FFmpeg, an NVIDIA driver, Claude Code.
   [docs/01-INSTALL.md](docs/01-INSTALL.md) has every command, in order, with checks after each step.
2. **Clone to `C:\2.5D-Video-Maker`.** All config files in this repo already point there, so nothing needs editing if
   you use that folder.
   ```powershell
   git clone https://github.com/SamarthKale/2.5D-Video-Maker.git C:\2.5D-Video-Maker
   ```
3. **Install the skills** into Claude Code (copy one folder). [docs/01, step 5](docs/01-INSTALL.md#5-install-the-skills)
4. **Download the voice models** (4.6 GB, not stored in git). [docs/01, step 6](docs/01-INSTALL.md#6-voices-qwen3-tts-and-kokoro)
5. **Open a project and render a still** to prove it works. [docs/01, step 8](docs/01-INSTALL.md#8-first-test-render-one-still)

Then read how a video is made: [docs/03-HOW-A-VIDEO-IS-MADE.md](docs/03-HOW-A-VIDEO-IS-MADE.md).

---

## What is in this repo

```
2.5D-Video-Maker/
├── README.md                  this page
├── docs/
│   ├── 01-INSTALL.md          full setup on a new Windows PC, step by step
│   ├── 02-SKILLS.md           every skill: what it does, when Claude uses it, licence
│   ├── 03-HOW-A-VIDEO-IS-MADE.md   the pipeline, from idea to MP4, with commands
│   ├── 04-PROJECTS.md         each video we made: story, how it was built, files, status
│   ├── 05-RULES-AND-LESSONS.md     house rules, voice casting, mistakes we already fixed
│   └── img/                   screenshots, GIFs, contact sheets used by these docs
├── kit/
│   └── master-animated-shorts.zip   the original skill zip, exactly as received
├── skills/                    the skills as installed and configured on the main PC
│   ├── master-animated-shorts/     the core: story method, locked look, light kit, acting, audit
│   ├── real-sfx/                   real sound effects from our library, placed on the frame
│   ├── animation-styles/           39 code-drawn animation styles (MIT)
│   ├── hyperframes*, media-use, reverse-any-video, style-sampling
│   └── frontend-design, theme-factory
├── sfx_library/               the sound effects real-sfx picks from (Mixkit, CC0 horror hits, Kenney CC0)
├── tts/
│   ├── qwen/                  Qwen3-TTS 1.7B: the main voice (say.py, locked package list, voice samples)
│   └── kokoro/                Kokoro 82M: fast draft voice (say.py, package list, samples)
├── projects/
│   ├── night-shift/part-01..03     Remotion projects for the horror series
│   └── aeroplane/
│       ├── film/              v1: lip-sync music video (terraces)
│       ├── film2/             v2: "The Lane", the current project
│       ├── tools/, analysis/  song analysis (librosa, Demucs, Whisper)
│       └── STORY_v2.md        the v2 story plan
└── renders/                   compressed finished videos + the notes written for each
```

**Not in git** (too big or not ours to share), and how to get each one back:

| Missing | Size | How to get it |
|---|---|---|
| `node_modules/` in each project | 2.4-3.1 GB each | `npm install` in the project folder ([docs/01, step 7](docs/01-INSTALL.md#7-project-packages)) |
| Voice model weights | 4.6 GB | download from Hugging Face ([docs/01, step 6](docs/01-INSTALL.md#6-voices-qwen3-tts-and-kokoro)) |
| Python virtual environments | ~5 GB | rebuilt from the `requirements.lock.txt` files |
| The "Aeroplane" song (`public/song.wav`) | 11 MB | commercial track: download the reel audio yourself ([docs/04](docs/04-PROJECTS.md#getting-the-song-back)) |
| Full-quality renders, render scratch (`out/`), real-sfx work rounds | ~1.5 GB | re-render; compressed copies are in `renders/` |

---

## The look, in one picture

Every human uses one body plan (bean head, narrow body, noodle limbs, mitten hands) and one face kit. Only costumes
change. The skill's face kit:

![Face kit from the master-animated-shorts skill](docs/img/face_kit.jpg)

Light comes from one visible source per shot. It tints the whole character and draws a coloured rim outside the
outline. Shadows are violet, never grey:

![Light kit: by time of day](docs/img/lightkit_by_time_of_day.jpg)

---

## Hardware this was built on

| | Main PC |
|---|---|
| OS | Windows 11 |
| GPU | NVIDIA GeForce RTX 4060 Laptop, 8 GB, driver 617.71 |
| Node.js | 24.21 |
| Python | 3.13.5 |
| FFmpeg | 9.0.2 (gyan.dev essentials) |
| Remotion | 4.0.541, three.js 0.180, react-three-fiber 9.3 |

An 8 GB NVIDIA card is enough for everything here. Without an NVIDIA GPU, the voices and Whisper run on the CPU, about
10 times slower.
