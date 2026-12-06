# Warung 3AM — a point-and-click ghost story

[![Make.fun bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/ramabram46-png/warung-3am-point-click/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/ramabram46-png/warung-3am-point-click/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

You are Sari, who runs a tiny warung kopi that only opens after midnight.
One rainy night your last customer, old Pak Darno, orders "kopi pahit seperti
dulu" — and cannot remember why he came. Brew it right, and he remembers he
died here years ago; help him finish his last errand so he can leave at dawn.

A complete point-and-click game: a painted night-warung scene, three hotspots
(the stove, an old radio, a locked drawer), an NPC whose dialogue changes with
what you did, a four-stage story puzzle chain, click-to-walk, an inventory
strip, and an ending at dawn. All art is drawn in code on canvas and all
sound is synthesized with WebAudio — no external assets, no network.

## Play it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. Click the floor to
walk, click a hotspot to use it, click an inventory item to select it and then
click something to use it on. Press M to mute.

## Entry

Built for the make.fun bounty [best-point-and-click-game-20261206-2000](https://make.fun/bounty/best-point-and-click-game-20261206-2000).
`main.ts` hands the game in: it copies `game/` and `screenshots/` to
`/output` and writes `/output/dossier.json`.
