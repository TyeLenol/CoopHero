# How commercial poultry/livestock monitoring products lay out per-house / per-site views

> Method note: these notes come from web searches (Dec 2026). Direct page fetches failed because the session's network policy blocked these hosts: munters.zendesk.com, skov.com, apps.apple.com, farm4ai.com and agralarm.com. So the findings rely on search-result extracts of vendor pages, brochures and app listings, not full reads, and no screenshots were inspected. Treat layout details as vendor descriptions. Where I infer a layout, it is marked as an inference.

## 1. Climate/house controller platforms: multi-house overview and single-house screen

### Takeaway
Controller platforms use a three-level hierarchy:
1. **All farms/sites**, with connectivity and alarm state.
2. **Farm overview**, with one row or tile per house that compares key parameters.
3. **Single house/controller**, with live climate, feed, water and weight values and history graphs.

Alarms are surfaced at every level and pushed to the phone. SKOV's "climate traffic light" per house is the clearest example of a status colour per house. Values compared across houses are typically temperature, humidity, water, feed, bird weight, mortality and flock day/age, benchmarked against a breed reference curve.

### Cited Findings
**Munters / Rotem TrioAir** (the current cloud app; it replaces the older RotemNet Web app)
- A recent TrioAir release ("TrioAir's New Look") added a home screen with an overview of all farms. It shows controller connectivity (connected/disconnected controllers across all farms) and a map of farm locations. — [Munters Zendesk: TrioAir's New Look](https://munters.zendesk.com/hc/en-us/articles/27460191875740-5-TrioAir-s-New-Look)
- Selecting a farm opens a **farm overview first, not a single device**, so the user sees the whole context before drilling down. — [Munters Zendesk: TrioAir's New Look](https://munters.zendesk.com/hc/en-us/articles/27460191875740-5-TrioAir-s-New-Look)
- The TrioAir Dashboard is where users "view farms and controllers, compare the farms' data, and access the alarms." — [Munters: Introduction to TrioAir](https://munters.zendesk.com/hc/en-us/articles/11932242407324)
- Munters' communication package lists these web features:
  - multi-farm control from one login
  - a user-customised dashboard
  - a display that compares the houses' main performance parameters

  — [Munters communication package PDF (2024)](https://munters.com/globalassets/digizuite/14717-en-communication-package-ps-en-202401pdf)
- Alerts arrive by voice call, SMS, email and push, and can be customised by farm, house or parameter. Cloud alarms cover:
  - power outage
  - internet or controller disconnection
  - environment out of range

  Alarm criteria are set on the controller; alarm *management* (who is notified and how) is set in TrioAir. — [Rotem TrioAir page](https://rotem.com/poultry/trio-air/); [Munters TrioAir campaign page](https://www.munters.com/en-us/campaign-pages/trioair/)
- TrioAir is sold on subscription plans. — [Munters TrioAir subscription plans](https://www.munters.com/en-ar/campaign-pages/trioair/)
- Rotem's September 2026 webinar covers real-time alarms, notifications and "simplified cellular connectivity" (relevant where there is no farm Wi-Fi). — [Rotem TrioAir Cloud webinar](https://rotem.com/webinar-rotem-trioair-cloud-features-for-smarter-farm-management/)
- App listing: [TrioAir on App Store](https://apps.apple.com/il/app/trioair/id1496325757). Legacy app: [RotemNet Web on App Store](https://apps.apple.com/us/app/rotemnet-web/id1157448274)
- Munters FarmSee (a camera and remote viewing add-on) has a product sheet: [farmsee PDF](https://www.munters.com/globalassets/inriver/resources/farmsee-ps-us-202301.18.pdf) (not read in full).

**SKOV FarmOnline+ / BlueControl**
- Dashboard: "graphical display of climate and production data per house or section." — [SKOV FarmOnline+ apps](https://www.skov.com/products/farmonline-apps/)
- Standard reference values exist for key indicators for all commercial breeds, and users can create their own references. This is a benchmark-vs-actual pattern. — [SKOV FarmOnline+ apps](https://skov.com/en/products/farmonline-apps); [SKOV production broiler](https://www.skov.com/products/farmonline-apps/production-broiler/)
- The "Simple Farm Management" poultry package offers "various essential values and **climate traffic light indicators**," and lets the user check or adjust climate from the mobile app. — [SKOV poultry farm management](https://www.skov.com/farm-management/poultry/)
- Houses without SKOV controllers can join through a sensor gateway, so the overview stays complete. — [SKOV FarmOnline+ apps](https://skov.com/en/products/farmonline-apps)
- Alarms from BlueControl and SKOV alarm systems are pushed to the mobile app. — [SKOV FarmOnline+ apps](https://www.skov.com/products/farmonline-apps/)
- Pricing is a subscription per house or section, valid for 12 months. — [SKOV FarmOnline+ apps](https://www.skov.com/products/farmonline-apps/)
- The legacy FarmOnline Explorer app has a "Survey" view (a list of houses with key values) that opens a more detailed view of key values. This is the list-then-drill-down pattern. — [FarmOnline Explorer App Store](https://apps.apple.com/app/id579500995); new app: [FarmOnline App Store](https://apps.apple.com/af/app/farmonline/id6478587519)
- Brochure: [FarmOnline for the farm manager (PDF)](https://web-assets.felleskjopet.no/productassets/a669132f-accf-43fb-af39-73a1b4025fd8/35958305_base-brosjyre-farmonline-for-the-farm-manager2.pdf)

**Big Dutchman BigFarmNet / ViperTouch**
- The system has three tiers:
  - ViperTouch touch-screen climate/production computer in the house, with Basic/Flex/Profi operating modes and more than 30 languages
  - BigFarmNet Manager PC software in the office
  - BigFarmNet app for phone and tablet

  — [ViperTouch brochure](https://cdn.bigdutchman.com/fileadmin/content/poultry/products/en/Poultry-growing-poultry-house-management-ViperTouch-Poultry-Big-Dutchman-en.pdf); [BigFarmNet Poultry brochure 2021](https://www.bigdutchmanusa.com/wp-content/uploads/2021/09/BigFarmNet-Poultry_en_8-2021.pdf)
- BigFarmNet Manager offers a "quick data overview, both as graphs and as lists," plus a detailed alarm log, history and analysis. Climate and production data can be shown for every house, with house-to-house and reference comparisons. Changes made in the app are recorded in central log files (an audit trail). — [BigFarmNet brochure](https://www.bigdutchmanusa.com/wp-content/uploads/2018/08/BigFarmNet-Poultry_Eng.pdf); [Big Dutchman USA BigFarmNet page](https://www.bigdutchmanusa.com/egg-production/products/environmental/controls-and-software/bigfarmnet/)
- App listing: [BigFarmNet Poultry App Store](https://apps.apple.com/us/app/-/id638192609)

**Fancom** (Lumina controllers, FarmManager, Infinia remote app)
- The Infinia remote app shows "the most important and current data on climate, feed and weighing computers" on a smartphone and allows settings changes. It requires the latest Lumina software. — [Fancom news: Infinia remote app](https://www.fancom.com/news/new-ease-of-use-with-fancom-infinia-remote-app)
- FarmManager (PC) gives "clear overviews per house and per farm," day and night, of all Fancom computers. — [Fancom FarmManager](https://old.fancom.com/farm-management-software); [FarmManager manual PDF](https://www.can-neth.com/wp-content/uploads/2020/10/FarmManager-Installer-GB.pdf)
- Fancom's positioning is management by exception: the dashboard only needs attention when sensors deviate from set values. — [Fancom time savings](https://www.fancom.com/about-fancom/time-savings)
- The Lumina 71 manual has a dedicated "Alarm Overview" screen that lists active alarms. — [Manualslib Lumina 71 p.52](https://www.manualslib.com/manual/2967809/Fancom-Lumina-71.html?page=52)
- I found no source for a product named "Fancom Connect" or "iSense". These may be older or misremembered names.

**Hotraco (Fortica / Fortus)**
- The Fortica MAX screen shows "only the most relevant information at that moment." An optional module sends alarms and warnings to a smartphone, tablet or smartwatch. — [Hotraco Fortica MAX](https://www.hotraco-agri.com/en/poultry-solutions/fortica-max/)
- Fortus Farm Management has an **Overview level that shows presentations and alarms per location**, aimed at multi-site operators. — [Hotraco Fortus news](https://www.hotraco-agri.com/en/news-events/fortus-farm-management-suitable-for-complete-poultry-market/)

**Maximus**
- One controller manages the whole house (temperature, ventilation, lights, water, feeding). It sends alarms on anomalies, for example excessive water consumption or fire prevention. Marketing images show a barn overview on an iPad, but the layout is not described. — [Maximus poultry management](https://www.maximus-solution.com/en/solutions/poultry-management/); [Maximus controller features](https://www.maximus-solution.com/en/solutions/poultry-management/poultry-controller-features/)

### Inferences
- The shared hierarchy is **site → house list/tiles → house detail**. Munters made it explicit that tapping a farm opens a farm overview first.
- Status is shown as:
  - a traffic-light colour per house (SKOV)
  - a connected/disconnected indicator per controller (TrioAir)
  - an alarm count or list per location (Hotraco Fortus, Fancom)
- **Connectivity status is a first-class house status** in every cloud product. It matters for CoopHero: a camera that is offline should look different from a house that is "OK".
- House-detail screens pair current values with a breed/age reference curve (SKOV, BigFarmNet). For CoopHero, the equivalent is "today's activity vs this house's normal for this flock age."

### Gaps
- I could not open screenshots or app store pages (host blocked). Exact tile contents, such as which values appear on a TrioAir house tile, are unverified.
- I found nothing on Vencomatic or Agrologic multi-house screens.
- I found no "Fancom iSense" or "Fancom Connect" source.

## 2. Camera/AI products: how behaviour and welfare insights, heat maps, activity indices and alerts are presented

### Takeaway
Camera/AI poultry products reduce video to a few per-house indices (activity, distribution/occupation, estimated weight) shown as trend lines, plus spatial maps and event alerts that someone must acknowledge. They rarely show raw video as the main view.

### Cited Findings
- **Fancom eYeNamic** (ceiling cameras)
  - **Activity index:** the percentage of moved pixels per frame, computed every 2 minutes. — [EAAP 2019, Giersberg](https://docs.eaap.org/2019/theater/37/1145_Giersberg.pdf)
  - **Distribution index:** the image is divided into cells of about 1×1 m, and the index measures how evenly birds are spread. — [Flemish poultry research brochure (PDF)](https://lv.vlaanderen.be/sites/default/files/attachments/brochure_gezondheidsmonitoring_beelttechnologie_bij_vleeskuikens_0.pdf)
  - An "occupation" index also exists. Deviations in activity and distribution have been proposed as early-warning signals. — [KU Leuven study](https://lirias.kuleuven.be/retrieve/546170)
  - Fancom frames the outputs as indicators of animal welfare. — [Poultry World: the new eYeNamic](https://www.poultryworld.net/poultry/the-new-eyenamic-from-fancom/); [Feed Strategy product listing](https://www.feedstrategy.com/home/product/15489477/fancom-eyenamic-behavior-monitor)
- **Cargill Birdoo** (built by Knex)
  - A shoe-box-sized 3D camera hangs about 4 ft above the floor.
  - A cloud platform shows current body weights and predicted growth/distribution curves out to harvest, for farmers, technical staff and nutritionists.
  - Cargill claims more than 95% weight accuracy (vendor claim).

  — [Cargill 2022 press release](https://cargill.com/2022/cargill-expands-portfolio-innovations-for-poultry-producers); [The Poultry Site](https://www.thepoultrysite.com/news/2022/01/cargill-adds-two-ai-driven-innovations-to-portfolio); [Feed Navigator](https://feednavigator.com/Article/2022/01/12/Cargill-leveraging-AI-tools-to-optimize-broiler-production)
- **Faromatics ChickenBoy** (now distributed by Big Dutchman)
  - A ceiling-rail robot that monitors birds, litter, air quality and equipment.
  - Data goes to a cloud platform with user-defined alarms by email and text.
  - A **map of the house shows where dead birds are located**.

  — [CompassList on ChickenBoy](https://www.compasslist.com/insights/faromatics-chickenboy-robot-brings-smart-analytics-to-poultry-farming); [Big Dutchman ChickenBoy PDF](https://cdn.bigdutchman.com/fileadmin/content/poultry/products/en/Poultry-growing-ChickenBoy-Big-Dutchman-en.pdf)
- **Farm4AI**
  - Broiler-house AI monitoring that "observes and alerts." It does not control ventilation or feeders; those stay with the climate controller.
  - Alerts go via **Telegram** and email.
  - **"Every alert stays open until a person records that they've dealt with it"**: alerts carry a mandatory acknowledgement/resolution state.
  - Platform modules: weighing, welfare, predictive and a vet module.

  — [Farm4AI](https://farm4ai.com/en/); [Farm4AI platform](https://farm4ai.com/en/platform/); [Farm4AI for farmers](https://farm4ai.com/en/for-farmers/)
- **VetVise**
  - ML early-warning built on 2D camera data for broilers and pigs, with a dashboard and automated alerts for health, behaviour and barn conditions.
  - The BroilerNet report says it tracks bird distribution and activity.

  — [VetVise](https://www.vetvise.com/en); [AgTecher on VetVise](https://agtecher.com/en/software/vetvise-ai-monitoring/); [BroilerNet AI welfare factsheet](https://broilernet.eu/wp-content/uploads/2025/03/AW2_c1_3-Artificial-intelligence-to-enhance-broiler-welfare-EN-def.pdf); [BroilerNet thematic report 2025](https://broilernet.eu/wp-content/uploads/2025/05/Thematic_Report_WP3_2nd_cycle.pdf)
- **Tibot Spoutnic / Spoutnic NAV** is a robot that roams the house to stimulate bird movement. I found no welfare-alert dashboard. — [AgFunderNews](https://agfundernews.com/french-poultry-tech-startup-tibot-technologies-raises-e3m-seed-round-for-health-boosting-robot)
- **"PoultrySense"** in search results is an open-source GitHub project, not a commercial product:
  - YOLO11n chicken detection
  - Twilio SMS alerts with a 15-minute cooldown
  - ESP32 DHT22 temperature and humidity sensor

  The cooldown is a useful pattern against alert spam. — [GitHub PoultrySense](https://github.com/BlueShewakram/PoultrySense-Andriod-Studio-)
- A University of Georgia camera system offers weight prediction and abnormality alerts for flock welfare. — [UGA precision poultry](https://site.caes.uga.edu/precisionpoultry/?p=181); [WATTAgNet Poultry Tech Summit](https://www.wattagnet.com/broilers-turkeys/broilers/article/15534788/3-live-production-innovations-from-poultry-tech-summit)

### Inferences
- The house detail should centre on **index trend charts**:
  - activity vs expected
  - distribution/huddling
  - feeder occupancy

  They should be paired with a **spatial floor map** (ChickenBoy dead-bird map, eYeNamic cell grid). This fits CoopHero's flags: huddling equals a distribution anomaly, and low feeding equals feeder-zone occupancy.
- An explicit alert lifecycle (open → acknowledged → resolved by a named person, as in Farm4AI) plus a cooldown (PoultrySense) are proven patterns.
- Messaging-app delivery (Telegram) and SMS are used by the newer, cheaper entrants. WhatsApp/SMS would be the Ghana analogue.

### Gaps
- I found no public screenshots describing the exact eYeNamic or Birdoo dashboard UI.
- I found nothing on Chicken Guard, OptiFarm (only a name in a caption), SenseHub Poultry or Poultrix.

## 3. Alarm systems: how they show alarm state and escalate

### Takeaway
Dedicated farm alarm systems (Agralarm/Agralink, Sensaphone) focus on **reliability and escalation**:
- They escalate from SMS to automated voice call.
- Call lists are ordered per location or house.
- They monitor the alarm unit's own connection.

The dashboard is secondary to making sure a human acknowledges the alarm.

### Cited Findings
- **Agralink app** lets users:
  - tailor call lists
  - manage notification recipients
  - adjust SMS and voice alerts
  - set "who gets notified and when, with flexible contact scheduling"

  — [Agralink App Store](https://apps.apple.com/us/app/agralink/id6476698235); [Google Play](https://play.google.com/store/apps/details?id=com.app.agralink&hl=en_US); [Agralarm: custom call list article](https://agralarm.com/articles/agralink-expands-platform-with-water-meter-monitoring-custom-call-list-and-smarter-sensor-capabilities)
- The system decides whether to escalate from SMS to an automated voice call. Call lists set who is notified and in what order, for one house or several. Different sequences can be assigned per location or team. — [Agralarm swine heat stress article](https://agralarm.com/articles/preventing-heat-stress-losses-in-swine-barns); [Agralarm broiler/layer article](https://agralarm.com/articles/how-agralink-keeps-your-broilers-layers-and-breeders-safe-around-the-clock); [Agralarm dashboard](https://agralarm.com/dashboard)
- The AgraLink Backup Module works with Sensaphone and other alarm units. It backs up the alarm in case of failure and supervises the phone connection. — [Agralarm llms.txt](https://agralarm.com/llms.txt) (vendor)
- Rotem's manual warns that adequate backup and alarm systems are required because failures can cause serious harm in livestock houses. — [Rotem user manual PDF](https://static1.squarespace.com/static/53fc166de4b0dbe9d9a34bba/t/5401ef0ee4b04db10d1b0285/1409412878079/P+PJ+USER(Standard+3.0).pdf)

### Inferences
- "System health" (camera offline, no frames, power lost) should raise an alarm in its own right, not just fail silently.
- Escalation order (owner → farm hand → neighbour) and channel escalation (push → SMS → call) are standard expectations.

### Gaps
- I found no details on escalation timings or retry counts.
- Stockwatch and Sensaphone's own UIs were not found.

## 4. Dairy/pig equivalents: "animals needing attention" lists

### Takeaway
Dairy collar/ear-tag systems lead with **prioritised attention lists and report tiles**, not raw data:
- "Animals to check"
- "Urgent attention"
- Health Index
- Distress alerts

Pen-level pig systems use a warning icon on pens whose behaviour deviates from normal. This is the closest analogue to a "house needing attention" view.

### Cited Findings
- **SenseHub Dairy** (MSD/Allflex) provides:
  - a Health Report that flags cows by a Health Index (rumination, activity and other behaviours)
  - an "Animals to Inspect" report
  - an Early Fresh Cows report covering days 0–30 after calving
  - Animal Distress alerts on sharp changes in rumination or eating

  Reports are available in the SenseHub app. — [SenseHub NZ reports](https://www.sensehub.co.nz/monitoring/reports/); [SenseHub Dairy NA PDF](https://www.allflex.global/na/wp-content/uploads/sites/7/2021/05/SenseHub-Dairy-NA.pdf); [MSD SenseHub PDF](https://www.msd-animal-health-hub.co.uk/sites/default/files/sensehub_dairy.pdf)
- **Nedap Livestock** support docs describe:
  - a herd dashboard with an "Animals to check" tile (behaviour changes indicating possible health issues)
  - an **"Urgent attention"** tile that appears "when inactive behavior continues for too long" (directly analogous to CoopHero's "birds not moving")
  - a warning icon on groups/pens whose behaviour deviates

  — [Nedap: Understand the Dashboard](https://support.lm-nedap.com/en/support/solutions/articles/201000126903-understand-the-dashboard); [Nedap: Herd Dashboard](https://support.lm-nedap.com/en/support/solutions/articles/201000117025-understand-the-herd-dashboard); [Nedap: Animals to check attention](https://support.lm-nedap.com/en/support/solutions/articles/201000125959-handle-animals-with-an-animals-to-check-attention); [Nedap: daily behaviour](https://support.lm-nedap.com/en/support/solutions/articles/201000117034-monitor-daily-behavior-of-the-herd)
- **Nedap pig feeding stations** let the farmer view pen behaviour remotely via camera, and flag sows that miss feeds or leave feed. — [The Pig Site](https://www.thepigsite.com/articles/feeding-and-managing-pig-herds-automatically)
- **CowManager** added calving alerts to help prioritise cows needing attention. — [Feedstuffs](https://feedstuffs.com/dairy/cowmanager-adds-calving-alerts-to-enhance-transition-cow-monitoring)
- **Connecterra Ida** is an AI layer that gives recommendations and suggested actions rather than raw numbers. This is from a secondary listing only. — [Mindsprint overview](https://www.mindsprint.com/resources/blogs/livestock-health-monitoring-software)

### Inferences
- Splitting into two tiers works well for CoopHero's Houses page: "Urgent attention" (birds not moving, prolonged inactivity) vs "To check" (low activity, low feeding, huddling trend).
- Each flag should state the evidence (which index deviated, by how much, since when) and offer a suggested action.

### Gaps
- No pig-specific camera product UI was confirmed (Peek and others returned nothing).

## 5. Common patterns, differences, farmer praise/criticism, and low-cost/low-connectivity notes

### Takeaway
Common patterns:
- a hierarchy (all sites → houses → house)
- management by exception (only deviations need attention)
- benchmarking against breed or own reference curves
- push/SMS/voice alarms with configurable recipients
- connectivity status shown as a status

The most visible farmer complaints are about **app reliability and disconnection**. Low-cost African tools prioritise SMS/WhatsApp and offline use.

### Cited Findings
- RotemNet Web (the legacy Rotem app) is rated **1.9/5 from 35 ratings** on the App Store. Reviewers say the app often reports the "farm disconnected" after login, that it was non-functional for parts of a day, and that saving settings did not work. — [RotemNet Web App Store](https://apps.apple.com/us/app/rotemnet-web/id1157448274)
- Fancom markets that alarms only need responding to when values deviate from set values (management by exception). — [Fancom time savings](https://www.fancom.com/about-fancom/time-savings)
- Hotraco Fortica shows "only the most relevant information at that moment." — [Hotraco Fortica MAX](https://www.hotraco-agri.com/en/poultry-solutions/fortica-max/)
- Pricing models are subscriptions per house or section (SKOV) or subscription plans (TrioAir). — [SKOV](https://www.skov.com/products/farmonline-apps/); [Munters TrioAir](https://www.munters.com/en-ar/campaign-pages/trioair/)
- African low-cost tools:
  - **e-Poultry** uses SMS and push alerts for smallholders and sells solar smart cameras and sensor kits. — [e-Poultry](https://www.e-poultry.com/)
  - **Tijafugo** (Kenya) has WhatsApp/SMS alerts and offline capability. — [Tijafugo](https://tijafugo.agritija.com/)
  - **Farm Support Innovation** (Nigeria) works online and offline. — [FSI](https://web.fsinnovation.net/)
  - **Nkuku Smart** (Zimbabwe) app. — [Google Play](https://play.google.com/store/apps/details?id=zw.co.bytesphere.nkuku_smart&hl=en_US)
  - **StokData Africa** publishes a 2026 comparison. — [StokData Africa](https://stokdata.africa/blog/best-farm-management-software-africa-2026)
  - None of these was confirmed in Ghana.
- Rotem is promoting "simplified cellular connectivity" for TrioAir (2026), reflecting a need for farms without wired internet. — [Rotem webinar](https://rotem.com/webinar-rotem-trioair-cloud-features-for-smarter-farm-management/)

### Inferences
Design implications for CoopHero:
1. **Houses list/grid** with one card per house:
   - status colour (OK / Check / Urgent / Offline)
   - last-updated time
   - flock age
   - 1–2 key indices against normal
   - open-alert count
2. **Separate "offline/stale data" from "healthy."** Reliability complaints show that farmers distrust apps that show stale data without saying so.
3. **House detail:**
   - flagged issues first
   - then index trends against reference
   - then camera snapshots/heat map per camera
   - live video last, which saves data on low-bandwidth links
4. **Alerts:** acknowledgement required, a cooldown, and an SMS/WhatsApp fallback.
5. **Comparing houses:** a simple side-by-side table, as in Munters' "compare houses' main performance parameters".

These are inferences from the patterns above, not vendor-validated findings.

### Gaps
- I found no independent farmer reviews of TrioAir, FarmOnline, BigFarmNet or camera AI products. The app store review pages were blocked.
- I found no academic review specifically of PLF dashboard UX.
- To complete the picture, allow these hosts and re-fetch: apps.apple.com, skov.com, munters.zendesk.com, farm4ai.com, agralarm.com.
