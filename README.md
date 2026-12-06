# Space Hierarchy, Animated

An animated, narrated teaching tool for the **space hierarchy theorem** and its proof by diagonalization:

> If f(n) ≥ log n is space-constructible, then SPACE(f(n)) ⊊ SPACE(f(n) · log f(n)).

**▶ Open the tool:** https://hebadaher.github.io/space-hierarchy-animated/

It plays like a short video (about 3–4 minutes), in 13 animated scenes from zero to the full proof:

1. Which complexity classes can we prove are different?
2. What "space" means (work cells on a tape)
3. The theorem, drawn as nested classes
4. Warm-up: Cantor's diagonal trick
5. The diagonal with machines: building D's row
6. Inside D: measure, simulate, flip (interactive: choose what M does)
7. Why pad the input with zeros (interactive: change the constant c)
8. Claim 1: the b = 1 − b contradiction
9. Claim 2: D fits in f · log f space
10. Climbing the ladder: L ⊊ PSPACE
11. The hierarchy family (time, nondeterministic, gap, speedup)
12. Five traps students fall into
13. The whole proof in three moves

## How to use it

| Key | Action |
| --- | --- |
| Space | Play / pause |
| ← → | Previous / next scene |
| , . | Previous / next subtitle step |
| F | Full screen |
| N | Presenter notes |

- **Narrate** reads each subtitle aloud with your browser's voice, so it works as a self-study video.
- **Presenter notes** give short talking points per scene, mapped to a 12-minute class plan.
- Below the player: defence Q&A and the class plan.

No install needed: it is a single `index.html` file. Open it in any modern browser.

## Credits

Built for BCS 402 (Computability and Complexity), Problem 45, Lecture 16, Canadian University Dubai. Content follows the course's problem sheet: [Problem 45 · Space hierarchy via diagonalization](https://kermany.de/course/computability-and-complexity/tools/p45-hierarchy-diagonal.html).

Made by [Heba Daher](https://github.com/HebaDaher).
