# 05. House rules and lessons

Repeat these to Claude at the start of a session. They are the owner's standing instructions.

## House rules

- **Always use the GPU** for TTS, Whisper, Demucs and any ML step (`cuda`, never default to CPU).
- **Never write out song lyrics** anywhere (docs, captions, notes).
- **Music videos ship as two files**: a preview with the song baked in, and an upload version with no audio.
- **Night Shift Part 1 is final.** Do not change it.
- Every new render gets a new version number; earlier versions are never overwritten.

## Voice casting

| Character | Qwen3-TTS voice |
|---|---|
| Aarav and the narration | `Ryan` |
| Meera | `Serena` |
| Whispers / the counting voice | `Uncle_Fu` |

Part 2 v1 has Meera in Ryan's voice by mistake. Check the casting before every voice render.

## Lessons already learned

- On Windows, always render with `--gl=angle`.
- Review a still of every shot before a full render. Most problems are camera framing: the lens inside a character or
  a wall, the subject out of frame, a face cut by the edge.
- Whisper: decode the audio with ffmpeg and pass a float32 array, not a file path.
- PowerShell variable names ignore case: `$xd` and `$XD` are the same variable.
- PowerShell mangles JSON in arguments: write the JSON to a file and pass the path.
- Claude cannot hear. Every NOTES file lists what a person must check by ear.
