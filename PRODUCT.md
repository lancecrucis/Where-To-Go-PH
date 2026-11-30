# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary, now:** hackathon judges watching a live demo on a laptop or projector. They decide in minutes, from a distance, whether the idea is real and whether it works end to end.
- **Next:** Metro Manila commuters (students, workers, newcomers) planning multi-leg trips by jeepney, MRT, bus, tricycle and on foot, who need the fare, the transfer point and the landmark before they leave.

Laptop/projector first; every screen must still work on a phone.

## Product Purpose

Where To Go PH turns rider-submitted transport segments into step-by-step commuter journeys, and keeps them current through a community report → review → update loop.

Success for the demo: a judge lands on the public home page, understands the idea in seconds, enters the app, searches Cubao → Ayala, compares three routes (and sees rush hour re-order them), reports a wrong fare, approves it in Review, and watches the route's fare and trust status change live.

## Positioning

Map apps route roads; Where To Go PH carries the informal knowledge riders actually need: which jeepney placard to look for, which underpass to take, what the fare is after the latest hike. Every leg shows who submitted it, when it was last confirmed, and how much to trust it, and corrections visibly rewrite the route once approved.

## Operating Context

- Demo corridor: EDSA Cubao (Quezon City) → Ayala Avenue (Makati), three journeys (MRT-3 Rapid, EDSA Carousel, Jeepney via Ortigas), three pending reports, all in `src/lib/seed.ts`.
- Rush-hour toggle applies per-route traffic penalties and re-orders results.
- Review has a demo reset that restores seed data.
- Projector demos: content must stay legible at distance and on washed-out projection.

## Capabilities and Constraints

- Screens: public landing page (home) and one app screen in two columns: the Kabayo assistant on the left, the corridor map on the right. The assistant replaces the separate search, results, contribute and review screens: it plans trips, explains steps and landmarks, drafts rider reports, and walks reviewers through approvals, with route, step, report and review cards inline.
- Kabayo is a prototype: its replies are composed on-device from the route data (no model API, no billing). By the user's decision (2026-11-30) the UI carries no "simulated" labels; it also names no model and makes no AI-capability claims.
- Transport modes: walk, jeepney, MRT, bus, tricycle.
- Trust states per leg: community confirmed, unverified, outdated; a journey takes its worst leg's state.
- Reports: correction (fare, landmark, note) or new segment; pending → approved / rejected. Approval rewrites the segment, marks it confirmed and corrected.
- No backend, accounts, geocoding or real map tiles: alias search over one corridor, state in localStorage.
- Rider points and "salamat" thanks are local sample values (seeded per contributor), stored with the rest of the demo state.

## Brand Commitments

- Name: **Where To Go PH**. The existing jeepney glyph mark is incumbent, not confirmed as binding.
- Binding references for the redesign, as the user stated them:
  - **Waze:** map as the main canvas, with route details in a bottom sheet; community reports and thanks (tap-to-report, "still accurate?" confirmations, thanking the reporter, rider points).
  - **Attached Clucky alarm-app screens:** light gray ground, rust-orange + yellow palette, chunky pill buttons, black tiles with bold illustrations.
  - **A mascot character** for empty states, success moments and first-run.

## Evidence on Hand

- Sample corridor data only (`src/lib/seed.ts`); contributor names are sample entries and must stay labeled as sample/demo.
- No real users, ridership numbers, testimonials, partners, press or awards. The landing page must not invent them.
- No illustration, mascot or photo assets exist yet; all must be authored.

## Product Principles

1. **Show the whole trip.** Every leg, transfer landmark and fare is visible; no "take public transit" hand-waving.
2. **Trust is per leg and visible.** Who said it, when, and how sure is never buried.
3. **The fix loop is the product.** Reporting, reviewing and seeing the update must feel fast and rewarding.
4. **No invented claims.** No fabricated users, stats, testimonials or model claims; demo framing is kept quiet in the UI by user decision.
5. **Landmarks over coordinates.** Speak like a rider giving directions, with local commute terms (placard, beep card, underpass, terminal).
