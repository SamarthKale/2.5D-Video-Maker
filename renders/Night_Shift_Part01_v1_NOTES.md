# Night Shift, Part 1 (v1)

- Video: `Night_Shift_Part01_Ryan_v1.mp4` (1080x1920, 30 fps, 58.9 s, H.264 + AAC, -14.0 LUFS, -2.1 dBTP)
- SFX layer alone: `Night_Shift_Part01_v1_sfx_track.wav`
- Project: `../part-01/` (production brief with script, hooks, titles and shot list: `../part-01/PRODUCTION_BRIEF.md`)

## Script as voiced

Narration: Qwen3-TTS "Ryan" (Aarav). Meera's two lines: Qwen3-TTS "Serena".

| Time | Line |
|---|---|
| 0.1 | My girlfriend turned into a zombie. That wasn't the worst part. |
| 4.3 | Three days ago, Meera saw them coming before I did. |
| 8.6 | She pushed me out of the crowd, and one of them caught her by the wrist. |
| 12.3 | She looked at the bite. And she laughed. |
| 15.4 | **Meera:** Told you I'd always save you. |
| 17.9 | I had one bullet, and an hour to use it. I couldn't. |
| 24.0 | So I chained her to the bathroom pipe, sat against the door, and told her about my day. All night. |
| 31.0 | Until I closed my eyes. |
| 36.0 | I woke up starving. My hands were grey. And the chain was on me. |
| 43.8 | Then the door opened, and I was standing in it. Crying. |
| 50.1 | I fell asleep next to the girl I loved. I woke up inside her. |
| 55.7 | **Meera, in his body:** Aarav? Baby... it's me. |

## Sound

- Music: original music-box and drone score, synthesised in `part-01/voice/score.py`.
- Effects: 14 placements from 10 recordings in the local Mixkit library (impacts, whooshes, one riser), mixed with the real-sfx skill. Cue sheet: `part-01/sfx/work/cues.json`.
- The library has no chain, door-creak, bite, gunmetal or zombie sounds, so those moments have no literal foley.

## Checks

- Pass: script word timing from the final audio; loudness; every effect present in the track; frames sampled across the final MP4.
- Pass with named flags: full-length overlap audit. Remaining flags are contact by design (chain on her wrist, pistol in his hand, Aarav against the door) plus a light touch on the door frame in shot 10, adjusted after the last audit and not re-audited.
- Not run: `cam_check`, `overlap_check.ts`, `facecheck`, measured light/colour targets, head-stillness tracking.
- Automatic critique of the mix: sync 10, loudness 10, hook 10; low scores on variety (19-sound library), pacing (the 23-31 s vigil is left quiet on purpose) and low end.

## Honesty note

- Entirely fictional story; sets and characters are original.
- The chawl lane and taxi were modelled after web references (Lohar Chawl and Premier Padmini photos on Wikimedia Commons). Not every prop or shot has its own logged reference, and textures are procedural, not photo plates.
- Claude cannot listen to audio. Voices and mix were checked by transcription and measurement, and need a human listen.
- Voice and Mixkit licences: check they cover your use before monetising.
