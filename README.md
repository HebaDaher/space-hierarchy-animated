# Space Hierarchy, Animated

An interactive tutor for the **space hierarchy theorem** and its proof by diagonalization, written for students meeting it for the first time:

> If f(n) ≥ log n is space-constructible, then SPACE(f(n)) ⊊ SPACE(f(n) · log f(n)).

**▶ Open it:** https://hebadaher.github.io/space-hierarchy-animated/

## Three modes and exam notes

| Mode | What it is for |
| --- | --- |
| **Learn** (default) | 13 chapters, 72 small steps. You move forward yourself. Each step has an animation, a short explanation, optional *Explain this simply / Why are we doing this? / Show a numerical example / Explain the symbols / Show the formal statement* reveals, hands-on activities and quick checks. |
| **Watch** | The animated, narrated autoplay version (16 scenes, about 4 minutes) for revision and class presentations, with speed control, seeking, captions, presenter notes and full screen. |
| **Practice** | 21 questions: multiple choice, true/false, numeric substitution, build-the-diagonal and proof reconstruction. Immediate feedback, retries, a first-try score and recommended chapters to review. |
| **Exam notes** | Formal statement, definitions, notation, construction of D, full and short proofs, applications (L ⊊ PSPACE, NL ⊊ PSPACE via Savitch), common mistakes, oral-defence Q&A and the 12-minute class plan. **Print / Save as PDF** is built in. |

## The learning journey

1. What is the actual problem? (two computers, n vs n² cells)
2. What does space mean? (time vs space on a tape)
3. Understanding the theorem (clickable symbols, ⊆ vs ⊊, the two claims)
4. Machines, descriptions ⟨M⟩ and languages
5. Cantor's diagonal warm-up (predict each flipped bit)
6. Diagonalization with machines (build D cell by cell)
7. How machine D works (five scenarios, including invalid input)
8. Why padding? (add zeros, see the crossing at n = 2^c)
9. Why a step counter? (configurations, binary counters)
10. Claim 1: proof by contradiction (test b = 0 and b = 1)
11. Claim 2: the space analysis
12. Applications and connections (ladder, Savitch, hierarchy family)
13. Common mistakes and revision (12 true/false items)

Progress, checks and practice scores are saved in your browser only. Use **Reset progress** to start over.

## Keyboard

| Mode | Keys |
| --- | --- |
| Learn | ← → previous/next step · R replay · F full screen |
| Watch | Space play/pause · ← → scenes · , . previous/next caption · N presenter notes · F full screen |

Old links such as `#s5` still open the matching Watch scene. Direct links: `#learn-6-2` (chapter 6, step 2), `#watch-9`, `#practice`, `#notes`.

## Project layout

```
index.html        page shell and exam notes
css/app.css       styles, including the print stylesheet
js/core.js        drawing helpers, math formatting, saved progress
js/scenes-a.js    animated scenes for chapters 1–6
js/scenes-b.js    animated scenes for chapters 7–13
js/chapters.js    Learn-mode steps, explanations and checks
js/practice.js    Practice questions and exercises
js/app.js         modes, navigation, narration, routing
```

No build step and no external libraries (only Google Fonts). To run locally, serve the folder, for example `python3 -m http.server`, and open `http://localhost:8000`.

## Credits

Built for BCS 402 (Computability and Complexity), Problem 45, Lecture 16, Canadian University Dubai. Content follows the course's problem sheet: [Problem 45 · Space hierarchy via diagonalization](https://kermany.de/course/computability-and-complexity/tools/p45-hierarchy-diagonal.html).

Made by [Heba Daher](https://github.com/HebaDaher).
