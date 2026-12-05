# How commercial poultry controllers, farm-management software and farm apps display per-house production metrics

**Method note (read first):** In this session, every page fetch failed: WebFetch could not resolve any host (apps.apple.com, skov.com, munters.com, diversifiedag.com, help.aviapp.huvepharma.com, aqinac.com), and curl had no outbound network. Everything below comes from search-engine result summaries of the cited pages: vendor product pages, PDF user manuals indexed by the search engine, and app-store listings. **I viewed no screenshots.** If a finding says "manual", the search summary quoted that manual's text. If it says "marketing", only product or marketing copy was available. To fill the gaps, the most useful next step is to allow these hosts and read the PDF manuals listed under "Sources to open next" at the end of the Gaps sections. They are the Rotem One/Platinum Touch manual, the Platinum Pro manual, the RotemNET and CommBox manuals, the Lumina 47 manual, the ViperTouch brochures and Aviapp help.

---

## 1. Overview of all houses: tiles/cards, table/grid, or map? Which metrics, and how is an off-target house flagged?

### Takeaway
Controller vendors expose a multi-house "survey" or "comparison" screen. The documentation calls it a **summary or comparison of houses** and describes it as text, not as a card or grid layout. From that screen you click into one house. Cloud platforms (SKOV FarmOnline+, Hotraco iHotraco, Fancom iFarming, BigFarmNet) separate a **farm/multi-farm survey level** from a **house-level "board"**. They highlight off-target houses mainly through **alarms/early warnings and comparison against genetic standards or other houses**. Small-farm apps show a **farm dashboard with totals across flocks or houses** (eggs, deaths, feed) and drill into each flock or batch. I could not confirm from documentation whether any product uses cards or a table for the overview.

### Cited Findings
**Munters / Rotem (CommBox Plus, Communicator 2.0, RotemNet Web)**
- Munters' CommBox Plus manual describes a **"Comparison" screen**: "Click Comparison to view a summary of houses' activity". It is shown as "Comparison Houses" (Figure 55), and you click through from it to a single house's controls. Version 4.7.2.X adds **Total Water Per Hour** to this comparison. — [Munters CommBox Plus manual](https://www.munters.com/globalassets/inriver/manual/comm-box-en-v4.6.0.35-r2.0-117597-nro.pdf)
- Communicator 2.0 manual: after login a screen appears, and you "Click on House # to go to the Platinum Touch functions". This is a house-picker pattern, overview then house. — [Munters Communicator 2.0 manual](https://www.munters.com/globalassets/inriver/manual/communicator-2-en-v4.7.3.17-r2.4-116641-mur-b.pdf); [ManualsLib p.27 RotemNet Web](https://www.manualslib.com/manual/1897856/Munters-Communicator-2-0.html?page=27)
- A dealer page (Britt Technical Services) says the older RotemNet main screen "displays all houses / barns on a single screen". This is a dealer description, not Munters' own documentation, and possibly an outdated version. — [Britt Tech Rotem communications](http://www.britt-tech.com/rotemsolutions/communications.html)
- Access is organized in "groups", which the manuals call the virtual device used to manage your farms. A group manager sets which farms each user sees. — [RotemNET 4.22.02 manual](https://s3-ap-southeast-2.amazonaws.com/wh1.thewebconsole.com/wh/4926/images/RotemNet-user-manual_0.pdf)

**SKOV (FarmOnline+, FarmOnline Explorer)**
- FarmOnline+ has a **"Survey" module** that presents climate and production data **at farm level and across farms**, and a **"Boards" module**, a house-level dashboard showing climate and production data for each house or section. — [SKOV FarmOnline+ apps](https://www.skov.com/en/products/farmonline-apps/); [SKOV poultry simple farm management](https://www.skov.com/en/products/farmonline-apps/poultry-simple-farm-management/)
- In the older FarmOnline Explorer app, the **Survey view** "provides a quick overview of the current status of alarms and key values". — [FarmOnline Explorer, App Store](https://apps.apple.com/us/app/farmonline-explorer/id579500995); [AppAdvice](https://appadvice.com/app/farmonline-explorer/579500995)
- Typical productivity figures available are **FCR, PEF (production efficiency factor), water and feed ratio, mortality and weight**, but only if the climate/production controller supplies the data. — [SKOV FarmOnline+ apps](https://www.skov.com/en/products/farmonline-apps/)
- SKOV's **"Trend Warnings"** app continuously monitors broilers' feed and water intake to flag deviations quickly. This is how an off-trend house is surfaced. — [SKOV farm management poultry](https://www.skov.com/en/farm-management/poultry/)
- FarmOnline+ is licensed per house or section. — [SKOV FarmOnline+ apps](https://www.skov.com/en/products/farmonline-apps/)

**Hotraco (iHotraco Farm Manager, Fortica, Fortus)**
- iHotraco Farm Manager lets you "oversee all your barns simultaneously or zoom in on one specifically" (marketing). — [iHotraco Farm Manager](https://www.hotraco-agri.com/en/poultry-solutions/ihotraco-farm-manager/)
- It supports benchmarking "against industry standards (i.e. genetic curves) or between barns and farms". It has separate **Feed/water, Climate and Analysis dashboards** and an **early warning system** (marketing). — [iHotraco Farm Manager](https://www.hotraco-agri.com/en/poultry-solutions/ihotraco-farm-manager/)
- The Fortica controller dashboard is user-configurable ("configure his dashboard however he likes"). In Fortus Farm Management, users choose which data matter and what to compare. — [Hotraco Fortica](https://www.hotraco-agri.com/en/poultry-solutions/fortica-automation-system/); [Hotraco Fortus](https://www.hotraco-agri.com/en/poultry-solutions/fortus-farm-management/)

**Big Dutchman (BigFarmNet)**
- BigFarmNet Manager compares "several batches ... with each other or reference values concerning feed and water consumption or daily weight gains or losses". — [Big Dutchman USA ViperTouch brochure](https://www.bigdutchmanusa.com/wp-content/uploads/2021/02/ViperTouch_en.pdf)
- BigFarmNet brochure: it records daily weight gains, feed conversion, feed and water consumption, losses (mortality) and climate data, and says "house and reference comparisons help you take the correct decisions". — [BigFarmNet Poultry brochure (BD USA)](https://www.bigdutchmanusa.com/wp-content/uploads/2018/08/BigFarmNet-Poultry_Eng.pdf)
- BigFarmNet Poultry iOS app listing: "it is possible to retrieve the developing of several key figures, for an adjustable time period and to compare these as a **curve or in a table**". — [BigFarmNet Poultry, App Store](https://apps.apple.com/us/app/id638192609)

**Maximus**
- MAXIMUS software "provides an overview of your production to keep track of important information such as feed and water consumption, bird weight, egg production, bird performance records". Broiler reporting covers **mortality rate, bird weight, water consumption, feed consumption** (marketing). — [MAXIMUS poultry software features](https://www.maximus-solution.com/en/solutions/poultry-management/poultry-software-features/)

**Cloud/benchmarking platforms**
- Huvepharma **Aviapp** has an "Averages dashboard" with mortality, average daily gain (ADG) and FCR dashboards that can be **filtered by bird age**. It benchmarks against industry standards. For layers it uses an expected value that adjusts for region, age and season. — [Aviapp help: Averages dashboard](https://help.aviapp.huvepharma.com/en/co_flock_card_average.html); [Huvepharma: importance of monitoring broiler flock health](https://www.huvepharma.com/news/article/the-importance-of-monitoring-broiler-flock-health/); [Poultry Producer on Aviapp layers](https://poultryproducer.com/aviapp-now-ready-to-provide-data-driven-insights-to-the-layer-industry/)
- Munters points broiler users to **Amino (MTech Systems)** to "track broiler production operations, weight gain, and FCR **by house**". — [Munters broilers page](https://munters.com/en/industries/food-and-agriculture/poultry/broilers)
- **PoultraIQ Daily** (daily house log) compares each day's metrics with the rolling mean and standard deviation of the prior 7 days for that house and flock, and flags outliers. — [PoultraIQ Daily](https://poultraiq.com/daily/)

**Small-farm apps (Africa and general)**
- **Kukufarm** (Google Play): flock records of collected eggs, expenses and removed birds, viewable by **day / week / month / all time**. Includes a **farm dashboard** for flock performance and upcoming treatments. — [Kukufarm, Google Play](https://play.google.com/store/apps/details?id=com.kuku.farm.kukufarm)
- **e-Poultry (Kenya)**: logs daily feed, mortality, egg collection and vaccines **per batch and per house**, offline-first. The dashboard covers feed conversion, daily mortality and egg production **across houses** (marketing). — [e-Poultry](https://www.e-poultry.com/)
- **ChickinApp (Nigeria)**: mortality rates, feed consumption and profitability "per batch, per house, per site" (marketing). — [Chickin](https://www.chickinapp.com/)
- **Shira (Kenya)**: poultry module with egg collection, **mortality alerts** and broiler FCR per batch. Offline sync. — [Shira](https://shira.farm/)
- **FarmMate (East Africa)**: poultry reports list **birds, eggs, lay %, deaths and feed per bird**. Kiswahili support, offline. — [FarmMate](https://farmmate.app/)
- **NaijaPoultryHub (Nigeria)**: bird counts update automatically when mortality is recorded. — [NaijaPoultryHub](https://mypoultryhub.com/)
- **PoultryPro (Nigeria)**: one dashboard for production, feed, health, mortality and finance. — [PoultryPro](https://poultrypro.life/)

### Inferences
- The recurring structure in controller and cloud products is three levels: **multi-farm/farm survey, then house board, then history/curves**. The house picker is the entry point (Rotem "Click on House #", SKOV Survey then Boards, Hotraco "oversee all barns ... or zoom in on one").
- Munters calls the overview "Comparison" and later added a cross-house metric (total water per hour) to it. This suggests the overview is meant for **side-by-side comparison of the same metrics across houses**, which fits a **table or grid with one row per house**. That is an inference: I could not confirm the visual layout.
- In the products found, off-target houses are flagged through **alarms and trend warnings** (SKOV Trend Warnings on feed and water, Hotraco early warning, Shira mortality alerts) and through comparison with **genetic or reference curves** or other houses. No source described a specific colour code or deviation-% column on the overview.
- The metric set that appears consistently across vendors for broilers is **weight (and daily gain), mortality/losses, feed, water, the water:feed ratio, FCR, PEF and climate (temperature)**. For small-farm and layer apps it is **birds alive, eggs, lay %, deaths, feed and feed per bird**.

### Gaps
- No screenshot or manual text confirmed whether any overview uses **cards versus table rows**, the **column order**, or a **farm map**. The CommBox "Comparison Houses" figure (Figure 55) and the RotemNET manual would answer this but could not be opened.
- No source confirmed the **colour coding** used for off-target houses on overviews.
- I found nothing on overview screens for Fancom iFarming/Farm Manager, Agrologic, Stienen, Vencomatic, Porphyrio, Farmbrite or Herdy. Searches for Agrologic and Stienen returned unrelated products.

---

## 2. House detail: top KPIs, comparison to target, daily history tables, trend charts, flock-age (day N) display

### Takeaway
Controller documentation shows that the house screen centres on the **current growth day number**, **current average bird weight** and **daily gain**, plus climate. Weight is compared with a **theoretical/target weight from a configurable growth curve** for that day: in Fancom it is entered as bending points, in Rotem as a "Bird Curve". History is shown as **curves over last day / last week / whole batch / custom range** (SKOV) and as **curve or table views** (BigFarmNet). Comparison with **previous batches** is a standard feature (SKOV, BigFarmNet). No source described deviation-% badges or coloured arrows. The documentation describes the comparison as **side-by-side "actual vs theoretical" values and curve overlays**.

### Cited Findings
**Fancom Lumina (controllers and weighing)**
- Lumina 47 (bird-weighing computer) readouts: the **current day number**, the **current animal weight**, and **growth, the daily weight increase per animal**, recalculated hourly. — [Fancom Lumina 47 manual, ManualsLib](https://www.manualslib.com/manual/2073618/Fancom-Lumina-47.html)
- Lumina 47 history shows the **"theoretical animal weight for that day (or week), calculated from the curve"** next to the actual weight. — [Fancom Lumina 47 manual](https://www.manualslib.com/manual/2073618/Fancom-Lumina-47.html)
- The growth curve is set as **up to 24 bending points**, each a day or week number with a theoretical weight. — [Fancom Lumina 47 manual](https://www.manualslib.com/manual/2073618/Fancom-Lumina-47.html)
- In Lumina climate controllers, **day number 0** means no curve control and **day ≥1** means control follows the curve. The day number therefore drives curve lookups, and day 1 is the first curve day. — [Lumina 17 manual (Scribd)](https://www.scribd.com/document/413413783/Lumina-17-A2-User-GB); [Lumina 20/21 Touch manual](https://pigtek.net/wp-content/uploads/manuals/all/5911626.pdf)
- Lumina 38: "The curve only indicates the theoretical amount required and is used as a reference. The computer calculates the required amount per day using the curve." These controllers can dose feed and water and register consumption. — [Lumina 38 manual](https://manualzz.com/doc/6630927/lumina-38---lumina-38-touch---f38)
- Fancom's eYeGrow (pigs) cloud shows average weight, daily growth, uniformity and number of measurements, plus expected delivery dates (marketing). This is the pig analogue of iFarming weight displays. — [Fancom eYeGrow news](https://fancom.com/news/significant-upgrade-for-eyegrow-weight-monitor); [Fancom eYeGrow manual-correction news](https://www.fancom.com/news/new-in-fancom-eyegrow-manual-weight-correction-for-even-greater-accuracy)

**Munters / Rotem controllers**
- Platinum Touch / Rotem One main screen includes an **average bird weight graph** summarizing flock weight over the growth cycle. "Click on it to go to Bird Weight History." — [Platinum Touch/Rotem One user manual](https://www.diversifiedag.com/wp-content/uploads/Rotem-One-user-manual.pdf); [alt copy](https://s3-ap-southeast-2.amazonaws.com/wh1.thewebconsole.com/wh/4926/images/platinum-one.pdf)
- The **growth day** is set by the user ("Day: Set growth day"), and the **Bird Curve** under System > Bird Curve defines growth days and target weights. — [Platinum Touch/Rotem One user manual](https://www.diversifiedag.com/wp-content/uploads/Rotem-One-user-manual.pdf)
- **Daily gain** = current average weight minus the previous day's average. It is computed from all scales and not shown per individual scale. — [Platinum Touch/Rotem One manual, Spanish edition](https://www.munters.com/globalassets/inriver/manual/platinum-touch-rotem-one-user-es-r1.9-v724-116664.pdf)
- A product listing says the Platinum Touch sample main screen shows **barn temperature, ventilation, bird weight, mortality, alarms and feed** (third-party listing). — [Agriculture XPRT: Rotem Platinum Touch](https://www.agriculture-xprt.com/products/rotem-platinum-touch-controller-645458)
- Platinum Plus main screen has five parts, with individual **sensor readings in the upper left**. **Bird inventory is maintained on a separate screen**, not on the main screen. — [Rotem Platinum Plus manual, ManualsLib](https://www.manualslib.com/manual/1249863/Rotem-Platinum-Plus.html)
- Platinum Pro / Rotem Pro (layer-capable) main screen shows the **current day's total egg count**. It also keeps a Table of Events. — [Platinum Pro/Rotem Pro manual](https://www.munters.com/globalassets/inriver/manual/platinum-pro-rotem-pro-user-stnd-r1.8-v624-117684-b.pdf)

**SKOV**
- FarmOnline+ key values are **displayed graphically and can be compared with other key values for current and previous batches**. — [SKOV FarmOnline+ apps](https://www.skov.com/en/products/farmonline-apps/)
- FarmOnline Explorer **History view**: curves for multiple key values **from the last day, last week, to the entire batch, or a custom date range**. — [FarmOnline Explorer, App Store](https://apps.apple.com/us/app/farmonline-explorer/id579500995)

**Big Dutchman**
- ViperTouch "records all the important data regarding **growth, feed and water consumption, and mortality**" for broilers, turkeys and ducks. "Relevant curve trends are displayed as graphs." The user can arrange settings and production control in the main menu (marketing brochures). — [ViperTouch poultry brochure](https://cdn.bigdutchman.com/fileadmin/content/poultry/products/en/Poultry-growing-poultry-house-management-ViperTouch-Poultry-Big-Dutchman-en.pdf); [ViperTouch BD USA 2021](https://www.bigdutchmanusa.com/wp-content/uploads/2021/02/ViperTouch_en.pdf)
- ViperTouch comes in Basic / Flex / Profi modes, so screens vary by configuration. — [ViperTouch brochure (BD USA 2017)](https://www.bigdutchmanusa.com/wp-content/uploads/2017/09/ViperTouch_Eng.pdf)
- Big Dutchman lists **growth curves** among the outputs of its smart scales. — [Big Dutchman smart scales](https://www.bigdutchman.com/en/news-stories/article/poultry-production-smart-scales/)

**Sensor/analytics platforms**
- **Quantitech (NeoPoultry robot)**: after each tour it reports temperature, humidity and bird weight with **mean and standard deviation by aisle and for the whole building**. At depopulation it gives **day-by-day curves for the full cycle**. The vendor notes that a high SD flags uneven areas even when the mean looks fine. — [Quantitech](https://www.quantiteck.com/)
- **Farm4AI**: flock uniformity plus **growth against a breed standard with a tolerance band**. — [Farm4AI platform](https://farm4ai.com/en/platform/)
- **Poultry Sense (MSD Animal Health)**: wireless sensors for bird weight, air pressure, humidity, temperature and CO2. A dashboard on phone, tablet or desktop splits the shed into **zones** to reveal cold or draughty spots (trade press). — [Poultry Network](https://poultry.network/msd-launches-poultry-sense-monitoring-technology-to-uk-market/); [Vet Times](https://www.vettimes.com/news/business/human-resources/real-time-monitoring-tech-aims-to-transform-poultry-sector)
- Huvepharma Aviapp tracks **mortality, daily weight gain and FCR**, plus house-management checklists (litter score, climate). — [Aviapp, Google Play](https://play.google.com/store/apps/details?id=com.huvepharma.aviapp); [Huvepharma article](https://www.huvepharma.com/news/article/the-importance-of-monitoring-broiler-flock-health/)

**Small-farm / record apps (flock detail)**
- **123POULTRY** (Google Play, Champrix): egg tracking includes **laying %**, feed tracking includes **feed per bird**, and mortality is shown as **dead and alive bird counts**. — [123POULTRY, Google Play](https://play.google.com/store/apps/details?id=com.champrix.poultry123)
- **Poultry Manager – Farm Log**: production charts, mortality rates, feed-consumption trends and summary reports for any date range, with CSV/PDF export (third-party listing). — [APKPure listing](https://apkpure.net/poultry-manager-farm-log/com.poultrymanager.farmlog)
- **My Poultry Manager** (Bivatec): egg production and feed usage, with a dashboard and reports on flock performance. — [Google Play](https://play.google.com/store/apps/details?id=com.bivatec.poultry_farmers_app)
- Open-source reference designs: one Next.js poultry system shows **population, daily-mortality and hen-day production charts per flock**, plus mortality/FCR/hen-day analytics and configurable alerts. — [hakimiomari/poultry-management-system](https://github.com/hakimiomari/poultry-management-system). Another shows egg production with **7/30/90-day charts** of laying % and cumulative production. — [jems-farm-manager](https://github.com/jmkkky/jems-farm-manager)
- **Poultry Suite Farm** (iOS): record mortalities and monitor weight changes. — [App Store](https://apps.apple.com/app/id6478778136)

### Inferences
- On a house detail page, the "hero" values in controller products are **day number (flock age)**, **average weight**, **daily gain** and climate readings. Mortality, feed and water are recorded and charted, but inventory and mortality entry sit on separate screens (Rotem Platinum Plus).
- Products express target comparison as **actual next to the theoretical value from a breed curve for the same day** (Fancom "theoretical animal weight for that day") and as **curve overlays** (Rotem bird-weight graph, which links to history, and SKOV current-vs-previous batch curves). For a web app, the natural design is "Actual 1,842 g / Target 1,900 g" with a chart that overlays the target curve. Deviation % is a reasonable addition, but I found no vendor source showing one.
- The standard time ranges are **last 24 h / last 7 days / whole batch / custom** (SKOV Explorer), and small apps use **day / week / month / all time** (Kukufarm) or **7/30/90 days**.
- Uniformity (CV or SD) is shown alongside average weight in weighing-focused products (Fancom eYeGrow, Quantitech, Farm4AI). A body-weight KPI should therefore carry uniformity next to it.
- Daily gain is defined as today's average minus yesterday's (Rotem). This gives a ready "vs yesterday" comparison for weight.

### Gaps
- I found no source describing **coloured arrows, deviation % or red/green formatting** of actual-vs-target values on any vendor's house screen.
- I found no description of a **daily history table layout** (column order) in any controller manual summary. The Rotem "Bird Weight History", Fancom Lumina 47 history and ViperTouch history pages would show this.
- I found nothing specific on Fancom iFarming / Farm Manager house detail screens, Big Dutchman Amacs, Maximus Live screens (searches returned only generic MAXIMUS marketing), Agrologic, Stienen, Vencomatic, Porphyrio, Farmbrite or Herdy.
- I could not confirm whether controller house screens show **water per bird or a water:feed ratio** on the main screen. SKOV lists the water:feed ratio as an available figure, and Rotem summaries did not mention water on the main screen.

---

## 3. Mobile versions: what do they show per house on a phone?

### Takeaway
Vendor mobile apps mirror the survey-then-house structure. SKOV's apps (FarmOnline Explorer, FarmOnline+) give a **survey of alarms plus key values** and **history curves** (day, week, batch, custom). BigFarmNet Poultry (iOS) gives **key-figure development as a curve or a table** over an adjustable period. Poultry Sense and other sensor platforms serve the same dashboard on phone, tablet and desktop. Small-farm apps are mobile-first and offline-first, with daily entry forms and a dashboard.

### Cited Findings
- FarmOnline Explorer (iOS/Android): a **Survey view** with current alarm status and key values, and a **History view** with curves for multiple key values over the last day, last week, whole batch or a custom range. — [App Store](https://apps.apple.com/us/app/farmonline-explorer/id579500995); [AppBrain](https://www.appbrain.com/app/farmonline-explorer/com.skov.fox); [APKPure](https://m.apkpure.com/farmonline-explorer/com.skov.fox)
- BigFarmNet Poultry app: retrieve the development of several key figures over an adjustable period and **compare as a curve or in a table**. — [App Store](https://apps.apple.com/us/app/id638192609)
- Munters' TrioAir app is cloud climate control (settings, profiles, devices) through a Munters ID account. It is focused on climate, not production numbers (marketing). — [Munters smart farming](https://munters.com/en/industries/food-and-agriculture/poultry/smart-farming)
- Fancom's Infinia Remote App lets users adjust settings from a phone (marketing). — [Fancom farm management software](https://fancom.com/farm-management-software)
- The Poultry Sense dashboard is usable on phones, tablets and desktops. — [Poultry Network](https://poultry.network/msd-launches-poultry-sense-monitoring-technology-to-uk-market/)
- African small-farm apps emphasise **offline entry with later sync** (e-Poultry, Shira, FarmMate) and local language (FarmMate supports Kiswahili). — [e-Poultry](https://www.e-poultry.com/); [Shira](https://shira.farm/); [FarmMate](https://farmmate.app/)

### Inferences
- On a phone, products show a **compact per-house summary (alarms plus a few key values)** and push trends to a separate history or curve view. A mobile house card would therefore hold about four to six numbers, such as day N, birds alive, today's mortality, water and feed, and temperature, with a status indicator. This is inferred from the "survey of alarms and key values" descriptions, not from screenshots.
- Offline-first data entry is a must-have for apps aimed at African smallholders.

### Gaps
- No app-store screenshot descriptions were available, because apps.apple.com and Google Play could not be fetched. I therefore cannot state the exact fields on any vendor's mobile house tile.
- "Munters Farm app" and "Maximus Live" mobile screens: I found no documentation in search results.

---

## 4. Published UX reviews, manuals and trade-press descriptions

### Takeaway
I found no independent UX review of these screens. The best primary material is the vendor PDF user manuals (Rotem/Munters, Fancom Lumina, Big Dutchman ViperTouch). Trade press covers features at a marketing level.

### Cited Findings
- Poultry World covers online performance tracking. It notes that per-bird water consumption is calculated automatically as an early indicator; the product named in the summary was unclear. — [Poultry World: Tracking poultry performance online](https://poultryworld.net/uk/tracking-poultry-performance-online)
- The Poultry Site argues that mortality is a lagging indicator. Water consumption, temperature, humidity, CO2 and ammonia shift days before mortality rises, so dashboards should surface those leading indicators. — [The Poultry Site](https://www.thepoultrysite.com/articles/poultry-mortality-is-a-lagging-indicator-what-should-poultry-producers-watch-instead)
- Hotraco launched a new Farm Manager and the Antares poultry controller (trade press). — [Poultry News](https://www.poultrynews.co.uk/news/hotraco-launches-new-farm-manager.html); [The Poultry Site](https://www.thepoultrysite.com/articles/hotraco-presents-new-poultry-controller-antares)
- Big Dutchman argues for data-driven management and uniformity (house comparisons). — [Big Dutchman: the power of uniformity](https://www.bigdutchman.com/en/news-stories/article/the-power-of-uniformity-in-poultry-growing/)

### Inferences
- The leading-indicator argument supports putting **water (and the water:feed ratio) and climate** next to mortality on both the overview and the detail screen, rather than leading with mortality alone.

### Gaps
- I found no UX review or usability study of poultry controller or farm-app screens.
- **Sources to open next** (likely to contain screenshots of overview and detail layouts):
  - [Platinum Touch/Rotem One manual](https://www.diversifiedag.com/wp-content/uploads/Rotem-One-user-manual.pdf): main screen, Bird Weight History.
  - [RotemNET manual](https://s3-ap-southeast-2.amazonaws.com/wh1.thewebconsole.com/wh/4926/images/RotemNet-user-manual_0.pdf): all-houses screen.
  - [CommBox Plus manual](https://www.munters.com/globalassets/inriver/manual/comm-box-en-v4.6.0.35-r2.0-117597-nro.pdf): Figure 55, Comparison Houses.
  - [Lumina 47 manual](https://www.manualslib.com/manual/2073618/Fancom-Lumina-47.html)
  - [ViperTouch poultry brochure](https://cdn.bigdutchman.com/fileadmin/content/poultry/products/en/Poultry-growing-poultry-house-management-ViperTouch-Poultry-Big-Dutchman-en.pdf)
  - [BigFarmNet Poultry brochure](https://www.bigdutchmanusa.com/wp-content/uploads/2018/08/BigFarmNet-Poultry_Eng.pdf)
  - [Aviapp Averages dashboard help](https://help.aviapp.huvepharma.com/en/co_flock_card_average.html)
  - [MAXIMUS solution PDF](https://rvavicole.aqinac.com/wp-content/uploads/sites/2/2025/09/The-MAXIMUS-Solution-Poultry.pdf)
  - App-store screenshot pages for FarmOnline Explorer, BigFarmNet Poultry, Kukufarm and 123POULTRY.
