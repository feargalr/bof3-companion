# Breath of Fire III Companion

A fan-made web guide to Breath of Fire III: dragon genes, masters, treasure, and what to get before you move on. It runs in the browser, works offline once loaded, and keeps progress on your own device.

**Live site:** https://feargalryan.com/bof3-companion/

**Covered so far:** the opening through to the roof of McNeil Manor.

## Run it

```bash
npm install
npm run dev
```

`npm run check` validates the game data, lints, tests and builds. Every push to `main` runs the same checks and updates the live site.

## Where things are

| Path | What it holds |
|---|---|
| `src/data/childhood.ts`, `src/data/wyndia.ts` | Area pages: routes, checklists, bosses |
| `src/data/genes.ts` | Dragon genes and forms |
| `src/data/party.ts` | Characters, builds and masters |
| `src/data/images.ts` | Every picture shown. Only confirmed art goes here |
| `src/data/sources.ts` | The guides each fact was checked against |
| `src/lib/splice.ts`, `src/lib/training.ts` | Rules for gene mixes and master training |

Entry, gene, master and skill IDs are saved in players' browsers, so never change one after release.

## Rights

An unofficial, non-commercial fan project, not made, endorsed or supported by Capcom. Breath of Fire, its characters and story, and the official artwork and screenshots shown belong to Capcom, and no ownership of them is claimed. Rights holders can open an issue to have anything changed or removed.

The code and original writing are under the [PolyForm Noncommercial License 1.0.0](LICENSE). That licence does not cover Capcom's material.
