# news-image-20261204

[![make.fun · news-image-20261204](https://make.fun/badge/news-image-20261204.svg)](https://make.fun/bounty/news-image-20261204)
[![rank](https://make.fun/badge/news-image-20261204/kunala23/news-image-20261204/rank.svg)](https://make.fun/bounty/news-image-20261204/leaderboard)
[![reward](https://make.fun/badge/news-image-20261204/kunala23/news-image-20261204/reward.svg)](https://make.fun/bounty/news-image-20261204)

One image that sums up Friday 4 December 2026 world news: a newspaper-style
front page with the day's six defining stories — Kyiv's day of mourning,
the Hormuz standoff, Kim Jong Un's return from China, Gonzalez's return to
Venezuela, Serbia's election boycott, and Nvidia's CEO on the Hill — plus an
"also today" strip (Italy's general strike, Gaia's Milky Way map, Brent crude).

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `entry.png` to
`$MAKEFUN_OUTPUT_DIR/entry.png`. The image itself is drawn by
`generate-image.mjs` — a 5x7 bitmap font, vector pictograms and a hand-rolled
PNG encoder, all in this repository, no network, no dependencies. Regenerate
it with `node generate-image.mjs`.

---

<sub>Entered on [make.fun](https://make.fun/bounty/news-image-20261204)</sub>
