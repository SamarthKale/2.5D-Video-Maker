# Night Shift, Part 2: The rules (v1)

- Video: `Night_Shift_Part02_Ryan_v1.mp4` (1080x1920, 30 fps, 59.2 s, H.264 + AAC, -14.1 LUFS, -2.1 dBTP)
- SFX layer alone: `Night_Shift_Part02_v1_sfx_track.wav`
- Project: `../part-02/`

## Script as voiced (all Ryan = Aarav's voice; Meera's words are spoken through it, as in the story)

| Line | Direction |
|---|---|
| We share one life now. She gets the nights. I get the days. | low, wry |
| Sunrise. I woke up on the bathroom floor, in my own body. And my girlfriend snarled at me from the end of a chain. | urgent |
| The mirror was covered in sticky notes. My handwriting. Her words. | puzzled |
| Don't panic. I made chai. You snore, even when I'm the one sleeping. | reading the notes, teasing |
| Aarav, it's me. The swap only happens when you dream. And it ends at sunrise. | the voice memo (on-screen memo card) |
| So we tested it. I napped all afternoon. No dream, no swap. And she tested how long she could stay. | brisk |
| But that night, inside her, I heard something new. A low hum. Like a thousand radios. | hushed |
| Inside my body, I'm rotting. Inside yours, I'm alive. | tender |
| So please... keep dreaming. | **the only whispered line** |
| The last note on the mirror was underlined three times. | ominous |
| Never take sleeping pills. No dreams, and I'm stuck in there forever. | cold, slow |

## Horror sound design (new this episode, used sparingly on purpose)

- Real sounds from the CC0 "Horror Hit Soundpack 1" (OpenGameArt, 25 MB, licence verified as CC0 on the page), added to the library index. Five placements only: he wakes (soft), her snarl, the night/hive onset, a slow swell under the last note, and one layered big hit on "forever".
- Original synthesised score: music box by day, and a "thousand radios" hum bed (detuned carriers + static) under the hive line.
- One whisper (line 9), everything else normal voice.
- The 53-sound itch.io pack could not be downloaded by script (browser click needed), and the third pack (86 MB) was not downloaded. No chain, creak or snarl foley yet.

## Checks

- Pass: every script word found in the final audio, line by line; -14.1 LUFS; frames across the final MP4; full-length overlap audit (flags are only the chain in her hand, by design, and a zero-depth door-edge touch).
- Fixed: the first take mispronounced "chai" (heard as "hi huh"); re-recorded with a comma pause and re-verified.
- Automatic critique: loudness, speech clarity, low end, mono, headroom all 10. Pacing scores low by design (5 sounds in a minute). Sync reads 4/7 because slow-building swells have no sharp attack for the checker to find; their start or peak is placed by frame.
- Not run: `cam_check`, `overlap_check.ts`, `facecheck`, measured light/colour targets.

## Honesty note

- Fictional; original characters and sets. The stopwatch (up to 2:14) and "Sunrise is 6:14" note are invented detail.
- Claude cannot listen: the whisper, the hum and the horror hits are untested by ear. Please listen, especially at 0:49 (whisper) and 0:58 (final hit).
- Textures are procedural, not photo plates. Sticky-note handwriting uses a system font.
