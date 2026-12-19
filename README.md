# Automata Lab

Explore formal languages and automata theory through 20 interactive simulations, 81 guided steps and 20 quick checks.

Start with Set 4 for the shortest examples. Each set includes one exercise per unit.

| Set | Unit 1 | Unit 2 | Unit 3 | Unit 4 | Unit 5 |
| --- | --- | --- | --- | --- | --- |
| 1 | Binary divisibility | Union | Derivation | Equal blocks | GNF rules |
| 2 | NFA to DFA | Decision properties | Ambiguity | Turing machine | GNF to PDA |
| 3 | Pattern matching | Concatenation | Parse trees | Mirror words | PCP sequences |
| 4 | Last symbol | Kleene star | Grammar choices | Balanced brackets | CNF rules |

## Run offline

Download [FLAT_Simulation_Lab.html](./FLAT_Simulation_Lab.html) using the **Download raw file** button on GitHub. Open the downloaded file in a browser. No installation or server is needed.

Start with **Learn** for an animated walkthrough, or open **Simulation** to edit inputs, pause playback and inspect individual steps. Press **/** on the homepage to search.

## Try a grammar

In Set 2, open the ambiguity lesson and enter this grammar.

```
S -> A | B
A -> x
B -> x
```

Test the word `x` to see two parse trees. The search is bounded. Finding two trees proves ambiguity, while finding none leaves the general question open.

## Build

Edit the files in `src/`, then run `node build.cjs` from the repository root to regenerate the standalone HTML. No npm dependencies are required.
