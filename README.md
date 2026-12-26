# Game Planner

Live at https://peasant-s-bargain.github.io/arcade/

Rank, prioritise, rate, categorise and comment on Kalle's games together.

This public repository holds only the page. The shared data (`data/planner.json`,
with ratings and comments) stays in the private repo `Peasant-s-Bargain/vp`, and
everyone saves with their own fine-grained GitHub token (resource owner
Peasant-s-Bargain, only the `vp` repository, Contents read and write), so only
people with write access to `vp` can read or change it. You can point the page at another repo/file under
"Advanced: which file to use" on the sign-in screen.

> **Do not delete, rename or move `Peasant-s-Bargain/vp`.** It is where every rating,
> ranking and comment is saved. Without it the planner can only run in read-only guest mode.

`data/seed.json` holds the public game list, used for read-only guest mode (by this
page and by the copy at kallejandersson.github.io/planner/) and as the starting list if
the data file does not exist yet. **It is generated: do not edit it here.** The "Sync
public planner" workflow in `Peasant-s-Bargain/vp` rebuilds it from `vp/data/planner.json`
(without ratings, comments and priorities) and copies the page files here after every
push to vp's main. Add games and change the app in vp only.

Every game has a `mobile` tag: `"yes"` (plays well on a phone) or `"no"`
(desktop only: a small fixed canvas on a phone, or keyboard controls). The tests
require it, so set it when adding a game by hand. In the page it shows as
📱 Mobile friendly / 🖥️ Desktop only, and the toolbar can filter on it.

Game pictures come from https://kallejandersson.github.io/planner/thumbs/, which
the thumbnail workflow in `KalleJAndersson.github.io` keeps up to date.

## Hosting

GitHub Pages serves the `main` branch root (Settings, Pages). There is no build
step: push to `main` and the page updates within a minute or two.

Tests: `node tests/store.test.js`

## Trends page (members only)

`trends.html` shows market trends (Steam and mobile, 2021–2026), player personas, which games fit which persona, and a gamification toolbox. Its content is `data/analytics.json` in the private `Peasant-s-Bargain/vp` repository, fetched with the signed-in member's token, so guests only see a sign-in prompt. Edit that file to update the page; `node tests/analytics.test.js` (in vp) checks that every game id in it exists. New games appear in the persona table automatically through their categories; add them to a persona's `picks` for a strong fit.

## Comment status

Every comment is 🟠 **not implemented** (the default for a new comment), ✅ **implemented**
or 💬 **just a note**. Anyone can change it with the coloured pill on the comment. When a
comment gets implemented, set it to ✅ and add a 💬 note comment that says what changed
(stored with `replyTo` pointing at the comment, so it shows right under it). Cards in the
overview get an orange frame and "🟠 N comments not implemented" while any are open, and the
toolbar can show only those games or sort by them. Old comments without a `status` count as
not implemented.
