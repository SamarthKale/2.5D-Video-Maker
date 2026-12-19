# Night Shift, Part 3: Night shift (v1)

- Video: `Night_Shift_Part03_Ryan_v1.mp4` (1080x1920, 30 fps, 89.6 s, -14.0 LUFS, -2.9 dBTP)
- SFX layer: `Night_Shift_Part03_v1_sfx_track.wav`; project: `../part-03/`

## Voices (per the saved rule)
- Aarav and narration: **Ryan**. Meera: **Serena** (her voice-memo song and the cliffhanger video). Third voice for the counting: **Uncle_Fu**, flat and whispered. Part 2's swapped Meera lines are NOT fixed yet in Part 2 v1.

## Script as voiced
We were happy. Weird, broken, half-dead happy. / She cooked dinner with my hands, and burned it every single time. / She left lipstick drawings on the mirror. A heart. A crooked cat. A really bad portrait of me. / (Serena) La la la... oh no, that was terrible. Don't laugh. Goodnight, Aarav. / I grew marigolds on the balcony and left them where she'd find them. She left me letters, in my own handwriting. / At night, in her body, the hunger tried to eat me from the inside. So I recited her voice memos. Over and over, until it passed. / But the hum was getting clearer. And under it, one voice, counting. / (Uncle_Fu, whisper) Forty-one. Forty-two. / Then one morning, I woke up with mud on my shoes, and scratches on my arms. And I never left the flat. / The mud led out the door. So I followed it. Down the stairs, through the lane, past the shuttered shops. / Until my phone buzzed. A new video. / (Serena) Aarav, I'm sorry I went out. But listen. There are others like us. / So tell me. Option one: I go and find them. Option two: I lock the door and pretend I never saw this. Which one would you choose?

## What is new
- Five sets (flat bathroom, kitchen, balcony garden, stairwell, lane) and a mud-print trail that runs bathroom, hallway, stairs, lane, ending at a manhole. 31 shots over 89.6 s. Phone-video look for Meera's message.
- Open ending: on-screen "1 GO FIND THEM / 2 LOCK THE DOOR / WHICH ONE WOULD YOU CHOOSE?"; Part 4 follows option 1 per the outline.

## Sound (sparse, as asked)
- Only whispered voice: the counting. Heavy hits: three (counting, a swell under "others like us", the last line), plus a night-swap whoosh, a swipe, a stair whoosh, three phone-buzz clicks. All real sounds from the CC0 horror pack and Mixkit library. Original synthesised score (music box, drone, radio hum, accelerating chase pulse, held chord).

## Checks and honesty
- Pass: every script word found in the final audio (medium.en); -14.0 LUFS; per-shot stills reviewed; full 2687-frame overlap audit: remaining flags are the chain in her hand (by design), the watering can and counter touching (0 buried); a stair-height bug was found and fixed.
- Critique: sync 8.0, speech 8.5, low-end 5.5 (three heavy hits over the drone, by design).
- Not run: cam_check, overlap_check, facecheck. Claude cannot listen: please check the whisper counting, the "Arav" name in Serena's last line (the transcriber heard "Arav"), the phone-buzz (made of clicks, not a real buzz), and the hits at 51 s and 86 s.
- Invented detail: "41/42" counting, the REC timestamp, the letter text. Mirror drawings appear on their words, so the first mirror shot starts nearly empty.
