---
version: 1
slug: "src-pages-landingpage-tsx"
primary_target: "src/pages/LandingPage.tsx"
related_targets: ["src/pages/app/AppPage.tsx","src/pages/app/AgentPanel.tsx"]
---

# Where To Go PH: landing + app redesign

Scope: `/` landing (Persuade); `/app` (Operate): two columns, Kabayo assistant left, corridor map right; `/plan`, `/results`, `/contribute`, `/review` redirect into `/app` with a starter question. The assistant replaces the old panels (user decision); its replies are composed on-device, no simulation labels, no model or AI claims in the UI. Audience: hackathon judges on laptop/projector first; phone must work. Pinned: Waze map canvas + reports/thanks; Clucky gray/rust/yellow, chunky pills, black illustrated tiles; a mascot. Open-decision defaults taken on "go": drawn SVG corridor map, mascot placeholder name "Kabayo", sample rider points labeled sample.

## Direction contract

THESIS: The product is a jeepney. The landing page is one bare-steel jeepney flank whose sign-painted route board is the headline and whose windows are the search; the app is the corridor map where every route is painted on and every rider fix is painted over with the old value still showing. Refuses the transit-startup page (phone-mockup hero, three equal feature cards) and the incumbent green-card-on-green.

OWN-WORLD: Four inks only: bare stainless gray ground with rivet rows, sign-painter rust and yellow, window black, plus white. Bungee sign lettering with a hard rust drop shade, on painted lettering only; Archivo for all UI. Chunky pills, black illustrated mode tiles, flat plates overlapping with hard edges; no blur shadows, no gradients. Trust as plates: yellow check Confirmed, dashed steel Unverified, rust struck Outdated. Kabayo, the chrome hood-horse mascot.

STORY: A judge knows what this is in one look (a jeepney with your route on its signboard), types a trip, and lands in the app where Kabayo answers with three route tiles while the map paints them; asks about rush hour and sees the order change; asks where to get off and the leg lights up; tells Kabayo the jeep is ₱15 now and sends the drafted fix; asks for the review queue, approves it, and watches the fare paint over on the map with the rider thanked.

FIRST VIEWPORT: 1440x900. Nav line: wordmark left, rust "Open the app" pill right. Jeepney flank from x≈40, bleeding off the right edge, y≈96–656: Kabayo on the hood at left; yellow route board (black border) reading the typed route in ~96px Bungee with rust shade, tagline under it; right, painted body number "No. 03" = live pending fixes, linking to Review; black window pills From/To plus rust "Find my route" (primary action) at y≈436; rust/yellow/black stripes running off the right edge; two wheels; black band from y≈760 starts the "fix, painted in" section.

FORM: Jeepney Livery, position 6 of the grounded list (assigned by the roll), seed:15a4858bc39599a7. Signature interaction, Paint-over: approving a fix repaints the leg on map and panel; the new value wipes in over the struck old one, the total counts up, the plate flips to Confirmed, Kabayo cheers, "Salamat, Rosa D. +10". App shell: black top bar with a painted rust/yellow stripe; left column is the conversation on steel (Kabayo replies as white plates, rider messages as ink pills, black route tiles, yellow-tint draft notices, review plates with struck-old / painted-new diffs, suggestion chips, pill composer); right column is the map with a painted route board for the selected route. Motion grammar: painted (wipe reveals), driven (vehicle glides the selected route), stacked (plates slide in flat). Raises: history stays visible (flash-scrawl sleeve); four inks everywhere (mondo duotone); one map surface (ebru); overlap-only depth (papercut); three named positions on one handle (drawcord cape): on phones the conversation sheet sits at peek, half or full over the map.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
