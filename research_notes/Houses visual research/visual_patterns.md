# CoopHero visual research: well-designed screens to borrow from

Scope: four CoopHero screens.

1. **Houses list**: simple clickable cards plus a "Log" quick action on each card.
2. **House detail**: today vs normal, 7-day and whole-flock trends, camera, alerts and history log.
3. **"Log today" sheet**: quick phone entry for field workers, with big steppers, units such as bags and crates, and offline use.
4. **Farm overview**: a chart of a total over time (birds alive, with deaths) and farm summary tiles.

Researched December 2026.

## Method and evidence levels (read first)

The session's network allowlist blocked almost every design host. I could not open these:

- **Design showcases:** mobbin.com, dribbble.com, behance.net, pageflows.com, refero.design, medium.com/uxdesign.cc, figma.com, screensdesign.com
- **Health and fitness:** ouraring.com, whoop.com, strava.com, support.apple.com, apple.com
- **Ops and dashboards:** samsara.com, grafana.com, linear.app, stripe.com/docs.stripe.com, vercel.com
- **Farm software:** farmbrite.com, agriwebb.com, halterhq.com, herdwatch.com
- **Other:** 9to5google.com, ambrook.com, github.io pages, nngroup.com, baymard.com, gsma.com and more

Hosts that did work: **developer.apple.com** (WWDC transcripts and HIG JSON) and **raw.githubusercontent.com** (open-source docs with screenshots). Everything else relies on search-engine snippets.

Each example is tagged with its evidence level:

- **[SCREENSHOT]**: I looked at a real screenshot in this session. It is saved in `visual-refs/`.
- **[TEXT]**: I read the full primary text, such as a WWDC transcript, Apple HIG or a vendor blog post in the GitHub source.
- **[SNIPPET]**: The facts come from search-result extracts of the cited page. The page itself was not opened.
- **[FAMILIAR]**: Visual details come from general familiarity with the shipping product and were **not verified from a screenshot in this session**. Check them in Mobbin or on a device before relying on exact sizes.

Pixel sizes for the products are approximate readings, not specs. Sizes in the "Patterns to borrow" sections are my recommendations.

---

## Part A: Example catalogue (18 examples)

### 1. Home Assistant: Tile card and "Sections" dashboard (2024 redesign, "Project Grace")
- **Informs:** Screen 1 (primary) and Screen 3 (the inline stepper).
- **Where to see it:**
  - Tile card doc: https://www.home-assistant.io/dashboards/tile/ (source: https://raw.githubusercontent.com/home-assistant/home-assistant.io/current/source/_dashboards/tile.markdown)
  - Design-rationale blog post by designer Madelena Mak, "A Home-Approved Dashboard chapter 1": https://www.home-assistant.io/blog/2024/03/04/dashboard-chapter-1/ (source: https://raw.githubusercontent.com/home-assistant/home-assistant.io/current/source/_posts/2024-03-04-dashboard-chapter-1.markdown)
- **Evidence:** [SCREENSHOT] + [TEXT]
- **Layout (from the screenshots):**
  - **Card shell:** each tile is a white card with a 1px very light grey border, about 12px corner radius and no shadow. A tile is roughly 1 grid column wide and about 56–64px tall.
  - **Status icon:** on the left, a **40px circular icon well tinted with the state colour**: amber or yellow when a light is on, light grey when off, orange for heating. A tiny **badge** sits on the icon's top-right, such as a flame or a clock.
  - **Text:** to the right of the icon, the **name** in about 15px medium weight, with the **state** below it in about 13px secondary grey ("Comfort · 20.8 °C", "Off", "Playing").
  - **Feature row:** an optional **"feature" row is bottom-aligned** inside the card. Example: a full-width light-grey rounded field reading **"−  21.5 °C  +"**, a stepper built into the card.
  - **Sections view:** cards sit in titled **sections** ("Kitchen", "Living Room") with a 24px regular-weight section title and no box around the section. Inside a section the tiles form a 2-column grid. On desktop the sections flow left to right as 3 columns ("Z-grid").
  - **Responsive behaviour:** on phone, sections stack, and **the number of columns inside each section stays the same** "to preserve muscle memory".
  - **Sensor card in the grid:** a 2-row-tall card that shows "CO2 Sensor", a big "507 ppm" and an amber area sparkline across the bottom edge.
- **Why it is good:**
  - **Tap targets:** the whole tile is the tap target, and by default it opens the "more info" detail. Per the docs, "the circular background behind an icon indicates that there is a tap action". That is a visual cue for "this part does something different".
  - **Grid rationale:** fixed row heights and column multiples, chosen so that cards land predictably on phone, tablet and desktop. The team explicitly rejected masonry because cards "move unpredictably".
  - **Calm by default:** grey means off or idle, and colour appears only for active or abnormal states.
- **Borrow:**
  - Whole-card tap opens the house.
  - One small secondary control on the card (their stepper; our "Log").
  - A tinted icon well for status.
  - Sections such as "Needs attention" and "All normal".
  - The same column count on phone and laptop inside a section.

### 2. Home Assistant: Sensor card and History graph (timeline) card
- **Informs:** Screens 1 and 2 (the sparkline pattern), Screen 2 (the 24-hour camera-flag timeline).
- **Where to see it:**
  - https://www.home-assistant.io/dashboards/sensor/
  - https://www.home-assistant.io/dashboards/history-graph/
  - (images: `source/images/dashboards/sensor.png`, `history_graph.png` in the GitHub repo)
- **Evidence:** [SCREENSHOT]
- **Layout:**
  - **Sensor card:**
    - Title "Temperature Study" in about 20px grey, top-left. A metric icon in a muted blue at top-right.
    - The value **"20.9"** in about 48px dark regular weight, with the unit **"°C"** in about 24px grey beside it.
    - A **full-bleed area sparkline** across the bottom 40% of the card: a 4px amber stroke with a very pale amber fill. No axes and no labels.
  - **History graph:**
    - Each entity gets a **horizontal state-timeline bar**, about 20px tall. "On" segments are amber and "Off" segments grey, and each segment carries a small white text label.
    - The entity name sits under its bar.
    - A shared time axis has ticks every 4 hours (12:00, 16:00, 20:00, **Oct 9** in bold at the date boundary, 04:00, 08:00).
    - A ">" chevron at the card's top-right means it opens a full history.
- **Why it is good:**
  - The sparkline gives shape without asking the user to read numbers.
  - The state timeline shows *when* a condition was true, which a line chart cannot do for on/off states.
  - Bold text marks the date change on the axis.
- **Borrow:** a per-flag state timeline for the camera signals ("huddling", "low activity", "not at feeders") over the last 24 hours on the house detail page. Make each flag a coloured segment; tapping a segment opens the snapshot from that time.

### 3. Home Assistant: "More info" dialog redesign (2023.3)
- **Informs:** Screen 3 (one big control per decision) and Screen 2 (header actions).
- **Where to see it:** release notes https://www.home-assistant.io/blog/2023/03/01/release-20233/ (image `source/images/blog/2023-03/new-light-switch-more-info-dialog.png`)
- **Evidence:** [SCREENSHOT]
- **Layout:**
  - **Header:** close "X" at top-left; history (bar-chart icon), settings (cog) and overflow icons at top-right.
  - **Title:** the device name centred in about 24px regular weight, with the state ("58%", "On") in 13px bold below it.
  - **Main control:** one huge control in the middle, a **~100×320px vertical slider** or **two stacked ~90×150px toggle halves** with an 18–24px corner radius. It is filled with the state colour (purple or amber), and the inactive half is light grey.
  - **Secondary actions:** up to three 40px circular outline buttons below the control.
- **Why it is good:** the control is sized for a thumb, and only one decision sits on the screen. Nothing competes with it.
- **Borrow:** the log sheet's steppers should be close to this scale. Make each +/− at least 56px. Keep the history and settings icons small in the header.

### 4. Tremor (open-source React dashboard kit): KPI card, area chart, "Tracker" status strip, comparison card
- **Informs:** Screen 2 (history strip), Screen 4 (KPI card and chart) and Screen 1 (status pill).
- **Where to see it:** https://tremor.so (banner image: https://raw.githubusercontent.com/tremorlabs/tremor/main/public/images/github-banner.png; repo licence Apache-2.0)
- **Evidence:** [SCREENSHOT]
- **Layout (dark theme in the banner):**
  - **KPI card:**
    - Label "Revenue by month" in 14px grey.
    - The value **"$5,990"** in about 32px bold white, with "On Jul 23" in grey under it.
    - At the right of the same row, **"+27.4% (+$1,288)"** in green.
    - Below that, a single-series **area line chart**: thin blue line, dark-blue fill, a vertical crosshair with a dot marking the hovered day, and only "Jan 23" and "Dec 23" labels at the ends of the x-axis.
  - **Tracker (uptime) card:**
    - Title "Maxime's Website" with an **"● Operational" pill** at top-right.
    - A row with "✓ example.com", "99.9% uptime" and "Show details ⌄".
    - A row of **~60 thin vertical bars**, about 40px tall with 2px gaps, all green except **one red bar**.
    - Captions "60 days ago" at left and "Today" at right.
    - Legend chips: "● Operational", "● Downtime", "● Maintenance".
  - **Comparison card:** "Revenue **+2.3%** (green chip)" with the subtitle "Current year vs. same period last year". Two legend-numbers ("This year $277,760" / "Last year $120,420") sit above the chart.
- **Why it is good:**
  - One number, its date and its change all sit on one line.
  - The chart uses only end labels.
  - The tracker compresses 60 days of status into a strip 40px tall, and a single bad day jumps out.
  - The comparison is labelled in plain words.
- **Borrow:**
  - The Tracker strip as the "flock history at a glance" on the house page. Use one cell per flock day, coloured by that day's worst status; a tap opens that day's log.
  - The KPI card layout for farm tiles.

### 5. Apple Health: Summary (pinned cards), metric detail chart, Highlights, trend platters
- **Informs:** Screen 1 (card anatomy), Screen 2 (detail chart with D/W/M/6M/Y) and Screen 4 (a title sentence on each chart).
- **Where to see it:**
  - WWDC22 "Design app experiences with charts" https://developer.apple.com/videos/play/wwdc2022/110342/
  - WWDC22 "Design an effective chart" https://developer.apple.com/videos/play/wwdc2022/110340/
  - Mobbin keeps Apple Health flows (https://mobbin.com, search "Health"; blocked here).
  - Apple's heart-rate range bars and time tabs: https://9to5mac.com/2023/06/23/apple-watch-heart-rate-history/
- **Evidence:** [TEXT] for the WWDC guidance, [SNIPPET] for the chart behaviour, [FAMILIAR] for the card visuals.
- **Layout:**
  - **Summary card ([FAMILIAR]):**
    - The category icon and metric name in the **category colour** (for example red for Heart) at top-left, and the time ("10:42") plus a chevron at top-right in grey.
    - Below, the value in a **large rounded bold numeral** with a small grey unit ("**62** BPM").
    - Some cards show a tiny static chart at the right.
    - White cards with about 10–12px radius on a light grey page.
  - **Detail chart:**
    - A segmented control **D · W · M · 6M · Y** at the top.
    - Above the chart, a summary block: "AVERAGE" / "RANGE" caption, a big number and the date range.
    - Heart rate uses **range bars**: each bar spans the min and max for its hour or day ([SNIPPET], Apple Community).
    - Tapping a time-bucket shows its exact value.
  - **Highlights:** generated sentences, each with a two-bar comparison or a mini chart (for example "this week vs last week").
- **Why it is good (Apple's own rationale, quoted from the transcripts):**
  - Small static charts "don't require grid lines, labels, or interactivity, since they create the expectation that additional detail is just a tap away". Use a small static chart "higher in the navigation hierarchy to offer a path to expanded versions".
  - **Write the takeaway as the title.** "Sales for the past 30 days are up 12%, totaling 1,234 pancakes" beats "Sales in the Past 30 Days".
  - Preserve continuity: "A chart should retain its shape and any numbers apparent in an earlier view should be preserved" when expanding.
  - Use **bars when zeros matter** ("more white means more sales"), and keep the lower bound at 0 for bars. Use about **4 horizontal gridlines** and 7-day steps for a 30-day chart. Label the start and end dates.
  - **Make touch targets taller than the marks**, stretching to the full chart height.
  - Use colour to *de-emphasise* (min/max in grey) as well as to highlight.
- **Borrow:**
  - A mini static chart on the house card, at most, and only on laptop.
  - The full interactive chart on the detail page with the same shape.
  - A sentence title on every chart.
  - Daily deaths as bars from 0.
  - A "7 days | Whole flock" segmented control.

### 6. Apple Watch Vitals app (watchOS 11): "typical range" per metric, with outlier counting
- **Informs:** Screen 2 ("today vs normal") and alert logic.
- **Where to see it:** https://support.apple.com/120142 and the Apple newsroom page "watchOS 11 is available today" (Sept 2024).
- **Evidence:** [SNIPPET]
- **Layout and behaviour:**
  - The app learns a **typical range per metric** (heart rate, respiratory rate, blood oxygen, wrist temperature, sleep duration) after 7 nights.
  - The support screenshots are captioned "within a typical range". Each metric appears with its typical range and that night's value.
  - The **7-day view shows the number of outliers** per metric.
  - Apple notifies the user **only when 2 or more metrics are outside range** on the same night, and suggests possible causes.
- **Why it is good:**
  - "Normal" means normal for this individual, not a textbook number.
  - Alerting needs several signals to agree, which reduces alarm fatigue.
  - The summary is a count ("2 outliers this week"), which is easier to take in than a chart.
- **Borrow:**
  - Per-house normal bands built from the house's own last 7 days, or from the breed standard for that flock day.
  - A "2 of 6 outside normal" headline.
  - Alerts raised only when signals combine (for example low feeding plus huddling), echoing the existing CoopHero alert notes.

### 7. WHOOP: Health Monitor plus the 2025 Home redesign (three dials and deep dives)
- **Informs:** Screen 2 (the today-vs-normal list) and Screen 1 (one summary per unit).
- **Where to see it:**
  - https://www.whoop.com/thelocker/health-monitor-feature/
  - https://www.whoop.com/thelocker/the-all-new-whoop-home-screen
  - Reviewer critique: https://the5krunner.com/2025/10/15/whoop-homescreen-gets-a-revamp/
- **Evidence:** [SNIPPET], plus [FAMILIAR] for the visuals.
- **Layout:**
  - **Health Monitor:** a list of vitals (resting heart rate, HRV, respiratory rate, SpO2, skin temperature). A metric within typical range gets a **green check**. One outside it gets an **orange or red exclamation mark**. Tapping a metric shows the exact reading, the typical range and possible explanations.
  - **Home ([FAMILIAR] for the visuals):** three **ring dials** (Sleep, Recovery, Strain) across the top on a near-black background. Each dial has its own colour: Recovery runs green, yellow or red by score. Each opens a deep dive that shows "what contributes".
- **Why it is good:**
  - The Health Monitor separates *status* (check or exclamation) from *value*. The user scans icons first and reads numbers only for flagged items.
  - Reviewers praised how much data fits on Home, but criticised poorly placed action and coach buttons. That is a reminder to put the primary action where the thumb is.
- **Borrow:**
  - In "Today vs normal", lead each row with a ✓ or ! icon, not just a colour.
  - Sort flagged rows to the top.
  - Tapping a row shows the reading, the normal range and "possible causes" (for example "Feed lower than usual: check feeder line, heat stress").

### 8. Oura app redesign (October 2025): Today, Vitals and My Health tabs
- **Informs:** Screen 2 (baseline ranges) and Screen 1/overview (one insight first).
- **Where to see it:**
  - https://ouraring.com/blog/new-oura-app-experience/
  - Rating labels: https://support.ouraring.com/hc/en-us/articles/360058599753
  - News write-up: https://9to5google.com/2025/10/20/oura-app-redesign/
- **Evidence:** [SNIPPET]
- **Layout:**
  - Five tabs were collapsed into three.
  - **Today** works like a "news front page": **one timely insight** with the Sleep, Readiness and Activity scores at the top.
  - **Vitals** shows **each metric's baseline range** "so you know what's normal for you and when your metrics start to shift", with contributor detail.
  - Parts of the UI **change colour with the biometrics**.
  - Ratings use words: **Optimal (85–100), Good (70–84), Fair (60–69), Pay attention (0–59)**.
- **Why it is good:**
  - Word labels such as "Pay attention" carry meaning without colour and without clinical alarm.
  - Having one headline insight per day prevents dashboard overload.
- **Borrow:**
  - Plain status words: **"All normal" / "Check today" / "Act now"**, not just traffic colours.
  - One headline sentence at the top of the house page ("Birds are eating less than usual since this morning").

### 9. Apple Weather (iOS 15 and later): modular metric cards that reorder with conditions
- **Informs:** Screen 2 (the metric grid).
- **Where to see it:**
  - https://www.macrumors.com/guide/ios-15-weather-app/
  - Design critique: https://ixd.prattsi.org/2022/02/design-critique-weather-app-iphone-app/
  - Essay: https://kartick.substack.com/p/the-ios-weather-app-is-a-marvel-of-14-10-04
- **Evidence:** [SNIPPET], plus [FAMILIAR] for the visuals.
- **Layout:**
  - Below the hourly strip and 10-day list are **square, widget-like modules**, two per row on a phone.
  - **Each module:** a small all-caps grey header with an icon ("☀ UV INDEX"), **one big value** ("4"), a word ("Moderate"), a **tiny purpose-built diagram** (UV gradient bar with a dot, wind compass, pressure gauge) and a **one-line plain-language explanation** at the bottom (for example why "feels like" differs).
  - **When rain is coming, the rain-related modules move to the top.**
  - Cards are translucent over a condition-tinted background.
- **Why it is good:**
  - Every metric gets the same anatomy, so the cards are easy to scan.
  - The one-line explanation turns a number into meaning.
  - The layout adapts so that the relevant card is first.
- **Criticism to avoid:** later versions drew complaints about tiny grey-on-grey text (MacRumors forums, iOS 27), and the Pratt critique notes that labels must sit next to the thing they describe.
- **Borrow:** a 2-column metric grid on the house page (Feed, Water, Deaths, Activity, Temperature, Eggs). Each card holds a header with an icon, a big value, a small range bar (grey band plus dot) and one sentence ("Normal for day 23"). Cards that are out of normal float to the top. Keep text contrast at 4.5:1 or better.

### 10. Google Home: Favorites tiles and Nest camera history (timeline and event list)
- **Informs:** Screen 1 (tiles) and Screen 2 (camera plus event history).
- **Where to see it:**
  - Tiles: https://androidauthority.com/google-home-favorites-tiles-redesign-gemini-shortcuts-3741217 and https://9to5google.com/2023/05/10/google-home-app-redesign-public/
  - Camera: https://support.google.com/googlenest/answer/10904254 and https://9to5google.com/2022/10/04/google-home-nest-camera-history-view/
- **Evidence:** [SNIPPET]
- **Layout:**
  - **Favorites tiles:** an icon, the device name and a status line; tap to toggle. A late-2026 teardown shows icons moving into **pill-shaped containers**, with rounder tiles and an animated icon on tap.
  - **Camera history:**
    - A live or recorded video pane on top.
    - Below it, users **switch between a vertical timeline and an events list** with a swipe.
    - Each event has a thumbnail and a description ("Person seen").
    - **Gaps in the timeline mean the camera was off, offline or saw no activity.**
    - Transport controls with a 10-second skip; double-tap to seek.
- **Why it is good:**
  - Gaps are meaningful, so "offline" is visible rather than silent.
  - The list and timeline are two views of the same data.
  - Event descriptions are text, so they can be scanned without video, which saves data.
- **Borrow:**
  - Show the camera still with a "Last frame 2 min ago" or "Camera offline since 09:12" overlay.
  - Under it, a list of events (AI flags) with thumbnails, and a 24-hour strip where gaps mean offline.

### 11. Vercel: project cards on the dashboard (Rauno Freiberg's field notes)
- **Informs:** Screen 1 (card restraint and one customisable fact slot).
- **Where to see it:**
  - https://rauno.me/notes/4 (field notes)
  - Summary: https://zeli.app/story/49049066
  - https://vercel.com/changelog/customizable-widgets-for-project-cards
  - https://vercel.com/blog/dashboard-redesign
- **Evidence:** [SNIPPET]
- **Layout:**
  - A grid of cards, each with the project name, its domain and a status dot plus the latest-deployment line.
  - **One metric slot** at top-right originally showed a fixed Real Experience Score. Teams can now **choose which metric fills it**.
  - The cards use a **two-row grid**.
- **Design rationale published by the designer:**
  - Vertical space was cut by **removing redundant data**: the branch name "almost always reads main", and dropping it gained an extra row on the grid.
  - Actions moved into a **context menu** to save surface area, with **all actions still in the detail view** to keep them discoverable.
- **Borrow:**
  - Remove anything that is the same on every card. For example "Broilers" belongs in the flock header if all houses are broilers.
  - Allow **one** fact slot per card (birds alive *or* flock day).
  - Keep "Log" as the only visible action. Other actions (rename, camera settings) belong on the detail page.

### 12. Samsara: Asset / Maintenance Status as a priority-ranked list (2026)
- **Informs:** Screen 1 (ordering).
- **Where to see it:**
  - https://www.samsara.com/blog/august-product-updates-2026
  - https://www.samsara.com/blog/october-product-updates-2026
  - Earlier redesign: https://www.samsara.com/blog/meet-the-new-samsara-platform-experience
- **Evidence:** [SNIPPET]
- **Layout:**
  - A table was replaced by **a single priority-ranked list**.
  - One ranking merges faults, defects, predictions and maintenance status.
  - **Selecting the top item goes straight to a work order in one click.**
  - Predicted issues appear inline as "predicted" items.
- **Why it is good:** the user does not have to work out from several columns which house to visit first; the list order answers that.
- **Borrow:**
  - Sort the house cards by severity, then by time since the problem started.
  - Make the card's one-line problem actionable ("Check drinker line, Water down 30% since 06:00").

### 13. SKOV FarmOnline+ (poultry and pig climate): "Survey" with climate traffic lights, then "Boards" per house
- **Informs:** Screen 1 (farm-native status mental model).
- **Where to see it:**
  - https://skov.com/products/farmonline-apps/climate
  - https://www.skov.com/products/farmonline-apps/survey/
  - App: https://apps.apple.com/us/app/farmonline/id6478587519
- **Evidence:** [SNIPPET]. No screenshot could be opened.
- **Layout:**
  - **Traffic-light colour codes beside each climate value** show "whether a livestock house is in order at a glance".
  - A SKOV brochure says the manager "can proceed to other daily tasks if everything is green".
  - The Survey (farm level) leads to Boards (house level), where deviations can be "scrutinized".
- **Why it matters:** this is the mental model farmers already have from climate controllers. Green means walk on.
- **Borrow:**
  - A three-state status (green, gold, red, matching CoopHero's Ghana palette tokens `--h-green`, `--h-gold`, `--h-red`) **plus an icon and a word**, because colour alone fails for colour-blind users and in sunlight.
  - "All good" cards should be visually quiet.

### 14. AgriWebb and Herdwatch (livestock record apps): a central "+" record button, offline entry and group records
- **Informs:** Screen 3.
- **Where to see it:**
  - AgriWebb navigation update: https://help.agriwebb.com/en/articles/3401187-mobile-app-navigation
  - https://www.agriwebb.com/mobile-app/
  - Herdwatch: https://herdwatch.com/en-uk/solutions/dairy/
  - Herdwatch voice app: https://www.farmersjournal.ie/herdwatch-launches-walk-and-talk-ai-for-farmers-869929
- **Evidence:** [SNIPPET]
- **Layout and behaviour:**
  - AgriWebb's v4 navigation redesign "centred on bringing record creation to the forefront", with a **central action button** that adds a record, task or diary note.
  - Records can be **entered offline**.
  - Herdwatch: "record details … syncs automatically later even if you're offline". A treatment for 100 cows takes under a minute by **grouping**.
  - Herdwatch's newer "Herdi" app lets farmers **speak** records.
- **Why it is good:** recording is the most frequent job, so it gets the most reachable button, and connectivity is never a blocker.
- **Borrow:**
  - "Log" sits on every house card and in the house header, as a primary button.
  - Saving works offline, every time.
  - Later, voice entry ("three dead, five bags").

### 15. Linear: project graph and burn-up charts (scope vs completed)
- **Informs:** Screen 4.
- **Where to see it:**
  - https://linear.app/docs/project-graph
  - https://linear.app/changelog/2023-06-15-burn-up-charts
- **Evidence:** [SNIPPET], plus [FAMILIAR] for the visuals.
- **Layout:**
  - A small line chart in the project sidebar.
  - A **grey line tracks total scope** over time, and a **solid brand-blue line shows completed work**. The gap between them is the remaining work.
  - A **red vertical line marks the target date**.
  - A dotted **projection** extends from today, based on weekly velocity.
- **Why it is good:** two lines share one axis. One line is the "envelope" and the other is "where we are", and the user reads the gap without arithmetic. The target date is one thin line.
- **Borrow (direct analogue):**
  - A **grey flat line for birds placed** (for example 6,000).
  - A **green line for birds alive**.
  - The gap between them shaded in pale red, labelled "154 died (2.6%)".
  - A dashed grey line for the **breed-standard livability curve**.
  - A thin vertical line for "today" and one for the **planned sale or depletion day**.

### 16. Stripe Dashboard home: one number, the previous period and a selectable comparison
- **Informs:** Screen 4 (summary tiles and chart header).
- **Where to see it:**
  - https://support.stripe.com/questions/dashboard-home-page-charts-for-business-insights
  - Design breakdown: https://www.925studios.co/blog/stripe-dashboard-design-breakdown
- **Evidence:** [SNIPPET], plus [FAMILIAR] for the visuals.
- **Layout ([FAMILIAR]):**
  - A metric label ("Gross volume") with a small info icon.
  - A **large number**, with the **previous period's value in smaller grey text** beneath or beside it.
  - A line chart with the current period as a solid purple line and the **comparison period as a lighter dashed line**.
  - Date-range and "compare to" dropdowns at the top. Granularity changes automatically: days become weeks or months over long ranges.
- **Why it is good:** the third-party breakdown argues that showing the prior period under each number "answers the question users actually have: is this good or bad?". An opinionated, small default set (about 5 numbers) helps most users more than a blank configurable canvas.
- **Borrow:**
  - Every farm tile shows "vs last week" or "vs last flock at the same day" in small text.
  - The chart can overlay **the previous flock** as a dashed line.
  - Granularity becomes daily for 7 days and every 3 days or weekly for a whole flock.

### 17. Grafana: Stat panel (threshold colour and background sparkline) and annotations (event markers)
- **Informs:** Screens 1 and 4 (tiles) and Screen 4 (event markers on the flock chart).
- **Where to see it:**
  - Stat: https://grafana.com/docs/grafana/latest/panels-visualizations/visualizations/stat/ (mirror: https://docs.aws.amazon.com/grafana/latest/userguide/v13-panels-stat.html)
  - Annotations: https://grafana.com/docs/grafana/latest/dashboards/build-dashboards/annotate-visualizations/
- **Evidence:** [SNIPPET]
- **Layout:**
  - **Stat panel:**
    - The big value is coloured by **thresholds**. Colour modes are none, value or **background gradient**.
    - **Graph mode "Area"** draws a sparkline behind the value. The panel **hides the sparkline automatically when it gets too small**.
    - Title, value and percent-change text sizes can be set separately.
  - **Annotations:** **vertical lines with an icon at the bottom of the axis**. Hovering shows the description and tags. **Region annotations** shade a span of time.
- **Why it is good:** the panel degrades gracefully as it shrinks, and events explain the bumps in a line.
- **Borrow:**
  - On narrow phones, drop the sparkline from tiles rather than shrinking it.
  - Mark **vaccination days, feed changes, power cuts and high-alert days** as vertical markers with small icons on the flock chart.
  - Shade a heat-wave period.

### 18. Atlassian Statuspage: 90-day uptime bars
- **Informs:** Screen 2 (history strip). It complements Tremor's Tracker (example 4).
- **Where to see it:** https://support.atlassian.com/statuspage/docs/display-historical-uptime-of-components
- **Evidence:** [SNIPPET]
- **Layout:**
  - Under each component there is **one bar per day for 90 days**.
  - Bars are green or yellow for little or no downtime, and orange or red for more.
  - The overall **uptime % sits under the bars**.
  - Hovering a day shows its incidents.
- **Borrow:**
  - Show a whole broiler flock (35–45 days) as one strip of day cells on the house page.
  - For layers, which run longer, use the last 60 days.
  - Put "3 problem days this flock" under the strip.

---

### Supporting guidance (not single screens, but they set specs for Screen 3)

- **Apple HIG Steppers** [TEXT] https://developer.apple.com/design/human-interface-guidelines/steppers
  - "Make the value that a stepper affects obvious". A stepper doesn't show the value itself, so put the value next to it.
  - "Consider pairing a stepper with a text field when large value changes are likely."
- **Baymard (cart quantity research)** [SNIPPET] https://baymard.com/blog/auto-update-users-quantity-changes
  - In testing, +/− buttons around a quantity field "was immediately understood".
  - Update totals immediately.
  - Select the existing number when the field is tapped.
  - Let "−" reach 0.
  - Dropdowns with high maximums caused mis-selection.
- **NN/g "Input steppers"** [SNIPPET] https://www.nngroup.com/articles/input-steppers/
  - Let users type values, not only step.
  - The touch target should be at least 1×1 cm.
- **Shopify / Setproduct** [SNIPPET]
  - Targets of at least 44–48px.
  - Steppers suit small ranges (for example 1–3). Wider ranges need typing.
  - Sources: https://www.setproduct.com/blog/stepper-ui-design and https://shopify.dev/docs/api/checkout-ui-extensions/latest/components/forms/stepper
- **Garmin hydration logging** [SNIPPET] https://www8.garmin.com/manuals/webhelp/GUID-5D183A14-BB43-4A9B-B441-5F824214CE40/EN-US/GUID-976C04FF-A4A4-4925-AA4F-34E44C4D468A.html
  - One tap adds one serving, and **preset "container" buttons add a whole container's volume**.
  - Users complain that containers can't be given names (forum).
  - This maps directly to "+1 bag (50 kg)" and "+1 crate (30 eggs)" with *named* units.
- **Huckleberry baby tracker** [SNIPPET] https://screensdesign.com/showcase/huckleberry-baby-child
  - Logging is split into a **quick primary action** and an **optional detail follow-up**.
- **Offline status patterns** [SNIPPET]
  - **Oracle mobile pattern:** a top banner reads "No Internet Connection (1 offline change)". https://www.oracle.com/webfolder/ux/mobile/pattern/offline.html
  - **SAP Fiori iOS:** an offline banner that can be persistent or auto-dismiss, and a sync banner that changes to a completion message. https://www.sap.com/design-system/fiori-design-ios/v26-4/components/feedback/offline/usage
  - **Power Apps:** a persistent sync icon with badges for synced, pending, error and offline. https://learn.microsoft.com/en-us/power-apps/mobile/offline-sync-icon
  - **web.dev:** use words, an icon and colour together, and tell users whether their data is synced. https://web.dev/articles/offline-ux-design-guidelines
- **Low-literacy and agritech guidance** [SNIPPET]
  - **GSMA AgriTech UX Design Guidebook (Oct 2025):** low digital literacy users are hurt by "overwhelming choice of features or actions". https://www.gsma.com/solutions-and-impact/connectivity-for-good/mobile-for-development/gsma_resources/agritech-ux-design-guidebook/
  - **Dimagi/CommCare:** "minimal required fields", visual cues and audio for low-literacy workers. https://commcare.dimagi.com/blog/collect-data-offline/
  - **HarvestIQ case study:** "must function offline… usable with work gloves on a mid-range Android". https://wpsoul.com/?p=1716

### Farm-specific design showcases found (weak evidence; listed so nobody re-searches them)

- **Dribbble:**
  - "Feedlance: Daily Activity Tracking App for Farmers": feeding, watering, lighting checks, reminders and history charts. https://dribbble.com/shots/24223744-Feedlance-Daily-Activity-Tracking-App-for-Farmers
  - "Smartfarm Dashboard": https://dribbble.com/shots/20986580-Smartfarm-Dashboard-Design
  - "FarmVue": https://dribbble.com/shots/23063994-FarmVue-Dashboard-Tracking-UI
  - "Poultry ERP" by rumi works: https://dribbble.com/rumi-works
  - These are concept shots with no rationale, and I couldn't open them.
- **Contra "Broiler management dashboard":**
  - Compares **starting vs live birds**, ready-to-slaughter count and farm status.
  - Has a loss review (mortality %, culling %, total loss) and house-level mortality trend charts. This is the closest content match to Screen 4.
  - https://contra.com/p/oMOq3kPr-broiler-management-dashboard-development
- **RipenApps "Poultrify" case study** (thin design section): https://ripenapps.com/case-study/poultrify
- **Gaps:**
  - No Behance poultry case study surfaced.
  - Halter, Connecterra Ida, Cainthus, Farmbrite, Munters TrioAir, Fancom, Poultry Sense and Maximus have **no published screen-level design rationale** that I could find.
  - Their marketing describes features (for example Connecterra's "Farm Timeline" and insight feedback; Halter "mob-based, not paddock-based") but not layouts.
  - Prior notes in `../Poultry house daily metrics/how_products_show_metrics.md` cover their feature sets.

---

## Part B: Patterns to borrow, per screen (buildable specs)

The specs use CoopHero's existing houses palette from `assets/css` (`--h-green #006b3f`, `--h-gold #fcd116` with ink `--h-gold-ink #6e5200`, `--h-red #ce1126`, `--h-soot #1e2326`, `--h-wall #fafaf7`, `--h-line #dfe2df`). Sizes are CSS px. "Phone" means a 360–414px viewport.

### Screen 1: Houses list (cards plus "Log")

**Order and grouping (Samsara, Home Assistant Sections)**
- Two titled groups: **"Needs attention (2)"** first, then **"All normal (3)"**. Use a 20–22px semibold heading with no box around the group.
- Inside "Needs attention", sort by severity (red before gold), then by how long the problem has lasted.
- If every house is fine, show one calm line above the list: "All 5 houses normal · checked 4 min ago" (SKOV "everything green, go do other tasks").

**Card anatomy, phone: full width, min-height about 116px, 16px padding, 12px radius, 1px `--h-line` border, no shadow, 12px gap between cards**
- **Left: a status block 56×56px** with 12px radius, filled with a *tint* of the status colour: green about 8% opacity, gold about 20%, red about 10%.
  - Inside, a 28px icon in the full status colour: ✓ for normal, ! for check, ⚠ for act, and a cloud-off icon in grey when the camera is offline.
  - Under the icon, a 11px uppercase word ("OK", "CHECK", "ACT"), so status never depends on colour (HA icon well, WHOOP check/exclamation, Oura words).
- **Right of the block, line 1:** the house name, 17px/600, `--h-soot`. **Line 2:** up to two key facts, 13px/400 grey, separated by " · ", for example "Day 23 · 1,940 birds". Allow only **one or two facts** (Vercel's single metric slot) and remove facts that are identical on every card.
- **Line 3, the one-line problem:** 15px/500, one line with an ellipsis.
  - Red or gold-ink text when there is a problem: "Birds huddling near drinker 2 · since 06:40".
  - Grey "Nothing unusual today" when normal.
  - Write it as what is wrong plus since when, not as a metric name.
- **Footer row (bottom):**
  - Left: "Updated 4 min ago" in 12px grey, or "Camera offline since 09:12" in gold-ink.
  - Right: a **"Log" pill button**, 40px tall (44px hit area with padding), at least 76px wide, 1.5px `--h-green` outline, green text, with a "+" icon.
  - After today's log is saved, the pill becomes a quiet chip, **"✓ Logged"**, in green tint. Tapping it re-opens the sheet to edit.
  - If the log is saved but not yet sent: **"↑ Waiting to send"** in a grey chip (Oracle/Power Apps pattern).
- **Interaction:**
  - The whole card is one link to the house detail.
  - "Log" is a separate sibling button layered on top. Do not nest a button inside an `<a>`; use a card container with an absolutely positioned link overlay plus the button with a higher z-index.
  - Pressed state: the card background darkens 4%.
  - The chevron is optional. HA uses the icon-well cue instead, and on a list a chevron at right helps first-time users.

**Laptop (≥1024px)**
- A 3-column grid of the same cards, with a fixed card height of about 140px so that rows align (HA grid rationale).
- Optionally add a 7-cell "last 7 days" mini status strip under line 2 (Tremor Tracker, 8px tall cells, 2px gaps). This only goes on laptop; on phone, drop it, following Grafana's "hide sparkline when small".
- Keep the same group order. Do not switch to a table; the cards and their order should be identical on both devices.

**Don'ts**
- No gauges.
- No more than one problem line per card.
- No more than two facts.
- Healthy houses get no coloured backgrounds; colour is for exceptions only.

### Screen 2: House detail

**Header (sticky on phone, 56px)**
- Back arrow, then the house name (20px/600) and the status chip ("CHECK · 2 things outside normal").
- Right side: a primary **"Log today"** button (filled `--h-green`, 40px).
- Under the header, a single sentence summarises the day (Oura "one big thing"): "Birds are eating less than usual since this morning. Feed down 18%."

**Section order on phone (single column)**
1. **Camera card**
   - A 16:9 frame with 12px radius.
   - Overlays: a top-left chip ("● Live" or "Last frame 2 min ago") and, when the camera is down, a top-right gold chip ("Camera offline since 09:12"). AI boxes are drawn on the still.
   - Under the frame, a **24-hour flag timeline** (HA history graph / Nest):
     - one 16px-tall row per flag (Huddling, Low activity, Not at feeders);
     - coloured segments where the flag was true, grey where normal, and **hatched gaps where the camera was offline**;
     - axis ticks at 00, 06, 12, 18 and now.
     - Tapping a segment opens the snapshot and the event.
2. **"Today vs normal"** (WHOOP Health Monitor, Apple Vitals, Apple Weather modules)
   - Phone: a 2-column grid of square-ish metric cards, each about 160×132px. Laptop: 3 columns.
   - **Card anatomy:**
     - a header with an 16px icon and uppercase 11px label ("FEED");
     - the big value, 28px semibold with tabular figures, and a unit in 14px grey ("4.5 bags");
     - a **range bar**: 100% width, 6px tall, light grey track, a **darker grey band for the normal range** and a 10px dot for today (green inside the band, gold or red outside);
     - one sentence in 13px ("Lower than normal for day 23 (5–6 bags)").
   - Out-of-normal cards come first and carry a ✓ or ! icon at top-right. The headline count is "2 of 6 outside normal".
   - Tapping a card scrolls to its trend chart, keeping the same metric colour (Apple's continuity rule).
3. **Trends**
   - A segmented control: **"7 days | Whole flock"**, plus "Compare: last flock" as an optional toggle that draws a dashed grey line.
   - One chart card per metric, or a metric picker chip row above a single chart.
   - **The title is a sentence:** "14 birds died this week, up from 6 last week."
   - **Daily deaths are bars from 0** (Apple: zeros matter).
   - **Feed and water are lines** with the **normal band shaded** (pale grey) and the breed standard as a dashed line.
   - Use 4 gridlines, label only the start and end dates, and add vertical markers for events (Grafana annotations: vaccination, feed change).
   - Tap targets stretch the full chart height, and a tooltip shows the exact value and the date.
4. **Alerts**
   - List rows: severity icon (24px), title in 15px/500 ("Huddling detected · Zone 2"), time ago, and a state chip ("Open" or "Seen by Kofi").
   - Show at most 3, with a "See all alerts" link.
5. **History log**
   - First a **flock strip** (Tremor Tracker / Statuspage): one cell per flock day, 28px tall with 2px gaps, coloured by that day's worst status. Grey cells are days with no log. Captions read "Day 1" … "Today", and "3 problem days · 2 days not logged" sits below.
   - Then reverse-chronological log rows: the date at left, and "3 dead · 5 bags feed · 12 crates" with who logged it. A pending row shows "↑ waiting to send".

**Laptop**
- Two columns: 8/12 on the left (camera, trends) and 4/12 on the right (today vs normal list, alerts, log).
- On laptop, render "Today vs normal" as a **list of rows**: name | value | range bar | ✓/!. Rows scan faster in a narrow column.

### Screen 3: "Log today" sheet (field worker, phone, offline)

**Container**
- **Phone:** a bottom sheet at about 92% of the screen height, with a drag handle and a 16px top radius.
- **Laptop:** a 480px modal.
- **Title row:** "Log today · House B", a **date chip "Today, Fri 5 Dec ▾"** (tap to log a missed day), and a close X at top-right.

**Fields (no more than 4 visible; GSMA warns about too many choices)**
- **Rows:** each field is a 72px row with the label at left and a stepper at right, one field per row.
  - **Deaths:** label "Birds died", unit "birds".
  - **Feed used:** label "Feed used", unit **"bags (50 kg)"**, in steps of 0.5 bag.
  - **Eggs** (layer houses only): label "Eggs collected", entered as **two steppers in one row group: "crates (30)" + "loose eggs"**, with the auto-total in grey ("= 372 eggs").
  - **Water** only if the house has no meter: "jerrycans (20 L)".
  - **Note:** collapsed as a "+ Add note or photo" link. This is the optional second step (Huckleberry).
- **Label:** 16px/600, with the unit on the next line in 13px grey. The unit must always be visible (HIG: "make the value obvious").
- **Stepper:**
  - Layout: **[−] 56×56px** button, a **value field 72px wide** with 28px semibold tabular figures, and **[+] 56×56px**. The buttons have 12px radius.
  - **Colours:** − is outline grey; + is filled `--h-green` with white "+".
  - **Behaviour:**
    - Disable − at 0 (Baymard).
    - **Tapping the number opens the numeric keypad** with the value pre-selected (HIG and NN/g: allow typing for large values). Use `inputmode="decimal"`.
    - Long-pressing + repeats with acceleration.
  - **Prefill:** a small ghost chip under the stepper reads "Yesterday: 5" and copies the value on tap. It works as a preset like Garmin's containers, but with named units.
- **Soft validation, never blocking:** if a value is well outside the house's normal, show an inline gold note under the row: "14 is much higher than usual (2–4). Is that right?" The user can still save.
- **Save bar:** sticky at the bottom with a full-width **56px "Save" button** in `--h-green`. The label counts what will be saved ("Save 3 entries").
- **Offline behaviour:**
  - Saving **always succeeds locally**.
  - The confirmation toast reads **"Saved on this phone · will send when online"** (web.dev: words plus icon plus colour).
  - The house card then shows "↑ Waiting to send". A small sync icon in the app bar carries a pending-count badge (Power Apps), and a top banner reads "Offline · 2 logs waiting to send" (Oracle).
  - When sync completes, the chip changes to "✓ Logged" and the banner briefly reads "All logs sent" (SAP Fiori).
- **Accessibility:**
  - Contrast at least 4.5:1, which matters in sunlight; avoid HA-style pale greys for labels.
  - Text at least 16px in inputs, so iOS doesn't zoom.
  - Use `role=spinbutton` with `aria-valuenow` if the stepper is custom.

### Screen 4: Farm overview chart and summary tiles

**Summary tiles (Stripe, Tremor KPI card, Grafana stat, HA sensor card)**
- **Layout:** four tiles, 2×2 on phone and 4 across on laptop. Each is about 104px tall with 16px padding and a 12px radius.
- **Tiles:**
  1. **Birds alive:** "5,846", with "of 6,000 placed · 97.4%" below.
  2. **Deaths this week:** "14", with "▲ 8 vs last week" in red ink (colour only when the change is bad).
  3. **Feed this week:** "38 bags", with "normal for flock age" in grey.
  4. **Eggs this week (layers):** "84 crates", with "▼ 3% vs last week".
- **Tile anatomy:** a 13px grey label, a 30px semibold tabular-figure value and a 13px comparison line. On laptop, add a bottom-edge area sparkline about 28px tall (HA sensor card style). On phone, drop it (Grafana).
- **Tap behaviour:** tapping a tile filters or scrolls the chart to that metric.

**The flock chart ("Birds alive")**
- **Title sentence** (Apple), at 17px/600: "5,846 birds alive. 154 died since placement (2.6%)". Under it, a 13px grey line: "Normal for day 23: up to 3%".
- **Controls:** "Whole flock | 30 days | 7 days", plus a "Compare: last flock" toggle (Stripe, HA energy compare banner: "You are comparing … with …").
- **Main panel (about 220px tall on phone, 320px on laptop)**, in the Linear burn-up style:
  - A **flat grey line for birds placed** (6,000).
  - A **step line in `--h-green`** (2px) for birds alive, as a step because counts change once per day.
  - The **area between the two lines shaded pale red** (`--h-red` at about 12%), labelled at the right edge "154 lost".
  - A **dashed grey breed-standard line** for expected birds alive by day.
  - A vertical "Today" line, and a dotted vertical line at the planned sale day.
  - Mark clearly that the **y-axis is zoomed** (for example 5,500–6,050, with the bottom tick labelled "5,500"). Otherwise 2.6% mortality would be invisible. The red gap and the label carry the actual magnitude.
- **Daily deaths strip (aligned below, about 64px tall):**
  - Bars from 0, one per day, on the same x-axis as the main panel.
  - Red-ink bars for days above normal and grey for normal days.
  - This gives the precise daily signal while the main panel gives the cumulative story.
- **Event markers** (Grafana): small icons on the x-axis with vertical hairlines, for vaccination 💉, feed change, heat wave (shaded region) and power cut. Tapping one shows its note.
- **Per-house breakdown** under the chart: rows of "House B · 1,940 alive · 52 lost (2.6%)", each with a 60×20px mini line (Apple static platter, no axes). Tapping a row opens that house. Sort by the highest loss %.
- **Interaction:** a crosshair with a tooltip ("Day 17 · 5,880 alive · 4 died"). Touch targets cover the full chart height. Keyboard arrows step through days on laptop.

---

## Part C: Reference images saved (internal reference only)

Folder: `/tmp/claude-0/s/325641550331/scratchpad/visual-refs/`. The scratchpad is temporary, so copy the images somewhere durable if you need them later. I didn't put them in the repo because of the licence terms.

| File | What it shows | Source URL | Licence / ownership |
|---|---|---|---|
| `ha-tile-card-tap-action.webp` | HA tile cards: tinted icon wells, name/state, bottom-aligned "− 21.5 °C +" stepper feature (Screens 1, 3) | https://raw.githubusercontent.com/home-assistant/home-assistant.io/current/source/images/dashboards/tile_card_tap_action.webp | home-assistant.io docs, © Home Assistant / Open Home Foundation contributors, CC BY-NC-SA 4.0 |
| `ha-sections-view-example-dashboard.png` | HA Sections view on desktop: titled sections, 2-col tile grids, sensor card with sparkline (Screen 1) | https://raw.githubusercontent.com/home-assistant/home-assistant.io/current/source/images/blog/2024-03-dashboard-chapter-1/sections-example-dashboard.png | same, CC BY-NC-SA 4.0 |
| `ha-sections-responsive-phone-tablet-desktop.png` | Same dashboard on phone, tablet and desktop; columns inside sections preserved (Screen 1 responsive) | https://raw.githubusercontent.com/home-assistant/home-assistant.io/current/source/images/blog/2024-03-dashboard-chapter-1/sections-responsive-design.png | same, CC BY-NC-SA 4.0 |
| `ha-sensor-card-sparkline.png` | Sensor card: title, big value plus unit, full-bleed amber area sparkline (Screens 1, 4 tiles) | https://raw.githubusercontent.com/home-assistant/home-assistant.io/current/source/images/dashboards/sensor.png | same, CC BY-NC-SA 4.0 |
| `ha-history-graph-card.png` | State timeline bars (on/off segments) with a time axis (Screen 2 camera-flag timeline) | https://raw.githubusercontent.com/home-assistant/home-assistant.io/current/source/images/dashboards/history_graph.png | same, CC BY-NC-SA 4.0 |
| `ha-more-info-dialog-big-control.png` | More-info dialogs: one huge centred control, name plus state, header icons (Screen 3 scale) | https://raw.githubusercontent.com/home-assistant/home-assistant.io/current/source/images/blog/2023-03/new-light-switch-more-info-dialog.png | same, CC BY-NC-SA 4.0 |
| `tremor-github-banner-kpi-charts.png` | Tremor KPI card, area chart, 60-day Tracker strip with status pill, YoY comparison card (Screens 2, 4) | https://raw.githubusercontent.com/tremorlabs/tremor/main/public/images/github-banner.png | Tremor Labs; the repo code is Apache-2.0, but the banner is a project brand asset, so treat it as © Tremor Labs, reference only |

No screenshots of Apple, Oura, WHOOP, Google, Vercel, Samsara, Stripe, Linear, Grafana or farm products were downloadable, because their hosts are blocked. To view them, use Mobbin (Apple Health, Oura, WHOOP, Google Home, Strava) or the vendor URLs above in a normal browser.

## Gaps and next steps

- **Verify the [FAMILIAR] visual details** (Apple Health card anatomy, WHOOP dials, Stripe comparison line, Linear graph colours) against Mobbin or Page Flows before quoting exact sizes.
- **No independent usability evidence** was found for Herdwatch or AgriWebb quick-record designs, or for SKOV's traffic-light colours. Their claims are vendor marketing.
- **Field-test the Screen 3 sheet with Ghanaian farm workers before building it out.** Test glove- or wet-hand use, reading in sunlight, whether "bags (50 kg)" and "crates (30)" match how they actually count, and Twi labels. This matters more than any of the examples above.
