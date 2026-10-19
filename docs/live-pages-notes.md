# Live page recreation notes

`scripts/seed-live-pages.ts` recreates five pages from lovemovementwithnatalie.com using the
`payload-page-layout` blocks. Copy is verbatim from the live site, so the inconsistencies below came
across too. Fix them in the admin (Pages), not in the script.

Run it (re-runnable; upserts pages by slug and media by filename):

```sh
bun run payload run scripts/seed-live-pages.ts
```

## Pages and redirects

| New page | Old URL |
| --- | --- |
| `/about` | `/about` |
| `/retreats` | `/retreats` |
| `/work-with-me` | `/work-with-me` |
| `/group-yoga` | `/group-yoga-san-diego-orange-county` (redirect) |
| `/astrology-readings` | `/astrology-readings` |

`/services-rooted-reverie` is only a folder on the live site that 302s to the group yoga page, so it
has no page of its own here; it redirects to `/group-yoga`. `/cart` (Squarespace commerce) was skipped.

## Inconsistencies carried over from the live copy

- **Group Yoga:** the old slug and the "What's Included" bullet say San Diego / Orange County; the rest
  of the site is Salt Lake City / Park City. Headline has typos ("amd", "salt Lake City"), and
  "Parks City" is misspelled.
- **Retreats:** this page is still Squarespace template placeholder copy (images named `imgg-demo-*`,
  generic testimonials from "Former Customer", a Yucca Valley retreat, a $500 price). The footer on the
  live site says Utah. Replace the copy and imagery with the real retreat.
- **Retreats buttons:** "Register" had no destination on the live site; it points at the free discovery
  call booking link for now. "What to Expect" links to an `#what-to-expect` anchor that does not exist.
- **Work With Me:** the "Retreats" section heading sits above the private session copy, and its "Learn
  More" under Reiki & Sound Healing has no real target (points at `/work-with-me`). The Reiki button
  points at a Calendly event named `virtual-birth-coaching-education`.
- **Work With Me:** the newsletter signup block on the live page is an unconfigured Squarespace form
  and was not recreated.
- **Astrology:** "Personalize Atrology READINGS" typo, and the hero image is a Squarespace demo image.
  "Inquire Now" had no destination; it uses a `mailto:` for yogawithnatalie7@gmail.com.
- **Home:** the "Worldwide" label above the services tiles links to the yoga page.
- Two different email addresses appear (yogawithnatalie7@gmail.com and natalieaboone1@gmail.com).

## What the script also changes

- Header nav: Group Yoga, Astrology + Palmistry, Retreats, Work With Me, About, Instagram (flat list).
- Footer nav: About me., Book a Session.
- Redirects: the two old URLs above.

## Production

The plugin adds `sliders` and `flipbooks` collections, and replaces the old Content block's per-column
`image` field with nested blocks. Migration `20261019_193559_add_page_layout_plugin` does both, including
dropping `pages_blocks_content_columns.image_id`. Check production has no Content columns using that
image before running it.
