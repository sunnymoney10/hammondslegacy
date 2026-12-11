#!/usr/bin/env python3
"""Builds the site's static pages from one shared header, footer and page bodies.
Run from the repo root: python3 tools/build-pages.py   (writes the .html files in place)"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NAV = [("lincoln-house.html", "Homes"), ("explore.html", "Explore Wilson"), ("attain.html", "Attain"),
       ("journal.html", "Journal"), ("legacy.html", "Our Legacy"), ("passport.html", "My Home")]
MARK = '<svg viewBox="0 0 64 64" aria-hidden="true"><path class="mark-house" d="M8 8h48v30H40v18H8z"/><rect class="mark-light" x="44" y="42" width="8" height="8"/></svg>'
ARROW = '<span class="arrow" aria-hidden="true">→</span>'


def bar(current):
    links = "".join(f'<a href="{h}"{" aria-current=\"page\"" if h == current else ""}>{t}</a>' for h, t in NAV)
    return f'''<a class="skip" href="#content">Skip to content</a>
<header class="bar"><div class="bar-in glass">
 <a class="brand" href="index.html" aria-label="Hammonds Legacy Homes, home">{MARK}<span class="wm"><b>Hammonds</b><span>Legacy Homes</span></span></a>
 <nav class="nav" aria-label="Main">{links}</nav>
 <a class="btn btn-main" href="walkthrough.html">Spend a day inside</a>
 <details class="menu"><summary>Menu</summary><nav class="sheet glass" aria-label="Main">{links}<a href="walkthrough.html">Spend a day inside Lincoln House</a></nav></details>
</div></header>'''


FOOT = f'''<footer class="foot">
 <div class="wrap">
  <div class="foot-top">
   <div>
    <a class="brand" href="index.html" aria-label="Hammonds Legacy Homes, home">{MARK}<span class="wm"><b>Hammonds</b><span>Legacy Homes</span></span></a>
    <h2 style="margin-top:36px">Life, designed.<br><span>Where home reflects life.</span></h2>
   </div>
   <div><p class="label">Homes</p><ul><li><a href="lincoln-house.html">Lincoln House</a></li><li><a href="walkthrough.html">A day inside</a></li><li><a href="walkthrough.html#plan">Floor plan</a></li><li><a href="materials.html">Interior finishes</a></li></ul></div>
   <div><p class="label">Living here</p><ul><li><a href="explore.html">Explore Wilson</a></li><li><a href="explore.html#library">Planning library</a></li><li><a href="attain.html">Attain: a home budget</a></li></ul></div>
   <div><p class="label">Hammonds</p><ul><li><a href="legacy.html">Our Legacy</a></li><li><a href="journal.html">Journal</a></li><li><a href="passport.html">Home Passport</a></li></ul></div>
  </div>
  <div class="foot-bottom"><span>Wilson, North Carolina</span><span>Now in Wilson: <span data-sun="time"></span>. <span data-sun="line"></span></span></div>
 </div>
</footer>'''


def page(file, title, desc, body, current=None, scripts=""):
    html = f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title}</title><meta name="description" content="{desc}">
<link rel="icon" href="hl-mark.svg" type="image/svg+xml"><link rel="stylesheet" href="site.css"></head>
<body>
{bar(current)}
<main id="content">
{body}
</main>
{FOOT}
<script src="site.js"></script>{scripts}
</body></html>
'''
    (ROOT / file).write_text(html)


def sun_card(extra=""):
    return f'''<article class="glass card">
 <div class="k"><span data-sun="k">Daylight on the roof</span><span data-sun="range"></span></div>
 <div class="big"><strong data-sun="big">0.0</strong><em data-sun="unit">kW</em></div>
 <p class="note" data-sun="note"></p>
 <div class="hours" data-sun="hours" aria-hidden="true"></div>
 <div class="hlab"><span>Midnight</span><span>Noon</span><span>Midnight</span></div>{extra}
</article>'''


# ---------------- Home ----------------
PAIRS = [("5:30 AM", "Floor plans", "the rhythms of everyday life", "walkthrough.html#plan"),
         ("9:00 AM", "Bedrooms", "rest and recovery", "walkthrough.html#walk"),
         ("9:25 AM", "Kitchens", "connection and gathering", "walkthrough.html#kitchen"),
         ("10:30 AM", "Walls", "privacy and peace", "walkthrough.html#walk"),
         ("12:30 PM", "Energy systems", "independence and affordability", "walkthrough.html"),
         ("3:00 PM", "Windows", "our relationship with daylight", "walkthrough.html"),
         ("5:30 PM", "Porches", "community and belonging", "walkthrough.html"),
         ("9:30 PM", "Neighborhoods", "the conditions in which communities thrive", "walkthrough.html")]
dayline = "".join(
    f'<a class="glass{" late" if i >= 6 else ""}" href="{h}"><span class="t">{t}</span><span class="pair"><span>{a}</span>{b}</span></a>'
    for i, (t, a, b, h) in enumerate(PAIRS))

home = f'''<section class="hero" aria-labelledby="home-title">
 <div class="hero-img" aria-hidden="true"><img class="day" src="assets/lincoln-house-exterior.webp" alt="" fetchpriority="high"><img class="dusk" src="assets/730-exterior-concept.jpg" alt=""></div>
 <div class="hero-in">
  <div class="hero-copy">
   <div><p class="label"><span data-sun="time"></span> in Wilson, North Carolina</p>
   <h1 id="home-title" class="display" style="margin-top:10px">Life, designed.</h1></div>
   <div><p class="promise">Where home reflects life.</p>
   <div class="actions"><a class="btn btn-main" href="walkthrough.html">Spend a day in Lincoln House {ARROW}</a><a class="btn btn-ghost" href="lincoln-house.html">See the home</a></div></div>
  </div>
  <div class="hero-cards">
   <article class="glass card"><div class="res"><div>
    <div class="k"><b>Lincoln House</b></div>
    <div class="pair"><span>Residence No. 01</span>730 Lincoln Street South</div>
    <div class="tags" style="margin-top:12px"><span class="tag hi">In predevelopment</span><span class="tag">1,200 sq ft</span></div>
   </div><svg class="plan plan-mini" data-plan="mini" data-lit="all" aria-hidden="true"></svg></div>
   <a class="more" href="lincoln-house.html">See the home {ARROW}</a></article>
   {sun_card()}
  </div>
 </div>
 <p class="sr-only" style="position:absolute;left:-9999px">Photo: the proposed Lincoln House from Lincoln Street, by day and at dusk.</p>
</section>

<section class="sec"><div class="wrap">
 <p class="label rv">Our philosophy</p>
 <div class="creed rv" style="margin-top:20px">
  <p><b>Life</b> is the subject.</p><p><b>Design</b> is the discipline.</p><p><b>Technology</b> is the enabler.</p><p><b>The home</b> is the medium.</p>
 </div>
 <div class="split" style="margin-top:clamp(40px,6vw,72px)">
  <p class="lede rv">The last era designed houses around the market. We design them around the people who live in them. We're not prescribing how anyone should live, only making room for it.</p>
  <p class="body rv">Every part of a house shapes a part of a day. So each one starts with a question about life, not square footage.</p>
 </div>
</div></section>

<section class="sec-tight" aria-labelledby="day-title"><div class="wrap">
 <div class="head-row"><div><p class="label">One day, eight decisions</p><h2 id="day-title" class="h2">What each part of a home is really for.</h2></div><a class="btn btn-ink" href="walkthrough.html">Walk through the day {ARROW}</a></div>
 <div class="dayline rv">{dayline}</div>
</div></section>

<section class="sec" aria-labelledby="lh-title"><div class="wrap">
 <div class="split rev">
  <figure class="photo rv" style="aspect-ratio:4/3;margin:0"><img src="assets/dining.jpg" loading="lazy" alt="Proposed dining room: a round wood table in the front window, the kitchen island beyond"><figcaption class="glass">Dining room, 11′ tray ceiling</figcaption></figure>
  <div class="rv">
   <p class="label">Residence No. 01</p>
   <h2 id="lh-title" class="h1" style="margin-top:12px">Lincoln House</h2>
   <p class="lede" style="margin-top:18px">A covered porch opens into the living room. The table sits in the front window. Two bedrooms and a flex room sit at the quiet back of the house.</p>
   <div class="actions"><a class="btn btn-main" href="walkthrough.html">Spend a day inside {ARROW}</a><a class="btn btn-ghost" href="lincoln-house.html">Plans and details</a></div>
  </div>
 </div>
 <div class="facts rv" style="margin-top:clamp(28px,4vw,48px)">
  <div><span>Conditioned area</span><strong>1,200</strong><span>square feet</span></div>
  <div><span>Bedrooms</span><strong>2–3</strong><span>with the flex room</span></div>
  <div><span>Baths</span><strong>2</strong><span>shower and tub</span></div>
  <div><span>Footprint</span><strong>25′ × 50′6″</strong><span>plus a 63 sq ft porch</span></div>
 </div>
</div></section>

<section class="sec alt" aria-labelledby="sun-title"><div class="wrap">
 <div class="split">
  <div class="rv">
   <p class="label">Designed with the sun</p>
   <h2 id="sun-title" class="h2" style="margin-top:12px">The front faces north. The bedrooms face the sun.</h2>
   <div class="body" style="margin-top:20px"><p>Lincoln House turns its quiet rooms to the south, so winter sun reaches the bedrooms. Morning light comes into the kitchen and dining room from the east. The living room takes the afternoon sun from the west.</p><p>The roof slopes east and west. The number here is a clear-sky estimate for 6 kW of panels split across both slopes, worked out live for Wilson today.</p></div>
  </div>
  <div class="grid g2 rv" style="align-items:start">
   <article class="glass card" style="display:flex;gap:16px;align-items:center"><svg class="plan" data-plan="mini" data-lit="all" style="width:96px;height:196px;flex:none" aria-hidden="true"></svg><div><div class="k"><b>Right now</b></div><p class="note" style="margin-top:8px"><span data-sun="time"></span> in Wilson. <span data-sun="line"></span></p><p class="note" style="margin-top:8px">The lines show where the light is coming from.</p></div></article>
   <article class="glass card"><div class="k"><span>Today on both slopes</span></div><div class="big"><strong data-sun="kwh">0</strong><em>kWh</em></div><p class="note" data-sun="share"></p><p class="note" style="margin-top:8px">Clear-sky estimate. Weather, shading and the final roof design will change it.</p></article>
  </div>
 </div>
</div></section>

<section class="sec" aria-labelledby="paths-title"><div class="wrap">
 <div class="head-row"><div><p class="label">Before you call it home</p><h2 id="paths-title" class="h2">The place, the cost, the care.</h2></div></div>
 <div class="grid g4">
  <a class="path rv" href="explore.html"><img src="assets/lincoln-house-exterior.webp" loading="lazy" alt=""><div class="glass"><p class="label">Explore Wilson</p><p class="h3" style="margin-top:6px">Get to know the place.</p><p class="note" style="margin-top:8px">Fiber, utilities, travel and the city's plans.</p></div></a>
  <a class="path rv" href="attain.html"><img src="assets/materials/natural-plank.webp" loading="lazy" alt=""><div class="glass"><p class="label">Attain</p><div class="big"><strong>$1,559</strong><em>a month</em></div><p class="note">A sample budget. Use your own numbers.</p></div></a>
  <a class="path rv" href="journal.html"><img src="assets/kitchen.jpg" loading="lazy" alt=""><div class="glass"><p class="label">Journal</p><p class="h3" style="margin-top:6px">Where the kitchen earns its keep.</p><p class="note" style="margin-top:8px">Design notes from Lincoln House.</p></div></a>
  <a class="path rv" href="passport.html"><img src="assets/materials/oak-detail.webp" loading="lazy" alt=""><div class="glass"><p class="label">Home Passport</p><p class="h3" style="margin-top:6px">A record that stays with the house.</p><p class="note" style="margin-top:8px">Finishes, care and documents.</p></div></a>
 </div>
</div></section>

<section class="sec-tight" style="padding-top:0"><div class="wrap">
 <div class="band rv">{MARK}<div><p class="label">Our Legacy</p><h2 class="h2" style="margin-top:10px">Rooted in Wilson.</h2><p class="body" style="margin-top:14px">Gloria is the family inspiration behind Hammonds Legacy Homes. Her red is the one strong color on this site.</p><div class="actions" style="margin-top:20px"><a class="btn" href="legacy.html">Read our story {ARROW}</a></div></div></div>
</div></section>'''
page("index.html", "Hammonds Legacy Homes | Life, designed.", "Homes in Wilson, North Carolina, designed around how people live. Spend a day inside Lincoln House, Residence No. 01.", home, "index.html")

# ---------------- Lincoln House ----------------
faq = [("Is it available to buy?", "Lincoln House is in predevelopment. A sale price and release date have yet to be announced. The day-long walkthrough is available now.", ("walkthrough.html", "Spend a day inside")),
       ("How much space is there?", "The working drawings show 1,200 conditioned square feet and a 63 sq ft covered porch, 1,263 sq ft in all. There are two bedrooms, a flex room that can be a third bedroom, and two baths. Final dimensions depend on approvals.", ("#plan", "See the plan")),
       ("How can I estimate ownership costs?", "Enter your own purchase scenario, financing terms and utility estimates in Attain. Its sample figures are independent of Lincoln House.", ("attain.html", "Build a home budget")),
       ("Where can I check local services?", "Start with the street address when checking a provider's service area, utility setup or a daily journey.", ("explore.html#everyday", "Explore everyday Wilson"))]
faq_html = "".join(f'<details class="glass"{" open" if i == 0 else ""}><summary>{q}</summary><div><p>{a}</p><a href="{h}">{t} {ARROW}</a></div></details>' for i, (q, a, (h, t)) in enumerate(faq))
rooms = [("Bedroom 1", "10′9″ × 13′7½″", "11′ tray ceiling. A wide south window and two side windows."),
         ("Bedroom 2", "10′8½″ × 11′4″", "10′ ceiling. South window, bypass closet."),
         ("Flex room", "10′8½″ × 11′5½″", "Office, guest room or a third bedroom. East window."),
         ("Living room", "10′9″ × 16′", "11′ tray ceiling. West casements and a glass front door with sidelights."),
         ("Kitchen", "Island 4′ × 6′", "Bar seating at the island, sink under the east window, pantry off the hall."),
         ("Dining room", "12′10″ wide", "11′ tray ceiling. Casement windows to the east and the street."),
         ("Baths", "Two", "Bath 1 with a double vanity and a 30″ × 60″ tiled shower. Bath 2 with a tub and shower."),
         ("Covered porch", "12′2″ × 5′", "63 sq ft under a 10′ ceiling, facing Lincoln Street.")]
rooms_html = "".join(f'<article class="solid card rv"><p class="label">{n}</p><p class="h3" style="margin-top:6px">{d}</p><p class="note" style="margin-top:8px">{t}</p></article>' for n, d, t in rooms)
lh = f'''<section class="lead"><div class="wrap">
 <div class="split">
  <div>
   <p class="label"><span>Residence No. 01</span><span class="tag hi">In predevelopment</span></p>
   <h1 class="h1">Lincoln House</h1>
   <p class="lede">730 Lincoln Street South, Wilson. A covered porch, a table in the front window, and quiet rooms that face the sun.</p>
   <div class="actions"><a class="btn btn-main" href="walkthrough.html">Spend a day inside {ARROW}</a><a class="btn btn-ghost" href="#plan">See the plan</a></div>
   <p class="note" style="margin-top:20px">Pricing and a release date are still to be announced.</p>
  </div>
  <figure class="photo" style="aspect-ratio:1.4;margin:0"><img src="assets/lincoln-house-exterior.webp" fetchpriority="high" alt="The proposed Lincoln House seen from Lincoln Street on a clear day"><figcaption class="glass">Proposed exterior, from Lincoln Street</figcaption></figure>
 </div>
 <div class="facts" style="margin-top:clamp(28px,4vw,48px)">
  <div><span>Conditioned area</span><strong>1,200</strong><span>square feet</span></div>
  <div><span>Bedrooms</span><strong>2–3</strong><span>with the flex room</span></div>
  <div><span>Baths</span><strong>2</strong><span>shower and tub</span></div>
  <div><span>Ceilings</span><strong>10′–11′</strong><span>tray ceilings in three rooms</span></div>
 </div>
</div></section>

<section class="sec alt" id="plan" aria-labelledby="plan-title"><div class="wrap">
 <div class="split">
  <div class="rv">
   <p class="label">The plan</p>
   <h2 id="plan-title" class="h2" style="margin-top:12px">From the porch to the bedrooms.</h2>
   <div class="body" style="margin-top:20px"><p>The covered porch opens into the living room. Across from it, the dining room leads into the kitchen. A central hall passes the flex room, laundry, pantry and baths on the way to two bedrooms at the back.</p><p>The house measures 25′ × 50′6″ overall. The front faces north to the street, so the bedrooms face south.</p></div>
   <div class="actions"><a class="btn btn-ink" href="walkthrough.html#plan">Open the plan in 3D {ARROW}</a></div>
   <p class="note" style="margin-top:18px">Simplified from working drawing 421010WNT. Tap a room to step inside.</p>
  </div>
  <div class="glass plan-wrap rv"><svg class="plan plan-full" data-plan="full" data-lit="none" role="img" aria-label="Floor plan of Lincoln House: bedrooms at the back, a central hall with baths and laundry, kitchen and dining on one side, living room and porch at the front"></svg></div>
 </div>
</div></section>

<section class="sec" aria-labelledby="rooms-title"><div class="wrap">
 <div class="head-row"><div><p class="label">Room by room</p><h2 id="rooms-title" class="h2">Sizes from the working drawings.</h2></div></div>
 <div class="grid g4">{rooms_html}</div>
 <div class="grid g3" style="margin-top:14px">
  <figure class="photo rv" style="aspect-ratio:4/3;margin:0"><img loading="lazy" src="assets/living.jpg" alt="Living room with wood floors, tall windows and seating"><figcaption class="glass">Living room study</figcaption></figure>
  <figure class="photo rv" style="aspect-ratio:4/3;margin:0"><img loading="lazy" src="assets/kitchen.jpg" alt="Kitchen with wood cabinets, pale counters and an island"><figcaption class="glass">Kitchen study</figcaption></figure>
  <figure class="photo rv" style="aspect-ratio:4/3;margin:0"><img loading="lazy" src="assets/bath.jpg" alt="Light wood vanity beside a tub lined with pale green tile" style="object-position:50% 40%"><figcaption class="glass">Bath study</figcaption></figure>
 </div>
</div></section>

<section class="sec-tight" style="padding-top:0"><div class="wrap grid g3">
 <a class="path rv" style="min-height:300px" href="walkthrough.html"><img src="assets/730-exterior-concept.jpg" loading="lazy" alt=""><div class="glass"><p class="label">A day inside</p><p class="h3" style="margin-top:6px">From first light to lamplight.</p></div></a>
 <a class="path rv" style="min-height:300px" href="walkthrough.html#build"><img src="assets/materials/wood_floor.webp" loading="lazy" alt=""><div class="glass"><p class="label">The plan in 3D</p><p class="h3" style="margin-top:6px">Watch the walls rise from the drawing.</p></div></a>
 <a class="path rv" style="min-height:300px" href="materials.html"><img src="assets/materials/oak-detail.webp" loading="lazy" alt=""><div class="glass"><p class="label">Interior finishes</p><p class="h3" style="margin-top:6px">Oak, stone tones and tile.</p></div></a>
</div></section>

<section class="sec alt" aria-labelledby="buy-title"><div class="wrap split" style="align-items:start">
 <div><p class="label">Before you plan a visit</p><h2 id="buy-title" class="h2" style="margin-top:12px">Buying Lincoln House</h2></div>
 <div class="acc">{faq_html}</div>
</div></section>'''
page("lincoln-house.html", "Lincoln House | Hammonds Legacy Homes", "Residence No. 01 at 730 Lincoln Street South, Wilson: 1,200 sq ft, two to three bedrooms, two baths, a covered porch.", lh, "lincoln-house.html")

# ---------------- Explore Wilson ----------------
res = [("Connectivity", "Internet availability and service options before choosing a home.", "https://www.greenlightnc.com/", "Greenlight municipal broadband"),
       ("Utilities", "Service availability, rates and account requirements, directly with the city.", "https://www.wilsonnc.org/", "City of Wilson utilities"),
       ("Getting around", "Daily journeys and regional rail, from published schedules.", "https://www.amtrak.com/", "Amtrak"),
       ("Property research", "Parcel boundaries, assessment records and mapping layers. Maps are not surveys.", "https://gis.wilson-co.com/maps", "Wilson County GIS"),
       ("Homeownership", "State housing assistance and eligibility. Funding is not guaranteed.", "https://www.nchfa.com/", "NC Housing Finance Agency"),
       ("Employment and economy", "Regional employers, economic development and workforce resources.", "https://www.commerce.nc.gov/", "NC Commerce"),
       ("Health and everyday living", "Local public health and community services.", "https://www.wilsoncountync.gov/", "Wilson County"),
       ("History and culture", "Historical records, photographs and local heritage.", "https://www.digitalnc.org/", "DigitalNC")]
res_html = "".join(f'<article class="solid card rv" style="display:flex;flex-direction:column;justify-content:space-between;min-height:220px"><div><p class="label">{i + 1:02d}</p><p class="h3" style="margin-top:10px">{t}</p><p class="note" style="margin-top:8px">{d}</p></div><a class="more" href="{u}" rel="noopener">{l} {ARROW}</a></article>' for i, (t, d, u, l) in enumerate(res))
explore = f'''<section class="lead"><div class="wrap split">
 <div><p class="label">A study of place</p><h1 class="h1">Living in Wilson.</h1><p class="lede">The place behind the property: what daily life runs on, what the numbers say, and what the city is planning next.</p>
  <div class="actions"><a class="btn btn-main" href="#everyday">Explore everyday Wilson {ARROW}</a><a class="btn btn-ghost" href="#library">Planning library</a></div></div>
 <div>{sun_card()}</div>
</div></section>

<section class="sec alt" id="everyday" aria-labelledby="ev-title"><div class="wrap">
 <div class="head-row"><div><p class="label">Resident resources</p><h2 id="ev-title" class="h2">Everyday Wilson.</h2></div><p class="body" style="max-width:46ch">These links lead to public providers. Confirm availability, prices and eligibility with each one.</p></div>
 <div class="grid g4">{res_html}</div>
</div></section>

<section class="sec" aria-labelledby="ctx-title"><div class="wrap">
 <div class="head-row"><div><p class="label">Wilson County, historical baseline</p><h2 id="ctx-title" class="h2">Housing in context.</h2></div></div>
 <div class="grid g3">
  <article class="glass card rv"><p class="label">Housing occupancy</p><div class="big"><strong>88.4%</strong></div><div class="meter"><i style="width:88.4%"></i></div></article>
  <article class="glass card rv"><p class="label">Detached housing share</p><div class="big"><strong>64%</strong></div><div class="meter"><i style="width:64%"></i></div></article>
  <article class="glass card rv"><p class="label">Median home value</p><div class="big"><strong>$130,000</strong></div><p class="note" style="margin-top:14px">2021</p></article>
 </div>
 <p class="note" style="margin-top:16px">2021 figures reported in the county comprehensive plan, p. 53. Not current market estimates.</p>
</div></section>

<section class="sec alt" id="library" aria-labelledby="lib-title"><div class="wrap">
 <div class="head-row"><div><p class="label">Research library</p><h2 id="lib-title" class="h2">What Wilson is working toward.</h2><p class="body" style="margin-top:14px">We separate what exists today from adopted plans and longer-term possibilities. A tier describes recommended initiation, not completion. A tracker with verified milestones is not yet available.</p></div></div>
 <div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center">
  <label class="field" style="flex:1;min-width:240px"><span>Search topics</span><input id="q" class="search" type="search" placeholder="Infill, broadband, transportation"></label>
  <div class="field"><span id="cat-label">Topic</span><div class="tags" role="group" aria-labelledby="cat-label" id="cats"></div></div>
 </div>
 <p id="count" class="note" aria-live="polite" style="margin:18px 0 12px"></p>
 <div class="grid g4" id="results"></div>
 <noscript><p>Turn on JavaScript to filter the planning library.</p></noscript>
</div></section>

<section class="sec" aria-labelledby="m-title"><div class="wrap split" style="align-items:start">
 <div><p class="label">Research methodology</p><h2 id="m-title" class="h2" style="margin-top:12px">Evidence before assumptions.</h2></div>
 <div class="body"><p>City source: Wilson 2043 Comprehensive Plan implementation chapter, supplied text. County source: Wilson County Comprehensive Plan, adopted October 7, 2024, pp. 53 and 75. Summaries are editorial interpretations. Current implementation and parcel-level conditions have not been verified.</p><p>Tier 1: recommended initiation within three years. Tier 2: within five years. Tier 3: as resources allow. Ongoing: continuing initiatives.</p><p><a href="https://www.wilsonnc.org/" rel="noopener">City of Wilson</a> and <a href="https://www.wilsoncountync.gov/" rel="noopener">Wilson County</a></p></div>
</div></section>'''
explore_js = '''
<script src="wilson-data.js"></script>
<script>
(()=>{const q=document.getElementById('q'),out=document.getElementById('results'),cats=document.getElementById('cats');let cat='All';
for(const c of ['All','Housing','Infrastructure','Mobility','Ownership']){const b=document.createElement('button');b.type='button';b.className='chip';b.textContent=c;b.setAttribute('aria-pressed',String(c===cat));b.onclick=()=>{cat=c;[...cats.children].forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render()};cats.append(b)}
function render(){const t=q.value.trim().toLowerCase();const m=records.filter(r=>(cat==='All'||r.category===cat)&&Object.values(r).join(' ').toLowerCase().includes(t));
document.getElementById('count').textContent=m.length+(m.length===1?' research entry':' research entries');out.replaceChildren();
if(!m.length){const p=document.createElement('p');p.className='note';p.textContent='No matching topics. Try a broader search. ';const b=document.createElement('button');b.type='button';b.className='chip';b.textContent='Clear filters';b.onclick=()=>{q.value='';cats.firstChild.click();q.focus()};p.append(b);out.append(p);return}
for(const r of m){const a=document.createElement('article');a.className='glass card';const k=document.createElement('p');k.className='label';k.textContent=r.category+', '+r.status.toLowerCase();const h=document.createElement('p');h.className='h3';h.style.marginTop='8px';h.textContent=r.title;const s=document.createElement('p');s.className='note';s.style.marginTop='8px';s.textContent=r.summary;const v=document.createElement('p');v.className='note';v.style.marginTop='8px';v.textContent='What to verify: '+r.check;const src=document.createElement('p');src.className='note';src.style.marginTop='12px';src.textContent=r.source;a.append(k,h,s,v,src);out.append(a)}}
q.addEventListener('input',render);render()})();
</script>'''
page("explore.html", "Explore Wilson | Hammonds Legacy Homes", "Everyday Wilson, North Carolina: connectivity, utilities, getting around, housing context and the city's plans.", explore, "explore.html", explore_js)

# ---------------- Attain ----------------
def f(name, label, value, step="0.01", mn="0"):
    return f'<label class="field">{label}<input name="{name}" type="number" inputmode="decimal" required min="{mn}" step="{step}" value="{value}"></label>'
attain = f'''<section class="lead" style="padding-bottom:24px"><div class="wrap">
 <p class="label">Attain</p><h1 class="h1">What does a month at home cost?</h1><p class="lede">Use your own figures to see how the loan, the house and the daily commute fit together.</p>
</div></section>
<section class="sec" style="padding-top:0"><div class="wrap">
 <div class="split attain-grid">
  <form id="budget" class="grid" style="gap:14px" novalidate>
   <fieldset class="solid card"><legend>Purchase and financing</legend><div class="fields">{f("price", "Purchase price ($)", "200000")}{f("down", "Down payment ($)", "40000")}{f("rate", "Annual interest rate (%)", "6")}{f("term", "Loan term (years)", "30", "1", "1")}{f("closing", "Estimated closing costs ($)", "0")}</div></fieldset>
   <fieldset class="solid card"><legend>Costs of living here</legend><div class="fields">{f("tax", "Property tax per year ($)", "1800")}{f("insurance", "Insurance per year ($)", "1200")}{f("utilities", "Utilities and internet per month ($)", "200")}{f("maintenance", "Maintenance reserve per month ($)", "150")}{f("fees", "HOA and mortgage insurance per month ($)", "0")}{f("travel", "Transportation per month ($)", "0")}</div></fieldset>
   <p class="note">Illustrative US dollar amounts. Replace them with your lender's terms and local quotes.</p>
  </form>
  <aside id="estimate" class="glass card" aria-live="polite">
   <div class="k"><span>Monthly estimate</span><span class="tag hi">Your numbers</span></div>
   <div class="big"><strong><output id="total">—</output></strong><em>a month</em></div>
   <div class="stack" aria-hidden="true"><i class="s1" id="bar-loan"></i><i class="s2" id="bar-other"></i></div>
   <div class="key"><span style="--c:var(--ink)">Principal and interest <b id="loan">—</b></span><span style="--c:var(--oak)">Home and living <b id="other">—</b></span></div>
   <div style="border-top:1px solid var(--line);margin-top:20px;padding-top:16px"><p class="label">Estimated upfront cash</p><div class="big"><strong id="cash" style="font-size:40px">—</strong></div><p class="note">Down payment plus the closing costs you enter.</p></div>
   <p id="note" class="note" style="margin-top:14px"></p>
  </aside>
 </div>
 <p class="note" style="margin-top:28px;max-width:70ch">Fixed-rate, fully amortizing loan. Taxes and insurance are spread across twelve months. Ask your lender for a closing-cost estimate. The example starts at $0 for closing costs. This worksheet runs in your browser and sends nothing anywhere.</p>
 <noscript><p>Turn on JavaScript to calculate your estimate.</p></noscript>
</div></section>'''
page("attain.html", "Attain | Hammonds Legacy Homes", "Estimate what a month at home costs in Wilson with your own figures.", attain, "attain.html", '\n<script src="attain.js" defer></script>')

# ---------------- Journal ----------------
journal = f'''<section class="lead"><div class="wrap"><p class="label">Journal</p><h1 class="h1">Notes on living.</h1><p class="lede">Design decisions from Lincoln House, one room and one moment at a time.</p></div></section>
<section class="sec" style="padding-top:0"><div class="wrap">
 <article class="split rev" style="align-items:start">
  <figure class="photo" style="aspect-ratio:4/3;margin:0"><img src="assets/kitchen.jpg" alt="Concept kitchen with wood cabinetry, a pale work surface and an island"><figcaption class="glass">Kitchen study, Lincoln House</figcaption></figure>
  <div>
   <p class="label">Design note, 9:25 AM</p>
   <h2 class="h2" style="margin-top:12px">Where the kitchen earns its keep.</h2>
   <div class="body" style="margin-top:20px"><p>The island is where a grocery bag lands, breakfast gets made and someone pulls up a stool. In the working drawings it is 4′ × 6′ with bar seating on the living-room side, so whoever is cooking stays in the conversation.</p><p>Oak at the cabinet fronts puts grain close to the hand. A pale worktop catches the morning light from the east window over the sink. Carrying one floor through the living spaces lets the kitchen feel part of the room.</p></div>
   <div class="actions"><a class="btn btn-main" href="walkthrough.html#kitchen">See it at 9:25 AM {ARROW}</a><a class="btn btn-ghost" href="materials.html">The proposed materials</a></div>
  </div>
 </article>
</div></section>'''
page("journal.html", "Journal | Hammonds Legacy Homes", "Design notes from Lincoln House.", journal, "journal.html")

# ---------------- Our Legacy ----------------
legacy = f'''<section class="lead"><div class="wrap"><p class="label">Our Legacy</p><h1 class="h1">Rooted in Wilson.</h1><p class="lede">The work begins with family and takes shape in the houses we design.</p></div></section>
<section class="sec-tight" style="padding-top:0"><div class="wrap">
 <div class="band">{MARK}<div><p class="label">The name</p><h2 class="h2" style="margin-top:10px">A house for everyday life.</h2><p class="body" style="margin-top:14px">Gloria is the family inspiration behind Hammonds Legacy Homes. The name carries that connection into our work in Wilson, and her heirloom red is the one strong color you'll find across it.</p></div></div>
</div></section>
<section class="sec"><div class="wrap split" style="align-items:start">
 <div><p class="label">The questions we start with</p><h2 class="h2" style="margin-top:12px">Ordinary ones.</h2></div>
 <div class="grid" style="gap:10px">
  <article class="glass card rv"><p class="h3">Where do you sit when you arrive?</p><p class="note" style="margin-top:6px">At Lincoln House, the porch opens straight into the living room.</p></article>
  <article class="glass card rv"><p class="h3">How does morning light enter the kitchen?</p><p class="note" style="margin-top:6px">Through the east window, over the sink.</p></article>
  <article class="glass card rv"><p class="h3">Which finishes can you keep up over time?</p><p class="note" style="margin-top:6px">Replaceable cabinet fronts, one floor, one white in two sheens.</p></article>
  <div class="actions"><a class="btn btn-main" href="lincoln-house.html">Explore Lincoln House {ARROW}</a></div>
 </div>
</div></section>'''
page("legacy.html", "Our Legacy | Hammonds Legacy Homes", "The family story behind Hammonds Legacy Homes in Wilson, North Carolina.", legacy, "legacy.html")

# ---------------- Home Passport ----------------
passport = f'''<section class="lead"><div class="wrap"><p class="label">Home Passport</p><h1 class="h1">A record that stays with the house.</h1><p class="lede">A preview of how a future owner could find finish details, maintenance notes and documents in one place.</p></div></section>
<section class="sec" style="padding-top:0"><div class="wrap split" style="align-items:start">
 <figure class="photo" style="aspect-ratio:1;margin:0"><img src="assets/materials/oak-detail.webp" alt="Detail of natural oak grain"><figcaption class="glass">Material study, oak</figcaption></figure>
 <div class="glass card" style="padding:24px">
  <div class="k"><span>Lincoln House, Residence No. 01</span><span class="tag hi">Sample record</span></div>
  <h2 class="h2" style="margin-top:14px">Kitchen cabinet fronts</h2>
  <div class="acc" style="margin-top:18px">
   <details class="solid" open><summary>Material and finish</summary><div><p>Oak is under consideration for Lincoln House. The final finish, maker and product code would be recorded after selection.</p></div></details>
   <details class="solid"><summary>Care and repair</summary><div><p>The installed finish decides which cleaners and touch-up products are suitable. The record would link to the maker's care guide and the selected finish code.</p></div></details>
   <details class="solid"><summary>Owner documents</summary><div><p>Installation dates, receipts and warranty terms would be available to the owner with permission. This public example contains sample information only.</p></div></details>
  </div>
  <div class="actions"><a class="btn btn-ink" href="materials.html">Browse the materials study {ARROW}</a></div>
 </div>
</div></section>'''
page("passport.html", "Home Passport | Hammonds Legacy Homes", "A sample owner's record for Lincoln House: finishes, care and documents.", passport, "passport.html")

# ---------------- Materials ----------------
mats = [("url(assets/materials/oak-detail.webp)", "Oak where you touch it", "Specify clear-finished oak veneer on standard-width base cabinet fronts and a matching island end. Repeat the wood finish on the upper cabinets. Ask for replaceable fronts, adjustable hinges and a sample showing the actual grain and edge finish.", "https://www.homecrestcabinetry.com/dealers/nc/wilson/24257/", "Wilson cabinet dealer listing"),
        ("#ded7c6", "A pale worktop", "Sample a warm limestone tone for both counter runs and the island. A simple finished edge keeps fabrication straightforward. Pair with a drop-in stainless sink, seal the cutout, and use a trivet for hot cookware. Compare fully fabricated and installed prices.", None, None),
        ("url(assets/materials/natural-plank.webp)", "One floor through the living spaces", "Carry a low-gloss natural oak-look plank through the living room, kitchen, hall and bedrooms. Price Mannington Scandinavian Oak Natural RSP102, a rigid vinyl plank with a 20-mil wear layer. Check slab moisture, flatness and manufacturer limits before choosing the installation system.", "https://www.mannington.com/residential/products/luxury-vinyl/realta-spc/realta-spc-wood-plank/Scandinavian%20Oak/RSP102/1000", "Mannington product details"),
        ("url(assets/materials/biscuit-mosaic.webp)", "A warmer bath underfoot", "Pair pale green shower-wall tile with biscuit porcelain underfoot. The model shows a small square mosaic. For pricing, reserve the 2-inch mosaic for the shower floor and compare a coordinating field tile on the dry floor to reduce grout and labor. Confirm the wet-area application and waterproofing with the installer.", "https://www.daltile.com/products/mosaic/keystones/biscuit-straight-joint-2x2-matte", "Daltile Keystones Biscuit"),
        ("#e9e3d6", "One white, two sheens", "Sample Shoji White SW 7042 beside the oak and biscuit tile in morning and evening light. Specify a washable eggshell for walls and a compatible satin enamel on trim. Repeating the color gives adjacent rooms continuity and simplifies touch-ups.", "https://www.sherwin-williams.com/sherwinwilliams/SW7042-shoji-white", "Sherwin-Williams color reference")]
mats_html = "".join(f'<article class="solid rv" style="overflow:hidden;display:flex;flex-direction:column"><div style="aspect-ratio:16/10;background:{bg} center/cover"></div><div class="card" style="flex:1;display:flex;flex-direction:column"><p class="h3">{t}</p><p class="note" style="margin-top:8px;flex:1">{d}</p>{f"<a class=more href={u!r} rel=noopener>{l} {ARROW}</a>" if u else ""}</div></article>' for bg, t, d, u, l in mats)
materials = f'''<section class="lead"><div class="wrap split">
 <div><p class="label">Lincoln House interiors</p><h1 class="h1">Warm wood, pale stone, soft green.</h1><p class="lede">Oak cabinets frame pale counters and an olive tile backsplash. The bath picks up the green in a softer shade.</p>
  <div class="actions"><a class="btn btn-main" href="walkthrough.html#kitchen">See the kitchen in 3D {ARROW}</a><a class="btn btn-ghost" href="lincoln-house.html">Lincoln House overview</a></div></div>
 <figure class="photo" style="aspect-ratio:4/5;margin:0;max-height:620px"><img src="assets/materials/kitchen-impression.webp" alt="Kitchen impression with an oak island, pale counters and brass pendants"><figcaption class="glass">Kitchen impression</figcaption></figure>
</div></section>
<section class="sec alt"><div class="wrap">
 <div class="head-row"><div><p class="label">Proposed 2027 palette</p><h2 class="h2">Five decisions.</h2></div><p class="note" style="max-width:46ch">References checked November 29, 2026. Final selections depend on samples and installed quotes.</p></div>
 <div class="grid g3">{mats_html}</div>
</div></section>
<section class="sec"><div class="wrap split" style="align-items:start">
 <div><p class="label">Sampling in Wilson</p><h2 class="h2" style="margin-top:12px">See them in person.</h2></div>
 <div class="body"><p>Start with <a href="https://wilson.abbeycarpet.com/" rel="noopener">Carpeteria's Abbey Carpet &amp; Floor</a> for flooring, tile and countertop samples, and the <a href="https://www.sherwin-williams.com/store-locator/paint-store/wilson/nc/702558" rel="noopener">Wilson paint store</a> for a wall sample. These are local sourcing leads. Product availability, lead times and 2027 installed prices need dealer confirmation.</p></div>
</div></section>'''
page("materials.html", "Interior finishes | Lincoln House", "The proposed oak, stone tones, tile and paint for Lincoln House, and where to sample them in Wilson.", materials, "lincoln-house.html")
print("pages written")
