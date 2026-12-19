# Automata Lab

Explore formal languages and automata theory through 20 interactive simulations, 83 guided steps and 20 quick checks.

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
