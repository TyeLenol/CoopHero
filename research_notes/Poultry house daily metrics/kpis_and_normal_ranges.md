# Poultry house daily KPIs and "normal" ranges (broilers and layers, tropical / Ghana emphasis)

> Method note: In this session the breeder-company hosts (aviagen.com, aa-na.aviagen.com, cobbgenetics.com) could not be fetched directly because the session's network does not allow them. hyline.com and lohmann-breeders.com were not attempted for the same reason. All breed-standard numbers below come from search-engine extracts of the official PDFs or from secondary sites that say they transcribe them, and each one is flagged as such. Before hard-coding any curve into the app, download the official PDFs (URLs cited below) and copy the tables directly. These hosts need to be allowed in the session's network settings first.

## 1. Which KPIs managers and vets check first each day per house, and in what order

### Takeaway
Daily records in the guides, extension material and farm-record guides come down to a short set: birds alive, then deaths and culls (mortality %), water intake, feed intake, house temperature min/max (and humidity), and eggs for layers. Body weight, uniformity and FCR are measured weekly (or at sampling days) and compared with the breed curve. Water is treated as the earliest warning signal because intake often drops before feed intake does and before visible symptoms appear.

### Cited Findings
- Common daily record set: birds alive, deaths and culls, feed, water, and eggs for layers. Water is called the earliest warning sign because "intake often drops before feed does." — [Poultrixhub record-keeping guide](https://poultrixhub.com/guides/farm-record-keeping) (commercial guide, not peer reviewed)
- Log the house minimum and maximum temperature every day because it helps explain swings in growth and mortality. — [PoultryPilot record-keeping](https://poultrypilot.com/blog/poultry-farm-record-keeping) (commercial blog)
- Aviagen: "Water consumption and water to feed ratio should be measured daily to ensure birds are receiving enough water", and changes in water consumption are an early indication of health and performance problems. — [AviagenBrief: Water Utilization in Broilers, Jan 2025](https://aviagen.com/assets/Tech_Center/Broiler_Breeder_Tech_Articles/English/AviagenBrief-WaterUtilizationInBroilers-EN.pdf) (via search extract)
- Ross Broiler Handbook 2025: monitor the daily water-to-feed consumption ratio, or measure litres per 1,000 birds. Weigh individual birds at set ages and calculate uniformity as the % of birds within ±10% of the flock mean. — [Aviagen Ross Broiler Handbook 2025](https://aviagen.com/assets/Tech_Center/Ross_Broiler/Aviagen-ROSS-Broiler-Handbook-EN.pdf) (via search extract)
- Typical grow-out uniformity is 85–90%. — [USDA APHIS Poultry Industry Manual](https://www.aphis.usda.gov/sites/default/files/poultry_ind_manual.pdf) (older manual)
- Weigh a sample of at least 20 birds weekly, on the same day each week. Keep record methods consistent (same hour for counts, weighed feed rather than scoops) so flocks can be compared fairly. — [Poultrixhub](https://poultrixhub.com/guides/farm-record-keeping)
- Compare weight and FCR with the breed target chart weekly. — [Poultry Ledger record guide](https://poultryledger.pk/guides/poultry-farm-record-keeping)
- A sudden fall in water intake may be the first sign of disease and calls for an immediate flock health check (attributed to the Merck Veterinary Manual). One source says the drop can come about 24 h before visible symptoms. — search summary of extension-style sources (secondary; see [Aviagen water brief](https://aviagen.com/assets/Tech_Center/Broiler_Breeder_Tech_Articles/English/AviagenBrief-WaterUtilizationInBroilers-EN.pdf) for the primary statement on early indication)
- Layer early-warning research uses daily deviations from the expected egg-production curve as a signal (SVM model on commercial hen curves). — [Early warning in egg production curves (arXiv 1904.03987)](https://arxiv.org/pdf/1904.03987)

### Inferences
- Suggested per-house daily card order for **broilers**: (1) flock age (days) and birds alive (placed − cumulative dead − culls); (2) today's mortality count and % (plus cumulative %); (3) water intake (L/1,000 birds or ml/bird) and its % change from yesterday; (4) feed intake (g/bird/day) vs breed curve; (5) water:feed ratio; (6) house temperature min/max and RH (or THI); (7) latest body weight vs target, uniformity %, and estimated cumulative FCR (weekly or sample-day values carried forward).
- Suggested order for **layers**: (1) age (weeks) and hens alive; (2) hen-day production % vs breed curve; (3) mortality today and cumulative; (4) feed g/hen/day; (5) water ml/hen/day and change from yesterday; (6) egg weight (weekly sample); (7) temperature/RH; (8) body weight (weekly or biweekly).
- No primary source gives a formal ranking. The order above is inferred from which signals the sources call "earliest" (water, mortality) and which are measured daily vs weekly.

### Gaps
- No peer-reviewed or extension source found that states an explicit priority order of daily KPIs used by vets.
- No Ghana-specific record-keeping standard (for example from MoFA or the Veterinary Services Directorate) was found.

## 2. Breed standard curves (broilers: Ross 308, Cobb 500; layers: Hy-Line Brown, Lohmann Brown-Classic, ISA Brown)

### Takeaway
Current editions are **Ross 308 Broiler Performance Objectives 2022** (Aviagen), the **Cobb500 Broiler Performance & Nutrition Supplement 2022**, **Hy-Line Brown Commercial Performance Standards (Jan 2024)**, and the Lohmann Brown-Classic management guides (2021 onward). Indicative Ross 308 as-hatched points are about 213 g at day 7, 1,012 g at day 21, 2,296 g at day 35 and 2,998 g at day 42, with cumulative FCR 0.78 → 1.14 → 1.40 → 1.53. Cobb 500 is about 2,521 g / FCR 1.441 at day 35 and 3,278 g / FCR 1.555 at day 42. Hy-Line Brown peaks at about 95–97% hen-day, at roughly 108–123 g feed and 160–240 ml water per hen per day around week 25. All values must be verified against the official PDFs.

### Cited Findings — Ross 308 (Aviagen, Performance Objectives 2022)
- Official 2022 PDF: [RossxRoss308-BroilerPerformanceObjectives2022-EN](https://aviagen.com/assets/Tech_Center/Ross_Broiler/RossxRoss308-BroilerPerformanceObjectives2022-EN.pdf) (alt host: [aa-na.aviagen.com](https://aa-na.aviagen.com/assets/Tech_Center/Ross_Broiler/RossxRoss308-BroilerPerformanceObjectives2022-EN.pdf)). It has tables for males, females and as-hatched, with day weight, daily gain, daily and cumulative feed intake, and FCR.
- Assumptions in the booklet: the objectives assume good management and environment plus recommended nutrient levels. Live weight is the on-farm weight, including gut fill. Feed intake is per living bird. **FCR includes the chick's placement weight and does not account for mortality.** — search extract of the Aviagen 2022 PDFs (above and [Ross 308 AP 2022](https://pt-eu.aviagen.com/assets/Tech_Center/Ross_Broiler/RossxRoss308AP-BroilerPerformanceObjectives2022-EN.pdf))
- Extracted points: hatch about 44 g; day 7 about 213 g, cumulative feed about 166 g, FCR about 0.780; day 10 about 330 g, FCR about 0.900. — search extract of the official 2022 PDF
- Day 42 in the 2022 PDF: one table gives 2,998 g with cumulative feed 4,586 g and FCR 1.531. Other tables in the same PDF give 3,222 g / 1.517 (male) and 2,774 g / 1.545 (female). The search extract labelled 2,998 g as "male", but since it sits between the male and female values it is most likely the **as-hatched** figure. — search extract of the [Aviagen 2022 PDF](https://aviagen.com/assets/Tech_Center/Ross_Broiler/RossxRoss308-BroilerPerformanceObjectives2022-EN.pdf)
- Secondary transcription "citing Aviagen 2022": day 7 213 g / FCR 0.780; day 21 1,012 g / FCR 1.142; day 35 2,296 g / FCR 1.399; day 42 2,998 g / FCR 1.531. — [Poultry Ledger Ross 308 weight chart](https://poultryledger.pk/ross-308-weight-chart)
- Day 14 and day 28 (secondary sites, which disagree): [Poultria](https://poultria.com/learn/breed-directory/ross-308) gives day 14 533 g with 67 g/day feed and day 28 1,616 g with 145 g/day (cites Aviagen 2022). [Flockera](https://flockera.com/en/standards/ross-308) gives day 14 about 495 g with 76 g/day and day 28 about 1,580 g with 167 g/day (cumulative feed 590 g at d14 and 2,330 g at d28). **These conflict. Verify against the PDF.**
- Older editions (2012/2014) give clearly lower day-42 weights and higher FCR (about 2,557–3,023 g, FCR about 1.67–1.73). Don't mix editions. — [Ross 308 PO 2014](https://www.winmixsoft.com/wp-content/uploads/2025/06/Ross-308-Broiler-PO-2014-EN.pdf); [Ross 308 PO 2012](http://damizlik.hastavuk.com.tr/wp-content/uploads/Ross.pdf)

### Cited Findings — Cobb 500 (Cobb-Vantress, Performance & Nutrition Supplement 2022)
- Official PDF: [2022 Cobb500 Broiler Performance & Nutrition Supplement](https://www.cobbgenetics.com/assets/Cobb-Files/2022-Cobb500-Broiler-Performance-Nutrition-Supplement.pdf). Its growth rates are described as targets for the most cost-efficient performance, to be adapted locally with a Cobb technical representative.
- Mixed-sex values from secondary sites: day 35 about 2,521 g with cumulative FCR 1.441; day 42 about 3,278 g with FCR 1.555. — [PoultryLog breed comparison](https://poultrylog.com/blog/broiler-breed-comparison) (secondary, not verified against the PDF)
- Daily feed: about 19 g/bird/day in week 1, rising to about 223 g/bird/day by week 6. — [PoultryLog feed consumption chart](https://poultrylog.com/blog/broiler-feed-consumption-chart) (secondary)
- Cobb 500 water: about 30 ml/bird/day at 7 d and 157 ml at 21 d, at 21 °C (70 °F). — [PoultryLog water chart](https://poultrylog.com/blog/broiler-water-consumption-chart) (secondary, not Cobb data)

### Cited Findings — Hy-Line Brown (commercial, Jan 2024 international standards)
- Official PDF: [Hy-Line Brown Performance Standards (BRN STD ENG)](https://www.hyline.com/filesimages/Hy-Line-Products/Hy-Line-Product-PDFs/Brown/BRN%20STD%20ENG.pdf). Rearing to 17 weeks: livability 98%, body weight 1,580 g at 17 wk, about 6,069 g feed consumed (range 5,570–6,568 g). Rearing feed is 12–14 g/bird/day at week 1 and 72–85 g at week 17. Laying period: peak 94.8–96.6% hen-day; hen-day eggs 257.5–269.0 to 60 wk and 425.5–445.2 to 90 wk. — search extract of the Jan 2024 edition
- Alternative (cage-free) systems guide, Jan 2024: feed utilisation 0.45–0.52 kg egg/kg feed (20–60 wk). — [BRN ALT STD ENG](https://www.hyline.com/filesimages/Hy-Line-Products/Hy-Line-Product-PDFs/Brown/Brown%20Alt/BRN%20ALT%20STD%20ENG.pdf)
- The Nov 2018 edition gave hen-day eggs of 257–266 to 60 wk and 419–432 to 90 wk, so targets rise with each edition. — search extract of the Hy-Line guides
- Week 25 indicative values: hen-day 95.0–97.9% (from the March 2023 **parent-stock** guide, not commercial); feed 108–118 g/bird/day (parent-stock guide) or 111–123 g/bird/day (Brown guide, date unclear); water 162–236 ml/bird/day (parent-stock) or 168–238 ml/bird/day (EU-format guide); egg weight about 56.0–58.9 g. — [Hy-Line Brown PS guide March 2023](https://www.hyline.com/filesimages/Hy-Line-Products/Hy-Line-Product-PDFs/Brown/BRN%20PS%20ENG.pdf); [Hy-Line Brown commercial guide (UK)](https://www.hyline.co.uk/uploadedfiles/1518531754-brown_com_guide_eng.pdf) (column labels in the extract were ambiguous)
- Hy-Line Brown Max (Jan 2024): average feed 110–118 g/bird/day over 18–100 wk; peak 96.2–96.6%; 495–501.6 hen-day eggs to 100 wk. — [HLB Max guide](https://hyline.com/filesimages/Hy-Line-Products/Hy-Line-Product-PDFs/Brown/Brown%20Max/HLB%20Max%20Guide%20ENG.pdf)

### Cited Findings — Lohmann Brown-Classic
- Cage performance data: age at 50% production 140–145 days, peak 94–96% (older version); a newer guide gives 140–150 days and 93–95%. The alternative-systems guide gives 150–160 days and 93–95%. — [Lohmann LB-Classic cage performance data](https://lohmann-breeders.com/files/downloads/MG/e-Guides/Cage/English/LB_eMG_Cage_EN_PerfData_LB-Classic_p8.pdf); [LB-Classic alternative systems 06.21](https://lohmann-breeders.com/files/downloads/MG/Data%20Tables/Protected_LB_Zusatzheft_Alternative%20Haltung_LB-Classic_EN_06.21_V01-21_high.pdf)
- Week 70 expected egg grades: 0% under 53 g, 7.6% at 53–63 g, 65.3% at 63–73 g, 27.0% over 73 g. — [Lohmann LB-Classic guide](https://lohmann-breeders.com/media/2021/06/LB_MG_LB-Classic_ESP.pdf)
- Free-range guide, week 70 row (column meaning uncertain in the extract): cumulative mortality 5.7%, hen-week production 83.6%, 310.1 eggs per hen housed. Week 25 Classic body-weight target about 1,810 g. — [Lohmann Brown Free Range Guide v23 (Aug 2023)](https://www.lohmanngb.co.uk/uploadedImages/1690983614-lb_free_range_manual_-_aug_23.pdf)

### Cited Findings — ISA Brown
- Vendor-derived claim: ISA Brown peaks at about 97% hen-day, and the breed is said to suit Ghanaian egg production. — [Agro Prime Ghana ISA Brown guide](https://agroprimeghana.com/blog/isa-brown-layer-guide-ghana) (vendor blog, not peer-reviewed)

### Inferences
- For the app, store each curve as a table keyed by (breed, edition, sex, day or week). Ross FCR excludes mortality and includes chick weight, so a farm FCR calculated as total feed ÷ total live weight sold (with dead birds' feed included) will look worse than the curve. Label it clearly or calculate it the same way.
- A practical compact set for a dashboard: broilers at day 7/14/21/28/35/42 with BW, daily feed and cumulative FCR; layers at week 20/25/30/50/70 with HD%, egg weight and feed. Fill the empty cells (Ross d14/d28, Cobb d7–d28, all layer weeks 20/30/50/70) from the official PDFs.
- General shape of layer curves (needs verification against the official tables): 50% lay at about 20–21 wk, peak 93–97% at about 25–30 wk, a slow decline to about 80–85% by 70 wk, and egg weight rising from the low-50s g at onset to about 63–66 g late in lay. The Lohmann week-70 grade distribution (92% of eggs above 63 g) is consistent with this.

### Gaps
- Official as-hatched daily tables for Ross 308 and Cobb 500 (day 14, 28) and full weekly layer tables (HD%, egg weight, feed and water at weeks 20, 30, 50, 70) could not be read. The breeder sites were blocked and the search extracts were garbled.
- No official ISA Brown (Hendrix Genetics) performance table was retrieved.
- No breeder data specific to hot climates (for example adjusted objectives for open-sided houses at 30 °C or above) was retrieved.

## 3. Water consumption norms, water:feed ratio, and water alarm thresholds

### Takeaway
At 21 °C broilers should drink 1.6–1.8 L of water per kg of feed (Aviagen). The ratio depends on drinker type (1.8 for bells, 1.7 for nipples with cups, 1.6 for nipples without cups), is higher in the first days, and rises with ambient temperature. Measure water daily. A sudden fall is the earliest disease or management warning. No primary source gives an exact "% drop" alarm. A 10% day-on-day deviation is a reasonable rule of thumb but is not sourced.

### Cited Findings
- At 21 °C (69.8 °F), birds are drinking enough when the water:feed ratio is 1.6–1.8:1. Measure water and the ratio daily. Changes in water consumption are an early indication of health or performance issues. — [AviagenBrief: Water Utilization in Broilers, Jan 2025](https://aviagen.com/assets/Tech_Center/Broiler_Breeder_Tech_Articles/English/AviagenBrief-WaterUtilizationInBroilers-EN.pdf)
- Ross Broiler Handbook 2018: 1.8:1 for bell drinkers, 1.7:1 for nipples with cups, 1.6:1 for nipples without cups (L water : kg feed at 21 °C). The Ross Pocket Guide 2020 says the ratio may be higher in the first few days and varies with ambient temperature. — [Ross Broiler Handbook 2018](https://epol.co.za/wp-content/uploads/2026/04/Ross_Broiler_Handbook.pdf); [Ross Broiler Pocket Guide 2020](https://www.nationalchicks.com/wp-content/uploads/2024/11/Ross-Broiler-Pocket-Guide-2020-EN.pdf)
- Ross nipple flow rates (per nipple, ml/min): 20–29 at 0–7 d, 30–39 at 8–14 d, 40–49 at 15–21 d, 50–69 at 22–28 d, 70–100 after 28 d. — [Ross Pocket Guide 2020](https://www.nationalchicks.com/wp-content/uploads/2024/11/Ross-Broiler-Pocket-Guide-2020-EN.pdf)
- Drinking water above 30 °C reduces intake in the first week. — search summary (secondary; e.g. [Fivet Animal Health](https://fivetanimalhealth.com/water-consumption-in-broilers/))
- **Unverified:** the ratio rises about 6.5% per 1 °C above 21 °C. — [Poultria water-feed calculator](https://poultria.com/optimize/water-feed) (no authoritative source found)
- Layers, about week 25: about 160–240 ml/hen/day (Hy-Line ranges above, against about 108–123 g feed, which implies a water:feed ratio of roughly 1.5–2.0). — [Hy-Line Brown PS guide 2023](https://www.hyline.com/filesimages/Hy-Line-Products/Hy-Line-Product-PDFs/Brown/BRN%20PS%20ENG.pdf)
- Caution: several "poultrybaba" encyclopedia pages linking the 1.8:1 ratio to specific diseases look like low-quality generated content. Do not use them. — [example](https://www.poultrybaba.com/encyclopedia/broiler-chick/why-does-a-sudden-change-in-water-to-feed-intake-ratio-typically-181-trigger-catastrophic-ascites-syndrome-water-belly-in-commercial-hubbard-broiler-houses)

### Inferences
- In hot Ghanaian conditions (houses often at 28–35 °C), expect broiler water:feed ratios well above 2:1. Using a fixed 1.6–1.8 target would raise constant false alarms. Better baselines are (a) the house's own trailing 3–7-day trend and (b) other houses of the same age on the farm, with the breed ratio adjusted for temperature as a secondary check.
- Suggested alarm rules (heuristic, not from a source): water down more than 10% from yesterday or from the 3-day average, without a lighting, feed or medication explanation, gives a warning; water down 20% or more, or water and feed both down, is an alert. Very high water with normal feed suggests heat stress, salty feed or leaks. A water meter per house is needed.
- Medications and vaccines given in water distort daily water figures, so the app should let users flag "treatment day".

### Gaps
- No primary source (breeder or extension) found that gives a quantified day-on-day water-drop alarm threshold.
- No breed-official ml/bird/day water table by age for Ross or Cobb was retrieved (the 2025 Ross handbook table exists but the values were cut off).
- No validated temperature-correction factor for the water:feed ratio was found.

## 4. Normal daily mortality and when it should trigger action

### Takeaway
Broiler first-week mortality of about 1% is normal (up to about 1.5% is "not unusual"), with daily deaths peaking around days 3–4. After about day 10, daily mortality should be at or below about 0.05%/day and weekly at or below about 0.5%. Investigate if daily mortality exceeds about 0.1% (USDA manual) or 1% in a single day (Dutch-style guidance). For layers, mortality of about 0.8–1.5%/week is quoted in some manuals, but breed standards imply far less in lay (about 98% rearing livability for Hy-Line; Lohmann about 5.7% cumulative by week 70). Disease-surveillance thresholds are stricter: about 0.08%/day for indoor layers, or 2.9 times the previous week.

### Cited Findings
- Broiler mortality peaks about 3–4 days after hatch and should be no more than 0.5%/day. It then falls and should stabilise around day 10 below 0.05%/day. — [Champrix: Mortality in broilers and laying hens](https://www.champrix.com/articles/mortality-in-broilers-and-laying-hens)
- First-week mortality "may be around 1%" and should fall to 0.5% or less in week 2. — [US Poultry Industry Manual, Broilers: Grow Out (The Poultry Site)](https://www.thepoultrysite.com/articles/broilers-grow-out)
- Up to about 1.5% in the first week is not unusual. After the first week, if mortality goes above 1% in any single day, assess the cause and act. — [A Greener World technical advice fact sheet: Mortality in Poultry](https://agreenerworld.org/wp-content/uploads/2018/05/TAFS-8-Mortality-in-Poultry-v3.pdf)
- Benchmark under 0.5%/week after week 1. Investigate if daily mortality exceeds 0.1% or weekly exceeds 1%. — [USDA APHIS Poultry Industry Manual](https://www.aphis.usda.gov/sites/default/files/poultry_ind_manual.pdf) (older)
- A fixed daily threshold of 0.17% has been proposed for detecting HPAI in broiler flocks (cited in a duck study). — [HAL: mortality thresholds for HPAI in mule ducks](https://hal.science/hal-05041165/document)
- Layers, HPAI surveillance: fixed daily thresholds of 0.08% (indoor) or 0.13% (free-range), or a ratio of about 2.9 times the previous week's average daily mortality. — [PMC5986775: Effective thresholds for reporting AI suspicion in layers](https://pmc.ncbi.nlm.nih.gov/articles/PMC5986775/)
- Dutch recommendation: 0.25% or more mortality per day for two consecutive days in layer flocks is a reporting trigger. — [PMC5986775](https://pmc.ncbi.nlm.nih.gov/articles/PMC5986775/) (via search summary)
- Layer management manuals cite acceptable mortality of 0.8–1.5% per week. — search summary (source not identified; treat as weak)
- Hy-Line Brown rearing livability to 17 wk is 98% (about 2% mortality). — [Hy-Line Brown STD Jan 2024](https://www.hyline.com/filesimages/Hy-Line-Products/Hy-Line-Product-PDFs/Brown/BRN%20STD%20ENG.pdf)
- Lohmann Brown free-range table: cumulative mortality about 5.7% at week 70 (column label uncertain). — [Lohmann Free Range Guide Aug 2023](https://www.lohmanngb.co.uk/uploadedImages/1690983614-lb_free_range_manual_-_aug_23.pdf)
- First-week broiler mortality field study (Belgium). — [Field study on broilers' first-week mortality (ResearchGate)](https://www.researchgate.net/publication/24191591_Field_study_on_broilers'_first-week_mortality)

### Inferences
- Suggested bands for the app, broilers: days 1–7, green up to 0.2%/day (cumulative about 1%), amber 0.2–0.5%/day, red above 0.5%/day. After day 10, green up to 0.05%/day, amber 0.05–0.1%, red above 0.1%/day, or 3 or more times the house's 7-day average. Cumulative target at 35–42 days of about 3–5% for a well-run tropical farm. Ghanaian typical-farm data show 3–10% (section 7).
- Suggested bands for layers in lay: green up to about 0.02%/day (about 0.1–0.15%/week), amber about 0.05%/day, red 0.08% or more per day (HPAI-style trigger) or above 2.9 times last week's average.
- Because HPAI has been reported in West Africa, including Ghana, a "sudden spike" rule (multiple of the trailing average) is more useful than a fixed % alone.

### Gaps
- No breeder-official cumulative mortality targets for broilers were retrieved (Ross and Cobb objectives exclude mortality).
- No Ghana or West African veterinary authority guidance on mortality reporting thresholds was found.

## 5. Temperature, humidity, heat stress / THI, and tropical (Ghana) conditions

### Takeaway
Brooding begins at about 30–34 °C at bird level on day 1 and drops about 0.5 °C per day to about 21 °C by about day 24–27. At high humidity the target temperature is lower (Ross: about 30.9 °C at 60% RH vs about 29.2 °C at 70% RH on day 1). Aim for RH of 60–70% in the first three days. RH above 70% causes wet litter, and below 50% in week 1 dehydrates chicks. Poultry THI is usually 0.85·Tdb + 0.15·Twb (Tao & Xin 2003), with bands of no stress below 27.8, moderate 27.8–28.9, severe 28.9–30.0, and very severe 30.0 or above. Open-sided tropical houses reach about 29 °C in the cool season and 37 °C in the hot season, which depresses gain and FCR.

### Cited Findings
- Ross dry-bulb brooding targets (2009 Ross guide, via US Poultry Industry Manual): at 60% RH, day 1 87.4 °F (30.8 °C), day 3 84.0 °F (28.9 °C), day 6 81.9 °F (27.7 °C). At 70% RH, day 1 84.6 °F (29.2 °C), day 3 81.1 °F (27.3 °C), day 6 78.8 °F (26.0 °C). — [US Poultry Industry Manual: Broilers brooding (The Poultry Site)](https://thepoultrysite.com/articles/broilers-brooding)
- RH of 60–70% for the first 3 days. Above 70% slows evaporation and causes wet litter. Below 50% in the first week dehydrates chicks. — [The Poultry Site: Broilers brooding](https://thepoultrysite.com/articles/broilers-brooding)
- Alternative schedule: 34 °C at day 0 to 31 °C at day 7 (younger parent flocks); RH 30–50% at day 0 and 40–60% at day 7. — [UVAS Pakistan broiler advisory](https://www.uvas.edu.pk/advisory_service/PAS/comercial/Broiler.php)
- Keep brooding humidity low to limit ammonia. — [UGA Extension B1287](https://openscholar.uga.edu/record/23308/files/B1287.pdf)
- Broiler THI formula 0.85·Tdb + 0.15·Twb (Tao & Xin 2003). Bands from one broiler study: below 27.8 no stress, 27.8–28.9 moderate, 28.9–30.0 severe, 30.0 or above very severe. Another table on a different THI scale: below 72 none, 72–79 mild, 80–89 heat stress, 90–98 severe. — [SciELO: cyclic heat stress in brooding stages](https://www.scielo.br/j/rbca/a/KKJZZ4pB7Tp77zr7LqW46Yh/?format=html&lang=en); [Krishikosh thesis: broiler parents under heat stress](https://krishikosh.egranth.ac.in/server/api/core/bitstreams/23267d62-775d-4e98-aef0-d5a63e9fd2a1/content)
- High broiler mortality at 31–40 days was linked to a maximum THI above 30.6 during heat waves (Brazil). — [SciELO: heat waves and broiler mortality](http://www.scielo.br/j/rbca/a/WVG3Pww98pcxBy5pKHYrKdJ/?lang=en)
- Open-sided houses: 29 °C in the cool season and 37 °C in the hot season. In the hot season the open-sided house depressed weight gain and FCR. Adding 200–300 ppm ascorbic acid to drinking water helped. — [ResearchGate: seasonal temperatures and ascorbic acid, closed vs open-sided houses](https://www.researchgate.net/publication/45949092_Effect_of_Seasonal_Temperatures_and_Ascorbic_Acid_Supplementation_on_Performance_of_Broiler_Chickens_Maintained_in_Closed_and_Open-Sided_Houses) (country not stated in the extract; often attributed to Nigeria)
- Under natural heat stress of 32–38 °C, 8.61 birds/m² gave the best balance of growth and economic return in the hot season. — search summary of a ResearchGate stocking-density study (exact URL not captured)
- In open-sided humid-tropical houses, prolonged heat affected growth more than humidity did, and incomplete night-time cooling made cumulative heat stress worse. — [Researchers Links: heat stress in non-cooled equatorial housing](https://researcherslinks.com/current-issues/Heat-Stress-Impacts-on-Broiler-Performance/33/1/12878/html)
- KNUST (Kumasi) study comparing three commercial broiler strains under humid-tropical conditions notes that commercial houses are typically open-sided with natural ventilation and wide environmental swings. — [PLOS One, KNUST broiler strains](https://journals.plos.org/plosone/article/file?id=10.1371%2Fjournal.pone.0351927&type=printable)
- Hot-season management of open-sided houses (breeders). — [Aviagen Service Bulletin: Hot Season Management in Open-Sided Houses 2014](https://aviagen.com/assets/Tech_Center/AA_Technical_Articles/AAServiceBulletinHotSeasonMgt2014-EN.pdf)
- 2025 review: African broiler systems range from intensive open-sided houses to backyard systems, and heat stress is a major constraint. — [MDPI Animals review: Broiler farming in Africa vs EU](https://www.mdpi.com/2076-2615/16/15/2399)

### Inferences
- Approximate broiler house targets by age for the app (based on breeder guides; verify against the current Ross/Cobb handbook): day 0–3 about 30–33 °C, day 7 about 29–30 °C, day 14 about 27 °C, day 21 about 24–25 °C, and day 28 onward about 20–23 °C, with RH 60–70% in brooding and 50–70% afterwards. Under Ghanaian ambient conditions, houses usually cannot be cooled to the late-age targets, so the practical KPI is "hours above 30 °C" or "THI band", not deviation from target.
- Layers: the usual comfort zone in breeder guides is about 18–25 °C, and heat stress (lower feed intake and egg weight) is commonly cited above about 28–30 °C. This needs confirmation from the Hy-Line or Lohmann guides, which were not retrieved.
- The app should compute THI from house temperature and RH (wet-bulb estimated from RH) and use colour bands. Daily max THI and hours above threshold are better heat KPIs than the daily mean.

### Gaps
- No Ghana-specific measured in-house temperature/RH data or typical ambient climatology (for example Accra/Kumasi monthly max temperature and RH) was retrieved from Ghana Meteorological Agency or KNUST sources.
- Current (2025) Ross handbook brooding temperature table values were not retrieved directly.
- No layer-specific temperature and RH targets from Hy-Line, Lohmann or ISA were retrieved.

## 6. How farms compare each house to "normal"

### Takeaway
Four reference points are in use: (1) the breed standard curve for the same age (weekly weight, FCR, HD%, egg weight); (2) the house's own recent trend (yesterday or the trailing average, mainly for water, feed and mortality); (3) the farm's previous flocks at the same age; and (4) other houses on the same farm with similar-age birds. The sources stress that records must be collected consistently for comparisons to be fair. Disease-surveillance research uses "ratio vs previous week" thresholds.

### Cited Findings
- Compare weight and FCR with the breed target chart weekly. — [Poultry Ledger](https://poultryledger.pk/guides/poultry-farm-record-keeping)
- Store each batch's records side by side so current batches can be checked against earlier ones. — [PoultryPilot](https://poultrypilot.com/blog/poultry-farm-record-keeping)
- Comparisons are only fair if collected the same way each time (same counting hour, weighed feed). — [Poultrixhub](https://poultrixhub.com/guides/farm-record-keeping)
- Ratio-to-previous-week (about 2.9 times) as a layer mortality trigger. — [PMC5986775](https://pmc.ncbi.nlm.nih.gov/articles/PMC5986775/)
- The breed objectives assume good management, environment and recommended nutrient levels, i.e. they are optimal and not typical. — Aviagen 2022 PO (search extract) [link](https://aviagen.com/assets/Tech_Center/Ross_Broiler/RossxRoss308-BroilerPerformanceObjectives2022-EN.pdf); Cobb's 2022 supplement says to adapt targets locally with a technical rep — [Cobb 2022](https://www.cobbgenetics.com/assets/Cobb-Files/2022-Cobb500-Broiler-Performance-Nutrition-Supplement.pdf)
- Machine-learning early warning on layer production curves (deviation from expected curve). — [arXiv 1904.03987](https://arxiv.org/pdf/1904.03987)

### Inferences
- In Ghana, breed curves are aspirational. Ghanaian typical farms run FCR of about 2.1–2.4 against a breed value of about 1.5–1.6 at 42 d (section 7). The app should therefore show "% of breed standard" and also offer a "farm baseline" curve built from the farm's own best or median previous flocks.
- For daily alarms, "vs yesterday" and "vs trailing 3–7 days" catch acute problems (water drop, mortality spike). "vs breed" and "vs previous flocks" catch chronic underperformance (weight, FCR, HD%). "vs other houses same age" separates house-specific problems (drinker failure, ventilation) from farm-wide causes (feed batch, weather).

### Gaps
- No published standard method (from extension or a vet association) for multi-reference benchmarking dashboards was found.

## 7. Typical performance of Ghanaian (and West African) small/medium broiler and layer farms

### Takeaway
Ghana uses imported commercial broiler lines (Cobb 500, Ross 308, Arbor Acres) and brown layer hybrids (ISA Brown and Lohmann are commonly sold, but evidence is mainly vendor material). Most farms are small. About 88% of layer farms have under 5,000 birds, and broiler farms in some regions average about 550–900 birds. Ghanaian typical-farm models show broiler FCR of about 2.08–2.43 and mortality of about 2.9–10%. An older regional study reported average mortality of 17% for broilers and 6.6% for layers. Performance gaps are attributed mainly to input quality (feed, day-old chicks) and management.

### Cited Findings
- Thünen Institute (agri benchmark typical farms, 2023): Ghanaian broiler farms FCR about 2.08–2.43 and farm mortality about 2.9–10%, vs about 1.5–1.7 FCR in Germany. Senegalese farms perform better than Ghanaian ones on FCR and mortality. Weaker results are attributed mainly to poor-quality inputs. — [Thünen/OpenAgrar working paper](https://www.openagrar.de/servlets/MCRFileNodeServlet/openagrar_derivate_00052048/dn065797.pdf) (typical-farm models, not field-measured samples)
- Ghanaian and Senegalese typical farms are less competitive than German and Dutch farms because of higher FCR, mortality and production cost. Better management alone may not close the cost gap without lower input prices. — [Agriculture & Food Security 2024 (Springer)](https://link.springer.com/10.1186/s40066-024-00519-8)
- Ameleke et al. (2025): DEA of 144 broiler producers in Ashanti, Bono and Greater Accra, with bird survivability as the outcome. Mean technical efficiency 0.91 (range 0.50–1). Experience and extension access raise efficiency. — [AGRIS record](https://agris.fao.org/search/es/records/69034290b901ffe5ca650633)
- Feed and day-old chicks are the largest cost items. Medium-scale farms in Dormaa are unprofitable over the long term once depreciation is included. — [Chibanda et al. 2022, IFAMR](https://ageconsearch.umn.edu/record/324638/files/ifamr2021.0142.pdf)
- Brong Ahafo region: average mortality of 6.6% in layer production and 17% in broiler production (date unclear, about 2010s). — [Profitability of broiler and layer production in Brong Ahafo (ResearchGate)](https://www.researchgate.net/publication/237150373_PROFITABILITY_OF_BROILER_AND_LAYER_PRODUCTION_IN_THE_BRONG_AHAFO_REGION_OF_GHANA)
- Imported broiler lines in Ghana: Arbor Acres, Cobb 500, Ross 308. — [FAO Livestock country review: Poultry sector Ghana (2014)](https://www.fao.org/4/i3663e/i3663e.pdf)
- Layer farms with fewer than 5,000 birds were 88% of farms with layers. Average broiler flocks in the Western regions were about 549 and 895 birds per farm. — [Nti, Economic analysis of Ghana's chicken industry (K-State, about 2015)](https://krex.k-state.edu/server/api/core/bitstreams/1e4c33cd-1dac-4d40-bbf8-0be77b2175db/content)
- Fully integrated farms average about 14,675 birds. — [Heliyon 2022: vertical integration in Ghana poultry](https://www.sciencedirect.com/science/article/pii/S2405844022032492)
- Size bands (USDA GAIN 2013): small under 1,000 birds, medium 1,001–5,000, large 5,001–10,000 and above. A survey west of Greater Accra found 76.5% of farms held commercial layers and only 23% were broiler-only. — [Graphic Online: challenges of small/medium poultry farmers](https://www.graphic.com.gh/business/business-news/challenges-of-the-poultry-industry-in-ghana-perspective-of-the-medium-small-poultry-farmer-west-of-greater-accra-region.html)
- Synthesis of challenges in Ghana's commercial poultry industry. — [ResearchGate synthesis](https://www.researchgate.net/publication/279059994_The_Challenges_and_Prospects_of_the_Commercial_Poultry_Industry_in_Ghana_A_Synthesis_of_Literature)
- Vendor guide recommends ISA Brown for Ghana. Broiler target weight chart "for Ghana". — [Agro Prime Ghana ISA Brown](https://agroprimeghana.com/blog/isa-brown-layer-guide-ghana); [Agro Prime Ghana broiler weight chart](https://agroprimeghana.com/blog/broiler-weight-chart-ghana) (vendor content)
- Comparison elsewhere (Egypt): ISA Brown had the lowest mortality (7.4%) among Lohmann, ISA Brown, Hy-Line W-36 and Hy-Line Brown. — [Semantic Scholar PDF](https://pdfs.semanticscholar.org/471a/35f8eba3d3d917dd836fbe8b8ad2abf5bc6c.pdf)

### Inferences
- Realistic "Ghana typical" reference band for broilers at about 6 weeks: FCR about 2.0–2.4 and cumulative mortality about 3–10% (often worse on small farms), compared with breed FCR of about 1.5–1.6 and mortality typically under 5% in well-managed systems.
- The target user base (hundreds to tens of thousands of birds) matches Ghana's small and medium segment. The farms are layer-heavy, so layer KPIs (HD%, feed per hen, mortality) deserve equal prominence with broiler KPIs.

### Gaps
- No recent (2020 or later) field-measured survey of Ghanaian layer farm hen-day production, egg weight or FCR was found.
- No Ghana-specific data on which layer breeds dominate (market share of ISA Brown, Lohmann, Hy-Line) beyond vendor claims.
- No sources from CSIR-ARI or MoFA with performance benchmarks were retrieved.
