# 01. Install on a new Windows PC

Follow the steps in order. Each one ends with a **Check**: run it, and only go on when the output looks like the one
shown. Commands are PowerShell. Steps 1-4 take about 20 minutes; step 6 is mostly download time (4.6 GB).

All config files in this repo point to **`C:\2.5D-Video-Maker`**. Clone there and nothing needs editing. If you clone
somewhere else, see [Using another folder](#using-another-folder) at the end.

---

## 1. Programs

Open PowerShell and install everything with `winget`:

```powershell
winget install --id Git.Git -e
winget install --id GitHub.cli -e
winget install --id OpenJS.NodeJS.LTS -e
winget install --id Python.Python.3.13 -e
winget install --id Gyan.FFmpeg -e
```

Close PowerShell and open a new one, so the new programs are on the PATH.

**NVIDIA driver:** install the latest Game Ready or Studio driver from nvidia.com (any driver from 2025 or later works
with CUDA 12.6). You do not need to install the CUDA toolkit: PyTorch brings its own.

**Check**

```powershell
git --version; gh --version; node -v; python --version; ffmpeg -version | Select-Object -First 1; nvidia-smi --query-gpu=name,memory.total --format=csv,noheader
```

You should see versions for each, and your GPU name (we use an RTX 4060 Laptop, 8 GB). Node 22 or newer and Python
3.12 or 3.13 are fine.

## 2. Claude Code

Install the Claude desktop app from claude.ai/download (it has the **Code** tab we work in), or the terminal version:

```powershell
irm https://claude.ai/install.ps1 | iex
```

Sign in with your Claude account. **Check:** `claude --version` prints a version, or the desktop app opens a Code tab.

## 3. Get access to this repo and clone it

The repo is private. Ask Samarth to add your GitHub account as a collaborator, accept the invite (email or
github.com/notifications), then:

```powershell
gh auth login
git clone https://github.com/SamarthKale/2.5D-Video-Maker.git C:\2.5D-Video-Maker
cd C:\2.5D-Video-Maker
```

**Check:** `Get-ChildItem C:\2.5D-Video-Maker` lists `docs`, `kit`, `skills`, `projects`, `renders`, `sfx_library`,
`tts`.

## 4. Speech-to-text (Whisper) for the main Python

The project tools (`tools/transcribe.py`, `voice/check.py`) check every voice take word by word with faster-whisper,
using the normal Python:

```powershell
python -m pip install faster-whisper==1.2.1 numpy pillow soundfile
python -m pip install nvidia-cublas-cu12 nvidia-cudnn-cu12==9.*
```

The second line lets Whisper use the GPU. **Check:**

```powershell
python -c "from faster_whisper import WhisperModel; print('whisper ok')"
```

## 5. Install the skills

Claude Code loads skills from `%USERPROFILE%\.claude\skills`. Copy every folder from `skills\` there:

```powershell
New-Item -ItemType Directory -Force "$env:USERPROFILE\.claude\skills" | Out-Null
Copy-Item C:\2.5D-Video-Maker\skills\* "$env:USERPROFILE\.claude\skills\" -Recurse -Force
```

These copies are already configured for this PC layout (voices, sound library). The original zip is in `kit/`: unzip it
only if you want a clean, unconfigured copy of `master-animated-shorts` (then fill its `brand.json` again; see
[docs/02](02-SKILLS.md#master-animated-shorts)).

Two skills need their own packages:

```powershell
cd "$env:USERPROFILE\.claude\skills\real-sfx\vendor"; npm install
cd "$env:USERPROFILE\.claude\skills\animation-styles"; npm install
cd "$env:USERPROFILE\.claude\skills\real-sfx"; python scripts\setup.py check
```

Restart Claude Code. **Check:** in a new Claude Code session, type `/` and you should see `master-animated-shorts`
and `real-sfx` in the list. `setup.py check` should report ffmpeg and the two libraries (mixkit, horror) as found.

If the sound library index ever points to the wrong place (for example after moving the folder), rebuild it:

```powershell
cd "$env:USERPROFILE\.claude\skills\real-sfx"; python scripts\build_index.py
```

## 6. Voices: Qwen3-TTS and Kokoro

Voices run locally on the GPU. No ElevenLabs, no API key, no cost.

### Qwen3-TTS 1.7B (the main voice: narration and dialogue)

```powershell
cd C:\2.5D-Video-Maker\tts\qwen
python -m venv venv
.\venv\Scripts\python -m pip install --upgrade pip
.\venv\Scripts\python -m pip install torch==2.14.1 --index-url https://download.pytorch.org/whl/cu126
.\venv\Scripts\python -m pip install qwen-tts==0.1.1 soundfile accelerate demucs librosa huggingface_hub
.\venv\Scripts\hf download Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice --local-dir model
```

The download is about 4.3 GB into `tts\qwen\model` (it includes `speech_tokenizer\`). `requirements.lock.txt` holds the
exact package versions from the main PC if anything breaks: `.\venv\Scripts\python -m pip install -r requirements.lock.txt`
(install torch with the `--index-url` line first).

**Check** (makes a 3-second test line on the GPU):

```powershell
'[{"speaker":"Ryan","instruct":"warm, friendly","text":"Hello, the voice works.","pause":0.1}]' | Set-Content $env:TEMP\t.json -Encoding utf8
.\venv\Scripts\python say.py $env:TEMP\t.json $env:TEMP\t.wav
```

It prints how long the model took to load and writes `t.wav`. Play it. Compare with the samples in `tts\qwen\samples\`.

### Kokoro 82M (fast draft voice, for timing tests)

```powershell
cd C:\2.5D-Video-Maker\tts\kokoro
python -m venv venv
.\venv\Scripts\python -m pip install kokoro-onnx==0.6.1 soundfile
Invoke-WebRequest https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx -OutFile kokoro-v1.0.onnx
Invoke-WebRequest https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin -OutFile voices-v1.0.bin
```

**Check:** `.\venv\Scripts\python say.py "Testing the draft voice." $env:TEMP\k.wav am_michael 1.1`

## 7. Project packages

Each Remotion project needs `node_modules` (about 2.5 GB each, mostly the Chrome that Remotion renders with). Install
one copy, then link the other projects to it so you don't download it five times:

```powershell
cd C:\2.5D-Video-Maker\projects\night-shift\part-03; npm install
foreach ($p in 'night-shift\part-01','night-shift\part-02','aeroplane\film','aeroplane\film2') {
  cmd /c mklink /J "C:\2.5D-Video-Maker\projects\$p\node_modules" "C:\2.5D-Video-Maker\projects\night-shift\part-03\node_modules"
}
```

All five projects use the same versions (Remotion 4.0.541, three 0.180.0, React 19.1.1), so one install serves all.

The song-analysis tools in `projects\aeroplane\tools` use librosa; the Qwen venv from step 6 already has it, plus
Demucs for splitting vocals.

## 8. First test: render one still

```powershell
cd C:\2.5D-Video-Maker\projects\aeroplane\film2
node tools/stills.mjs test 1428
```

This renders frame 1428 (the climax of Aeroplane v2) to `out\stills\test_1428.jpg`. The first run takes a minute while
Remotion bundles the project.

> `film2` plays `public/song.wav`, which is not in the repo. Stills don't need it. For a full render, add the song
> first ([docs/04](04-PROJECTS.md#getting-the-song-back)) or render without audio:
> `npx remotion render src/index.ts Film out/test.mp4 --gl=angle --props='{\"noAudio\":true}'`

**Check:** open `out\stills\test_1428.jpg`. It should match this:

![frame 1428 of Aeroplane v2](img/remotion_studio_drop.jpg)

To watch the project live, start Remotion Studio and open http://localhost:3000:

```powershell
npx remotion studio src/index.ts
```

![Remotion Studio](img/remotion_studio_film2.jpg)

## 9. Work with Claude

Open Claude Code in `C:\2.5D-Video-Maker\projects` (desktop app: choose that folder; terminal: `cd` there and run
`claude`). Then just ask, for example:

- "Use master-animated-shorts to make Night Shift part 4 from `night-shift/part2_outline.txt`."
- "Add real sound effects to `renders/xyz.mp4` with real-sfx."
- "Make a still of every shot in `aeroplane/film2` and review them."

Read [docs/05-RULES-AND-LESSONS.md](05-RULES-AND-LESSONS.md) first: it has the house rules Claude was given (GPU
always, voice casting, two versions for music videos) so you can repeat them in your first message.

---

## Using another folder

If you clone somewhere other than `C:\2.5D-Video-Maker`, change these paths:

| File (after copying the skills in step 5) | What to change |
|---|---|
| `%USERPROFILE%\.claude\skills\master-animated-shorts\brand.json` | the two `how_to_generate` paths (Qwen and Kokoro) |
| `%USERPROFILE%\.claude\skills\real-sfx\config.json` | the two library `path`s, then run `python scripts\build_index.py` |
| `tts\qwen\say.py` | only the usage text at the top (the script finds its model by its own folder) |

## Troubleshooting

| Problem | Fix |
|---|---|
| `torch.cuda.is_available()` is False | Driver too old, or the CPU build of torch got installed. Re-run the torch line with `--index-url .../cu126` and `--force-reinstall` |
| Whisper: `cublas64_12.dll not found` | Run the `nvidia-cublas-cu12 nvidia-cudnn-cu12` install from step 4 |
| Whisper fails when given a file path | Known issue with the installed PyAV: our scripts decode with ffmpeg first and pass a float32 array. Do the same in new scripts |
| Remotion render is black or crashes | Always pass `--gl=angle` on Windows |
| `stills.mjs` says composition not found | Run it from the project folder (the one with `package.json`) |
| PowerShell breaks a JSON argument | Write the JSON to a file and pass the file path |
