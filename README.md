# 805 Score Lab website

Static site for @805scorelab. Independent, not affiliated with GMAC. No server code, no trackers, no external requests.

- `site.config.json`: the launch switches. The only file to edit for these:
  - `products`: price and payment link (`/buy/<product>` on the shop server) for `puzzles` (Guess First), `guide` (The Whole Test), `tricks` (The Short Way),
    `bundle` (the first two), `all` (all three), and the online tests: `mockOne` (one full test), `mockSection`
    (three tests of one section), `mocks` (all 20 full tests) and `mocksAll` (everything). A price of 0 hides an online test offer.
    `paperback` is the Amazon page of The Short Way in print. `mockApp` is the address of the online test app; while it is empty the paid tests show "Opens soon". `mockSections` is the number of
    section tests for each section. The free full test in `mocks/free/` is written by `node tools/free-mock.mjs` from the free questions. A product shows "Opens soon" until its
    `checkoutUrl` is set, then every Buy button for it appears. Prices here must match `config.json` of the shop server.
  - `kitFormId`: the number of a Kit form. Turns on the email sign-up and updates the privacy page. The form promises
    "5 puzzles", so put the link to `assets/files/guess-first-sample.pdf` in the Kit confirmation email.
  - `course`: name, link and one sentence for a course we earn a commission on. Shown on the diagnostic and topic pages,
    always with a "Paid link" line. Leave the link empty until the programme has approved us.
  - `goatcounter`: a GoatCounter count URL. Turns on cookie-free visit counts and updates the privacy page.
  - `base`: the public address. Change it when a custom domain is connected.
- `src/puzzles.mjs`: puzzle text. `assets/js/puzzles.js`: the playable versions. `src/pages/`: the other pages.
- `src/topics.mjs`: the GMAT topic pages in `gmat/`: lesson text and question ids.
- `daily/`: three questions a day from the bank (`SL.dailySet` in `site.js`), the same for everyone on a date.
- The full puzzle book PDF must never be put in this repository, because the repository is public. Only the sample is.
- `assets/js/bank.js`: practice questions, all already published on the channel.

Build and check before every push; both must succeed:

    node tools/build.mjs && node tools/check.mjs

`check.mjs` recomputes the numbers behind every puzzle (rolling the gears step by step, balancing the stacks, throwing
2 million matches) and checks every page and link. Pages in the root and in `puzzles/`, `practice/` and so on are generated.

GitHub Pages does not allow a site that mainly sells things, so checkout is on the shop server and free content leads.
Add a puzzle: an entry in `src/puzzles.mjs`, a drawing with the same id in `assets/js/puzzles.js`, and `assets/img/og-<id>.jpg`.

## Universities page

`src/schools.mjs` holds the schools, programs and the date of the last check. Read each figure on the school's own page before changing it.
Pictures are in `assets/img/uni/`: `banner` (16:9), and `management`, `finance`, `business-analytics`, `marketing`, `mba` (3:2). Free photos among these are listed in `TILE_PHOTOS`.
Each school's photo, with its author, source and license, is in `PHOTOS` in the same file. The page prints those credits, which the licenses require.
Use only pictures that allow commercial use. Run the build after adding pictures.

## Tricks, score slider and motion

- `/tricks/`: the five free tricks of The Short Way. The text is in `src/tricks.mjs` and is the same as in `assets/files/the-short-way-sample.pdf`. Change both together.
- Score slider on `/universities/`: `COMPARE` in `src/schools.mjs`. Add a program only if the school gives its figure on the current scale, 205 to 805.
- `assets/files/sample-report.pdf`: the first five pages of a report for the free test. The later pages give away answers, so they are left out.
- Motion: last part of `assets/js/site.js` and `assets/css/site.css`. It is off for visitors who ask their device for less motion.
- `assets/js/bank2.js` comes from the private book project (`content/make-web.mjs`). After a change, run `node tools/free-mock.mjs` and then the build.
- `assets/img/wt-in1.jpg` to `wt-in6.jpg`: pages 48, 53, 59, 303, 380 and 396 of The Whole Test. Never show an answer key of a mock test here.

## Safety and legal
- `seller` in `site.config.json`: name, address, email and VAT number of the person who sells. They appear on the Terms and Privacy pages and in the footer. `tools/check.mjs` fails if a checkout link is set while name, address or email is empty.
- `src/pages/terms.html` and `src/pages/accessibility.html` are plain text to edit. Have a lawyer read the terms before the shop opens.
- Motion: every animation stops with the footer switch or the device setting. Puzzle buttons work at most every 0.7 seconds, so fast tapping cannot make a picture flicker. Keep both when you add animation.
- School photos: no Italian heritage buildings and no French national palaces, because both countries restrict their commercial use.
