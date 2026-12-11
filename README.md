# hammondslegacy
## Lincoln House walkthrough (`walkthrough.html`)

"A day in Lincoln House": nine chapters from 5:30 AM to 9:30 PM, each a time of day in one room, lit by the real sun over Wilson.

- `walk-house.js` builds the house from working drawing 421010WNT (geometry, openings, furniture, materials, exterior). Change the house here.
- `walk-day.js` is the day: the `CHAPTERS` table (all chapter wording lives there), the sun and energy estimate, the sun dial, the plan card, camera moves and Explore freely.
- `walkthrough.css` holds the styles. Hanken Grotesk is self-hosted in `assets/fonts` with its OFL licence. three.js r160 loads from `vendor/`.
- Deep links: `#plan` and `#build` open the plan, `#walk` the first room, `#kitchen` the kitchen, `#dining` the table.
- The front of the house is assumed to face east (`facing=90` in `walk-day.js`) until the real orientation is confirmed.
- Running cost is $0: no paid services, fonts or CDNs.
