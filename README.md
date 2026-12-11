# hammondslegacy
## Lincoln House walkthrough (`walkthrough.html`)

"A day in Lincoln House": nine chapters from 5:30 AM to 9:30 PM, each a time of day in one room, lit by the real sun over Wilson.

- `walk-house.js` builds the house from working drawing 421010WNT (geometry, openings, furniture, materials, exterior). Change the house here.
- `walk-day.js` is the day: the `CHAPTERS` table (all chapter wording lives there), the sun and energy estimate, the sun dial, the plan card, camera moves and Explore freely.
- `walkthrough.css` holds the styles. Hanken Grotesk is self-hosted in `assets/fonts` with its OFL licence. three.js r160 (and its post-processing passes for the soft GTAO shading) loads from `vendor/`.
- Deep links: `#plan` and `#build` open the plan, `#walk` the first room, `#kitchen` the kitchen, `#dining` the table.
- The front of the house faces north (`facing=0` in `walk-day.js`, confirmed by the owner Dec 11 2026).
- Running cost is $0: no paid services, fonts or CDNs.
