# Fact-find quote check

A small test of one step: an AI model fills a mortgage fact-find from a meeting transcript, and plain code decides which fields may stay.

The meeting, the people and the figures are made up.

**A field stays only if**
1. the words it came from are in the transcript, in the same order (capitals and quotation marks are ignored);
2. they are in a client's turn, so a suggestion by the adviser does not count;
3. the figure itself is in those words;
4. no client corrected it: the adviser repeats the figure and the next turn starts with "sorry", "no" or "actually";
5. the client did not say "I think", "I guess", "not sure" or "I'd need to check" in that turn.

Everything else goes on the missing-information list, with the reason.

Rule 3 covers money and numbers. For dates and text the code proves the quote, not that the model read it correctly: "Third of March 1991" next to 3 May 1991 would pass. Each field therefore shows its quote, so the adviser can compare the two.

**Files:** `meeting.txt` (the transcript), `template.json` (the 20 fields), `prompt.txt` (what the models got), `answers/` (what they returned), `expected.json` (the right answers, filled in by hand), `check.mjs` (the rules).

**Run it:** `node test.mjs` and `node check.mjs answers/gemini-3.5-flash-lite-2.json` (Node 22 or newer, no packages).

**Result on 26 December 2026.** One meeting of 40 lines, 20 fields, four models, ten runs.

| Model | Runs | Wrong before the check | Wrong after the check |
|---|---|---|---|
| gemini-3.5-flash-lite | 3 | 2 | 0 |
| qwen4-35b-a3b | 3 | 0 | 0 |
| solar-mini-4-5-free | 3 | 0 | 0 |
| DeepSeek-V4.1-Flash | 1 | 0 | 0 |

DeepSeek has one run because the second hit the provider's limit.

Both mistakes were the same: the client said "There's something through work, I think" and the model filled in life cover. Rule 5 was added after seeing that, so 0 is not a promise for the next meeting. A client who doubts or corrects in other words gets past it.

**What this does not show.** It is one tidy meeting with names in front of every line. A real recording has crosstalk, missing names and numbers written as words. There is no speech-to-text in this test.

Made by Mike Dufour, https://havendigital.co.uk. MIT.
