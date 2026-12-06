# Space Hierarchy, Animated

An interactive tutor for the **space hierarchy theorem** and its proof by diagonalization, written for students meeting it for the first time:

> If f(n) ≥ log n is space-constructible, then SPACE(f(n)) ⊊ SPACE(f(n) · log f(n)).

**▶ Open it:** https://hebadaher.github.io/space-hierarchy-animated/

## Three modes and exam notes

| Mode | What it is for |
| --- | --- |
| **Learn** (default) | A **proof-first** lesson: 10 scenes, 46 steps. The proof itself is the structure. Each step shows **what to write in the exam**, **what it means**, **why the step is needed**, a **visual demonstration** (animation or hands-on activity), and an optional **script to say while presenting**. A **Building Our Proof** panel collects each formal line as you go, highlights the current one, and lets you click any line to revisit it. At the end you have the complete exam-ready proof (full view, copy). |
| **Watch** | The animated, narrated autoplay version (16 scenes, about 4 minutes) for revision and class presentations, with speed control, seeking, captions, presenter notes and full screen. |
| **Practice** | 21 questions: multiple choice, true/false, numeric substitution, build-the-diagonal and proof reconstruction. Immediate feedback, retries, a first-try score and recommended scenes to review. |
| **Exam notes** | Formal statement, definitions, notation, construction of D, full and short proofs, applications (L ⊊ PSPACE, NL ⊊ PSPACE via Savitch), common mistakes, oral-defence Q&A and the 12-minute class plan. **Print / Save as PDF** is built in. |

## The proof, scene by scene (Learn mode)

1. What are we proving? (two computers, the theorem, hypotheses, the two claims)
2. Enumerate all Turing machines (encodings ⟨M⟩, the list, Cantor's diagonal)
3. Construct D on w = ⟨M⟩10^m (format check, separator, padding)
4. Allocate f(n) log f(n) simulation cells (space, constant factors, 5n vs n log₂ n)
5. Simulate M for at most 2^(f(n) log f(n)) steps (loops, configurations, the counter)
6. Flip the answer (five scenarios, the diagonal table, one disagreement)
7. Claim 1: L(D) ∉ SPACE(f(n)), by contradiction (b = 1 − b)
8. Claim 2: L(D) ∈ SPACE(f(n) log f(n)), the space sum
9. Conclusion: strict containment, your complete proof
10. Applications and revision (L ⊊ PSPACE, NL ⊊ PSPACE via Savitch, the hierarchy family, 12 true/false traps, oral-defence questions)

Progress, checks and practice scores are saved in your browser only. Use **Reset progress** to start over.

## Keyboard

| Mode | Keys |
| --- | --- |
| Learn | ← → previous/next step · R replay · P open the full proof · F full screen |
| Watch | Space play/pause · ← → scenes · , . previous/next caption · N presenter notes · F full screen |

Old links such as `#s5` still open the matching Watch scene. Direct links: `#learn-7-6` (scene 7, step 6), `#watch-9`, `#practice`, `#notes`.

## Project layout

```
index.html        page shell and exam notes
css/app.css       styles, including the print stylesheet
js/core.js        drawing helpers, math formatting, saved progress
js/scenes-a.js    animated scenes for chapters 1–6
js/scenes-b.js    animated scenes for chapters 7–13
js/chapters.js    Learn-mode proof steps: exam lines, explanations, scripts, checks
js/practice.js    Practice questions and exercises
js/app.js         modes, navigation, narration, routing
```

No build step and no external libraries (only Google Fonts). To run locally, serve the folder, for example `python3 -m http.server`, and open `http://localhost:8000`.

## Credits

Built for BCS 402 (Computability and Complexity), Problem 45, Lecture 16, Canadian University Dubai. Content follows the course's problem sheet: [Problem 45 · Space hierarchy via diagonalization](https://kermany.de/course/computability-and-complexity/tools/p45-hierarchy-diagonal.html).

Made by [Heba Daher](https://github.com/HebaDaher).
