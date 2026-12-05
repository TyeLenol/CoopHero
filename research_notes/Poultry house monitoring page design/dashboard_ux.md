# UI/UX best practices for operational monitoring dashboards and alerting, applied to the CoopHero "Houses" page

Context: a small farm owner in Ghana checks several poultry houses, each watched by camera-based AI health monitoring. They use a phone while walking the farm and a laptop at other times. The goal is a status view where problems stand out, without causing alarm fatigue.

Research method note: in this session, WebFetch could not reach most hosts (nngroup.com, gsma.com, blog.isa.org and emerson.com all failed DNS resolution, which means the session's network settings do not allow them). So most findings below come from search-engine summaries of the cited pages, not full-text reads. Primary-text checks are flagged under Gaps.

## 1. Principles for monitoring/status dashboards, and what belongs on the first screen

### Takeaway
All the major traditions agree. Few's dashboards, the high-performance HMI work (ISA-101 and the ASM Consortium), Endsley's situation awareness and Shneiderman's mantra all say a monitoring screen should fit on one view. It should be calm (grey or neutral) when things are normal, and colour and emphasis should appear only for exceptions. It should also show values in context (against normal, with trend), so the user can see what is wrong and where it is heading, not just raw numbers. For CoopHero, the first screen should be a single, ranked list of houses. Houses needing action go first. Each house shows a one-word status, its key deviation-from-normal and when the data was last updated.

### Cited Findings
- Stephen Few's definition: "A dashboard is a visual display of the most important information needed to achieve one or more objectives; consolidated and arranged on a single screen so the information can be monitored at a glance." — [Few, "Dashboard Confusion", InformationWeek (2004)](https://www.informationweek.com/government/dashboard-confusion-2); also quoted in [Tableau webinar deck](https://www.tableau.com/sites/default/files/webinars/what_the_heck_is_a_dashboard_anyways.pdf)
- In *Information Dashboard Design* (2006), Few phrases it as a "single-screen display of the most important information people need to do a job, presented in a way that allows them to monitor what's going on in an instant." — [UXmatters book review](https://www.uxmatters.com/mt/archives/2007/04/book-review-information-dashboard-design.php)
- Few frames fitting the required information onto a single screen as the core dashboard challenge. He criticises gauges as displaying "too little information", needing too much space and being "cluttered with useless and distracting decorations". — [Few, "Why Most Dashboards Fail" (PDF)](https://blogs.ischool.berkeley.edu/i247s13/files/2013/02/WhyMostDashboardsFail.pdf); [Bullet graph design spec](https://www.telerik.com/docs/default-source/blogs-docs/bullet_graph_design_spec-pdf)
- Few later separated monitoring dashboards from "faceted analytical displays", which are sets of interactive charts used for analysis rather than monitoring. — [InformationWeek / Few](https://www.informationweek.com/government/dashboard-confusion-2)
- NN/g says dashboards are not meant for open-ended exploration. They should give information "that can be consumed fast, with a minimum of interaction or cognitive processing". — [NN/g, Dashboards: Making Charts and Graphs Easier to Understand](https://www.nngroup.com/articles/dashboards-preattentive/)
- High-performance HMI (ISA-101): colour is reserved for alarm or abnormal states. Normal displays use a grey or neutral palette so that red alarms stand out, even in peripheral vision. — [plcprogramming.io summary of ISA-101](https://plcprogramming.io/blog/high-performance-hmi-isa-101); [Control.com, "Going Gray"](https://control.com/technical-articles/going-gray/)
- A light grey background is recommended to reduce glare and operator fatigue. — [Emerson HP-HMI white paper](https://www.emersonautomationexperts.com/2023/discrete-automation/up-your-productivity-and-safety-with-high-performance-hmi-design-white-paper/); [ProcessOnline](https://www.processonline.com.au/content/process-control-systems/sponsored/best-design-practices-creating-a-high-performance-hmi-1374659233)
- A vendor's ISA-101 compliance guide sets the Level 1 (overview) display background to #F0F0F0, with alarm colours aligned to ISA-18.2 and defined separately. — [Tatsoft ISA-101 how-to](https://docs.tatsoft.com/display/FX/ISA-101+HMI+Compliance+How-to)
- Caveat: turning graphics greyscale is not enough on its own. HP-HMI also needs good hierarchy, values in context, and trends. — [Nimmo, IFE Norway 2018](https://www.sintef.no/globalassets/project/hfc/documents/04-nimmo-ife-norway-2018-final-25th-2-pgs.pdf)
- Evidence from the ASM Consortium / Nova Chemicals study: 21 experienced operators ran identical malfunction scenarios on traditional versus high-performance graphics. With HP graphics, operators were about 5x more likely to detect abnormal situations before an alarm, their success rate in handling them rose from 70% to 96%, and task time fell from 18.1 to 10.6 minutes (about 41% faster). These figures come from secondary and vendor sources. — [ABB, "The key to operator effectiveness"](https://new.abb.com/power-generation/in-control/01-2016/the-key-to-operator-effectiveness); [Tampere University thesis](https://trepo.tuni.fi/handle/10024/227868); ASM's own paper on HP-HMI failure modes: [ASM Consortium 2015 white paper](https://process.honeywell.com/content/dam/process/en/documents/document-lists/doc_asm-consortium/white-papers/March%2031%202015%20-%20Operator%20Situation%20Awareness%20and%20Delivering%20ASM%20compliant%20High%20Performance%20HMIs%20Failure%20Modes%20and%20Success%20Factors.pdf)
- Endsley's situation awareness model has three ascending levels:
  - Level 1, perception: the status and dynamics of relevant elements.
  - Level 2, comprehension: synthesising those elements into meaning.
  - Level 3, projection: extrapolating to future states.

  SA-oriented design builds displays to support all three levels. — [Wikipedia: Situation awareness](https://en.wikipedia.org/wiki/Situation_awareness); [Endsley, J. Cognitive Engineering & Decision Making](https://journals.sagepub.com/doi/10.1177/1555343415572631); [NASA NTRS](https://ntrs.nasa.gov/api/citations/20020063593/downloads/20020063593.pdf)
- Shneiderman's "visual information-seeking mantra" (1996) is "Overview first, zoom and filter, then details-on-demand". He presents it as a starting point for design. — [Shneiderman 1996, "The Eyes Have It" (PDF)](https://webspace.science.uu.nl/~telea001/uploads/VACourse/Shneiderman96.pdf); [data.europa.eu guide](https://data.europa.eu/apps/data-visualisation-guide/the-information-seeking-mantra)

### Inferences
- **Exception-first layout for Houses.** Sort houses by severity, with "Needs action" at the top, then "Watch", then "Normal". Healthy houses become compact neutral (grey or white) rows, so a farm with 5 normal houses looks calm and boring. This is the HP-HMI "grey when normal" idea applied to a list.
- **First screen contents (phone):**
  1. A farm-level summary line, for example "1 house needs attention · 4 normal · updated 3 min ago".
  2. One card per house, ranked. Each card shows the house name, a status chip (icon + word + colour), the single most important finding in plain language (for example "Activity 35% below normal for 10:00"), a tiny trend or sparkline with a normal band, and a "last updated" time.
  3. Nothing else above the fold: no decorative charts, gauges or KPI totals that don't drive an action.
- **Map Endsley's levels onto each card:**
  - Perception: the current value and state.
  - Comprehension: "below normal for this time of day" and the probable cause.
  - Projection: the trend arrow or "worsening since 07:00". Where defensible, add a simple projection such as "if unchanged, check within 2 h".
- Keep the monitoring view (Houses) separate from analysis views (history, charts per house), following Few's dashboard versus analytical display distinction.

### Gaps
- I could not read the full ISA-101.01-2015 text or EEMUA's HMI guidance. The colour rules above come from secondary and vendor summaries.
- The ASM detection-improvement figures come from vendor and thesis restatements. The original ASM/Nova report was not retrieved.
- I found no direct study of exception-first dashboards for agricultural or livestock monitoring.

## 2. Pre-attentive attributes, colour-blind-safe status palettes, and not relying on colour alone

### Takeaway
Use position (sorting order) and length or position against a band for the quantities that matter. Spend saturated colour only on exceptions. Every status must carry a redundant non-colour cue: a distinct icon shape plus a text word. Avoid pure red/green pairs, and use lightness differences so states survive colour-vision deficiency, greyscale and sunlight glare.

### Cited Findings
- 2D position and length are the pre-attentive attributes that map naturally onto quantity and support quick comparisons. Area and angle are weaker. Colour is a powerful pop-out cue: "a red dot will easily stand out" among blue dots. — [NN/g, dashboards & preattentive processing](https://www.nngroup.com/articles/dashboards-preattentive/)
- Pre-attentive cues register in roughly 200–250 ms (practitioner source). — [The Data School](https://thedataschool.co.uk/kainan-hassan/hooking-the-brain-in-200-milliseconds-the-power-of-pre-attentive-attributes/)
- Reserve bright colour and icons for values that need attention, to support at-a-glance judgement. — [Qlik design blog](https://community.qlik.com/t5/Design/Pre-attentive-processing-for-Dashboard-design/ba-p/1468975)
- WCAG 2.x SC 1.4.1 Use of Color (Level A): colour must not be the only visual means of conveying information, indicating an action, prompting a response or distinguishing an element. — [W3C Understanding SC 1.4.1 (WCAG 2.2)](https://w3.org/WAI/WCAG22/Understanding/use-of-color.html)
- Status icons should differ by shape as well as colour. A reddish-orange and a bluish-green are distinguishable by most colour-blind users, and making one colour darker or lighter than the other also helps. — [MDN, Use of color](https://developer.mozilla.org/docs/Web/Accessibility/Understanding_WCAG/Perceivable/Use_of_color)
- Supplement colour coding with differences in shape or text, and consider replacing green with a shade of blue. — [Penn State Accessibility](https://accessibility.psu.edu/legibility/contrast/colorcoding)
- Glyphs such as a checkmark, exclamation point or X stay readable under deuteranopia when colour alone does not. — [University of Michigan accessibility](https://accessibility.umich.edu/node/397)
- Use a distinct glyph per status and give icons text labels or alternative text. — [Oracle PeopleSoft accessibility guide](https://docs.oracle.com/cd/F86650_01/pt859pbr5/eng/pt/tacs/ProvidingAlternativestoColorCodingtoConveyMeaning-ba7fc3.html)
- Few's bullet graph spec recommends distinct intensities of a single hue for the qualitative ranges, so they stay readable for colour-blind users. Darker intensities mark the poor states and lighter ones the better states. — [Few, Bullet Graph Design Specification](https://www.telerik.com/docs/default-source/blogs-docs/bullet_graph_design_spec-pdf)

### Inferences
- **Suggested status encoding for CoopHero.** Each state is redundant across colour, shape and word:

  | State | Colour | Icon | Label |
  |---|---|---|---|
  | Normal | neutral grey/white card | check-circle | "Normal" |
  | Watch | amber/orange | triangle-! | "Watch" |
  | Act now | red-orange | octagon or filled circle-! | "Act now" |
  | Offline / no data | dark grey, dashed border | cloud-off or camera-off | "No data since 08:14" |

  Make the lightness steps clearly different (for example dark red-orange against light amber) so the states hold up in greyscale and in glare.
- Don't use green as the "normal" colour. Leaving normal uncoloured matches the HP-HMI practice and avoids the red/green confusion problem.
- Use position (sort order) as the strongest cue: the worst house is always at the top.
- Motion (blinking or pulsing) is the strongest attention grabber. Reserve it for unacknowledged critical alerts only, and stop it on acknowledgement. Note that WCAG 2.2.2 also restricts blinking content.

### Gaps
- No validated, published "status palette" standard was retrieved, for example the exact hexes of ISA-101 alarm colours or Okabe-Ito based status sets. Validate the final palette with a colour-blindness simulator and outdoors on a phone.
- I found no evidence on colour meaning and cultural associations specific to Ghanaian users.

## 3. Showing values against a baseline or normal range

### Takeaway
A raw number ("activity 412") means little. Show each metric against its expected value for that house and time of day. Bullet graphs, sparklines with a shaded normal band, and signed deltas ("35% below normal for 10:00") are the established, compact forms for this. Few's bullet graph and Tufte's banded sparkline were each designed for exactly this purpose.

### Cited Findings
- Few's bullet graph replaces dashboard gauges and meters. It has five components: a text label, a quantitative scale on one linear axis, the featured measure, one or two optional comparative measures (for example a target), and optional qualitative ranges (for example poor / satisfactory / good) drawn as background bands. Its linear, no-frills design packs a lot of data into a small space. — [Few, Bullet Graph Design Specification](https://www.telerik.com/docs/default-source/blogs-docs/bullet_graph_design_spec-pdf); [Wikipedia: Bullet graph](https://www.wikipedia.org/wiki/Bullet_graph)
- Bullet graphs were designed for rapid monitoring when screen space and time are limited. They are not good for analysing change over time, part-to-whole, flow or distribution. — [Tableau, Bullet Graphs](https://www.tableau.com/en-gb/chart/what-is-bullet-graph)
- Tufte defines sparklines as "data-intense, design-simple, word-sized graphics". In his clinical example, a glucose sparkline has a shaded band for the normal range: readings above the band are elevated and readings below are reduced, which lets deviations from normal limits be spotted quickly. — [Tufte, Sparkline theory and practice](https://www.edwardtufte.com/notebook/sparkline-theory-and-practice-edward-tufte/); [Wikipedia: Sparkline](https://en.wikipedia.org/wiki/Sparkline)
- In HP-HMI, values should be shown in context (with normal ranges and trends), not as bare numbers. Greyscale alone is not sufficient. — [Nimmo, IFE Norway 2018](https://www.sintef.no/globalassets/project/hfc/documents/04-nimmo-ife-norway-2018-final-25th-2-pgs.pdf); [ISA-101 summary](https://plcprogramming.io/blog/high-performance-hmi-isa-101)

### Inferences
- **Per-house card pattern.** Each card has:
  - a headline delta in words and numbers, for example "Activity 35% below normal for 10:00 (expected 600–720, now 410)";
  - a 24 h sparkline with a shaded normal band, where the band follows the house's own time-of-day baseline (the diurnal curve) and is not a flat line;
  - a small arrow or "since 07:00" note for the trend.
- **Wording template:** "[Metric] is [X%] [above/below] normal for [time/age of flock]. [Since when]. [Likely meaning]. [Recommended action]." Compute "normal" per house, flock age and hour of day, and say so in a details panel. Users need to trust the baseline.
- Use bullet-graph-style bars on the laptop/detail view when comparing several metrics per house (feeding activity, movement, mortality count, temperature if available). On the phone, prefer one headline delta plus a sparkline per card.
- Show a percentage when the baseline is meaningful, and an absolute count for rare events such as dead birds detected ("3 dead birds detected today; usually 0–1").

### Gaps
- I found no empirical study comparing bullet graphs, banded sparklines and text deltas for comprehension by low-data-literacy users on phones. This should be user-tested with Ghanaian farmers.
- Statistical baseline methods (rolling percentiles, seasonality) were out of scope.

## 4. Alarm design and alarm fatigue

### Takeaway
Industrial and clinical evidence agree that most alarms in poorly designed systems are non-actionable. Nurses and operators learn to ignore them, and that causes real harm. The fixes are:
- Every alarm must be actionable and have a defined response.
- Keep the rate low (on the order of one or fewer per 10 minutes for a full-time operator; far fewer for a farmer).
- Use few priority levels with high priority used sparingly (about 5%).
- Use persistence or delay before alerting, plus deduplication and grouping.
- Provide explicit acknowledge, snooze and resolve states.
- Write plain-language messages that state the recommended action.

### Cited Findings
- EEMUA 191 principle: every alarm should be useful, relevant to the operator and have a defined response. There should be no alarm without a predefined operator response, and alarms should leave enough time to act. — [UK HSE, Alarm management](https://www.hse.gov.uk/humanfactors/topics/alarm-management.htm); [ABB SCADA alarm management white paper](https://library.e.abb.com/public/72f20c70c7b44d889d463db81df5c38d/SCADA%20Alarm%20Management%20White%20Paper.pdf)
- EEMUA 191 is guidance, not a regulation, and contains no mandatory requirements. A 4th edition was published in November 2024. — [EEMUA 191 Ed.4 contents](https://eemua.org/getattachment/9d3f8071-55c3-49bf-a74a-3bf6ad4a2e0f/Contents-EEMUA-Publication-191-Edition4-November-2024.pdf); [ABB white paper](https://library.e.abb.com/public/72f20c70c7b44d889d463db81df5c38d/SCADA%20Alarm%20Management%20White%20Paper.pdf)
- Alarm rate benchmarks (ISA-18.2 / EEMUA 191 as summarised):
  - about 6 alarms per hour on average is "very likely acceptable";
  - about 12 per hour is the maximum manageable;
  - EEMUA's long-term steady-state target is about 1 alarm per 10 minutes;
  - an "alarm flood" is more than 10 alarms per 10 minutes.

  — [Chemical Engineering, "Alarm management by the numbers"](https://www.chemengonline.com/alarm-management-numbers/); [IChemE lead process-safety metrics](https://www.icheme.org/media/17392/lc-0151_21-lead-process-safety-metrics-alarm-rationalisation-final.pdf)
- ISA-18.2 suggested priority distribution: about 80% low, 15% medium, 5% high, with action limits at more than 25% medium or more than 15% high. A thesis found that real sites over-assign high priority, at 5–6 times the recommended share. — [Emerson DeltaV "Alarm management by numbers"](https://d1-live.emerson.com/documents/automation/article-alarm-management-by-numbers-deltav-en-38292.pdf) (search summary only); [Hills thesis, USQ](https://sear.unisq.edu.au/31412/1/Guy_R_Hills.pdf)
- Joint Commission Sentinel Event Alert #50 (2013) estimates that 85–99% of alarm signals do not require clinical intervention. It reviewed 98 alarm-related sentinel events and notes that its voluntary database likely captures only a small share of them. Alarm management became a National Patient Safety Goal in 2014. — [Joint Commission SEA 50](https://digitalassets.jointcommission.org/api/public/content/f65e5c9df2b94000a99445e0a7877007)
- The literature puts false clinical alarms at 72–99%. Note this measures false alarms, which differs from the Joint Commission's "non-actionable" measure. — [NCBI Bookshelf NBK555522](https://www.ncbi.nlm.nih.gov/books/NBK555522/)
- Intervention evidence (several sources are secondary summaries):
  - A team-based adult ICU intervention adjusted default arrhythmia and SpO2 thresholds. Total alarms fell by 40%, non-actionable parameter alarms by 47% and arrhythmia alarms by 46%. — [AHRQ PSNet](https://psnet.ahrq.gov/issue/team-based-intervention-reduce-impact-nonactionable-alarms-adult-intensive-care-unit)
  - In a review, lowering the SpO2 limit to 88% with a 15 s delay cut alarms by more than 80%. Combining default changes with delays gave the largest reductions. — [AHRQ PSNet perspective](https://psnet.ahrq.gov/perspective/reducing-safety-hazards-monitor-alert-and-alarm-fatigue)
  - Customisation software in a 56-bed medical ICU reduced medium-priority HR, RR and arterial pressure alarms by 9.3%, 11.8% and 15.9%. — [PMC article](https://pmc.ncbi.nlm.nih.gov/articles/PMC10512988/)
  - Not all interventions work. A reminder-based intervention that asked nurses to adjust thresholds increased alarm frequency, and Mayo signage interventions gave a non-significant 16.9% reduction. — [PMC6193710](https://pmc.ncbi.nlm.nih.gov/articles/PMC6193710); [PMC10357676](https://pmc.ncbi.nlm.nih.gov/articles/PMC10357676/)
- IT operations practice (PagerDuty):
  - Pause alerts with defined thresholds before creating an incident, and suppress non-actionable noise.
  - Deduplicate repeated signals from one source using an alert key.
  - Group related alerts into one incident. Wider time windows risk over-grouping.
  - Review noisy alerts weekly.

  — [PagerDuty, Reduce noise](https://www.pagerduty.com/ops-guides/ops-practices/reduce-noise/); [PagerDuty Alert Grouping docs](https://support.pagerduty.com/docs/alert-grouping); [Intelligent Alert Grouping](https://support.pagerduty.com/docs/intelligent-alert-grouping)
- Use deduplication for one noisy monitor, and grouping for one incident that triggers several monitors. — [Rootly docs](https://docs.rootly.com/alerts)

### Inferences
- **Alert budget for a farmer.** One person who is not a full-time operator should get far fewer interruptions than ISA-18.2's per-operator benchmarks. Treat "act now" push notifications as rare (target well under one per day per farm in normal operation) and measure it. Track the share of alerts the farmer marks "not useful" as a KPI, similar to the clinical "non-actionable" rate.
- **Use 3 levels at most.** Act now (interrupt with push/SMS), Watch (shown on the Houses page, no interruption), and Info (history only). Keep "Act now" to about 5% of alert events, in line with ISA-18.2.
- **Use persistence and delay before alerting**, the strongest clinical lever. For example, only raise "low activity" if it persists for N minutes and is confirmed across several camera frames. Re-alert only on escalation, not on repetition.
- **Group by house and incident.** If one house shows low feeding, low movement and huddling together, that is one incident card ("Possible heat/illness problem in House 3") with the signals listed inside it, not three alerts. Deduplicate repeated detections.
- **Lifecycle states:** New → Acknowledged ("I'm checking") → Snoozed (with a time limit and reason, auto-expiring) → Resolved (by the user, or automatically when the signal returns to normal, shown as "Recovered at 11:20"). Show who acknowledged it if multiple workers use the app.
- **Message template (plain language, with an action):** "House 3: birds much less active than normal for 10 am (−40%) for 30 min. Possible heat stress or illness. Check water and ventilation now. [I'm checking] [Snooze 1 h] [Not a problem]". The "Not a problem" feedback doubles as a false-alarm signal for tuning the AI.
- Let the farmer tune sensitivity per house only within guarded bounds, and audit it. The clinical evidence shows that ad-hoc threshold changes can backfire.

### Gaps
- The exact ISA-18.2 and EEMUA 191 tables were not retrieved (the Emerson PDF host was blocked). The rate and priority numbers come from secondary summaries. Note that the benchmarks are for full-time control-room operators, not occasional users.
- No AI/computer-vision-specific alarm fatigue studies were retrieved, for example on false positives in livestock monitoring.
- I found no authoritative primary source on snooze/acknowledge UX patterns. PagerDuty docs focus on grouping and deduplication.

## 5. Mobile-first design for field workers, including the Ghana context

### Takeaway
Design for one-handed, outdoor, glance use on a mid- or low-end Android phone with patchy, paid-for data:
- high-contrast dark-on-light screens, with no reliance on subtle hues;
- touch targets of at least 48 dp (bigger for primary actions);
- a cached, offline-capable view that always says how old its data is;
- lightweight payloads;
- a notification strategy that does not assume the app is open or that data is always on.

### Cited Findings
- **Target sizes.** WCAG 2.2 SC 2.5.8 Target Size (Minimum, AA) is 24×24 CSS px, with spacing and inline exceptions. SC 2.5.5 (Enhanced, AAA) is 44×44 CSS px, and W3C suggests aiming for 2.5.5 on important controls. WCAG 2.2 was published on 5 October 2023. — [W3C Understanding 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum); [W3C Understanding 2.5.5](https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced); [What's new in WCAG 2.2](https://w3.org/WAI/standards-guidelines/wcag/new-in-22/)
- Android/Material: touch targets should be at least 48×48 dp (about 9 mm). The visible icon can be smaller if the tappable area is 48 dp. Apple HIG: 44×44 pt (about 7 mm). — [Google Android Accessibility Help, Touch target size](https://support.google.com/accessibility/android/answer/7101858); [CVS Health Android accessibility techniques](https://github.com/cvs-health/android-view-accessibility-techniques/blob/main/doc/basics/MinimumTouchTargetSize.md)
- Field-app practitioners suggest 50–60 px targets for gloved or dirty hands. (Practitioner advice, not a standard.) — [Glance, designing apps for construction workers](https://thisisglance.com/learning-centre/how-should-i-design-apps-for-construction-workers)
- **Sunlight.**
  - Practitioners recommend dark text on light backgrounds at about 7:1 contrast (WCAG AAA level, above the 4.5:1 AA minimum). Light backgrounds reflect more light, and bright blues and greens can nearly vanish in sunlight. Avoid shadows and gradients on text and buttons, and use body text of 16 px or more. — [Glance](https://thisisglance.com/learning-centre/how-should-i-design-apps-for-construction-workers)
  - Ambient light raises the black level and cuts the effective contrast. — [Grayhill, sunlight readability testing](https://grayhill.com/blog/how-sunlight-readability-testing-ensures-clear-reliable-visual-interfaces/)
  - Hardware alone is not sufficient. Use high luminance contrast and offer user-selectable sunlight modes. — [iVolve, Industrial UX: Sunlight Susceptible Screens](https://ivolve.com/?p=2297)
  - In an SAP case study, a low-contrast scheme "failed completely" when tested in the sun. — [SAP blog](https://blogs.sap.com/2017/03/01/inside-a-fridge-or-out-on-a-tennis-court-how-the-environment-affects-user-experience/)
  - Caveat: I found no formal sunlight-UI standard.
- **Offline and stale data.**
  - Map freshness states to cues ("fresh", "possibly outdated", "likely wrong", "unknown"). Show a concrete "as of" time rather than a vague "stale" label, and size the indicator to the risk (global banner versus per-value icon). — [Cursa, Resilient UX](https://cursa.app/en/page/resilient-ux-stale-indicators-queued-actions-and-graceful-degradation)
  - Google's Open Health Stack (designed for low-connectivity health apps) says to use timestamps sparingly and only where critical (for example on a patient card), not per field. Avoid excessive precision for data more than 24 h old. — [Google Open Health Stack, Offline & Sync guidelines](https://developers.google.com/open-health-stack/design/offline-sync-guideline)
  - web.dev offline UX guidelines suggest prominently showing the last update time where data freshness matters. — [web.dev Offline UX design guidelines](https://web.dev/articles/offline-ux-design-guidelines)
  - Showing cached, possibly stale data beats a blank screen with a spinner. — [LogRocket](https://blog.logrocket.com/?p=209463)
- **Ghana data cost and devices.**
  - An NCA study (April 2024) put the average cost of 1 GB at GH₵6.30 (about US$0.49). The cheapest plan was US$0.08 and the most expensive US$1.29. Ghana ranks 3rd cheapest in Sub-Saharan Africa per cable.co.uk. — [NCA, The Cost of 1GB of Data in Ghana](https://www.nca.org.gh/wp-content/uploads/2024/07/The-Cost-of-1GB-of-Data-in-Ghana.pdf)
  - Android has roughly 67–71% of Ghana's mobile OS share and iOS about 29–33% (StatCounter, mid/late 2026; this is web-traffic sampling, so it skews towards urban and higher-income users). — [StatCounter Ghana mobile OS](https://gs.statcounter.com/os-market-share/mobile/ghana)
  - GSMA (2024): almost two-thirds of people in Sub-Saharan Africa use the internet on their own smartphone or a 3G feature phone. Smartphone prices have fallen but remain unaffordable for many. — [GSMA State of Mobile Internet Connectivity 2024](https://gsma.com/r/wp-content/uploads/2024/10/The-State-of-Mobile-Internet-Connectivity-Report-2024.pdf); [GSMA Mobile Economy SSA 2023](https://www.gsma.com/mobileeconomy/wp-content/uploads/2023/10/20231017-GSMA-Mobile-Economy-Sub-Saharan-Africa-report.pdf)
  - GSMA's September 2025 Ghana report calls for policy action to cut supply costs and speed up adoption. — [GSMA Ghana report](https://www.gsma.com/about-us/regions/africa/wp-content/uploads/2025/08/GSMA_Ghana-Report_September.pdf)
- **Notification channels in Ghana agriculture.**
  - Ghanaian agri-advisory projects mostly use SMS, IVR, radio or field agents. — [Abdulai et al. 2023, Agriculture & Food Security](https://link.springer.com/content/pdf/10.1186/s40066-023-00416-6.pdf)
  - WhatsApp (text and audio) and SMS have been tested for weather/climate information in Ada East District, with usability challenges for smallholders. — [FAO AGRIS record](https://agris.fao.org/search/en/records/690c7c6fe36ca628435ff184)
  - The evaluation of Vodafone Farmers Club found low reach, with poor and female farmers excluded by phone access, and phone ownership and electricity for charging as preconditions. — [IDS evaluation](https://www.ids.ac.uk/publications/external-evaluation-of-mobile-phone-technology-based-nutrition-and-agriculture-advisory-services-in-africa-and-south-asia-desk-review-smallholder-farming-nutrition-and-m-agriculture-services-in-gh/)
  - Low technical skills were a barrier for Esoko users. — [EUR thesis](https://thesis.eur.nl/pub/55705/Atanga-Sam-Nicholas_MA_2019_20_AFES.pdf)

### Inferences
- **Phone layout:**
  - one-column cards and full-width tappable rows;
  - primary actions (I'm checking / Snooze) as at least 48 dp buttons in the lower half of the screen for thumb reach;
  - no hover-dependent information;
  - text at least 16 px, with the status word at least 18–20 px bold;
  - a high-contrast "sun mode" or a default that passes 7:1 for text.
- **Persistent freshness line at the top:** "Updated 10:42 (3 min ago)". When stale: "Offline — showing data from 09:15". Each house card also shows its own camera/device freshness, because one camera can be offline while others are fine. Treat "no data" as its own visible state. It must never look like "Normal".
- **Data-light design:** load the Houses list as a small JSON summary with sparklines rendered client-side or as tiny SVGs. Load camera snapshots or video only on tap (details-on-demand), with an explicit "Load image" option on cellular. Cache the last summary so the page opens offline. Because users pay for data (GH₵6.30/GB on average), avoid auto-playing video.
- **Notifications:** do not depend on web push alone. Web push on iOS needs an installed PWA, and many users won't keep a browser tab active. Use tiered channels:
  - Act now: push plus SMS fallback (works without data), with WhatsApp as an option where the user prefers it.
  - Watch: in-app only.
  - Optionally, a daily summary.

  Keep SMS text self-contained (house, problem, action) because the user may not be able to open the app.
- Support offline queueing of acknowledge/snooze actions, with a "will sync" indicator.

### Gaps
- No Ghana-specific GSMA figures on smartphone penetration among farmers were retrieved (gsma.com fetch was blocked), nor any figures on WhatsApp penetration in Ghana.
- I found no Ghana evidence comparing push, SMS and WhatsApp for time-critical alerts. The note about web push on iOS needing an installed PWA comes from background knowledge, not a source retrieved in this session, and should be verified.
- I found no study on glove or wet-hand touch accuracy beyond practitioner advice.

## 6. Information density, progressive disclosure, overview → zoom → details

### Takeaway
Follow Shneiderman's mantra. The Houses list is the overview, a house detail page is the zoom, and camera frames, evidence clips, history and baselines are details on demand. Keep the overview to what fits on one phone screen for a typical small farm, roughly 4–8 compact house cards, using strict exception-first sorting so that larger farms still put the critical houses at the top. Density should come from compact, high-data-ink encodings (sparklines, bullet bars), not from more widgets.

### Cited Findings
- "Overview first, zoom and filter, then details-on-demand", plus the tasks relate, history and extract. — [Shneiderman 1996](https://webspace.science.uu.nl/~telea001/uploads/VACourse/Shneiderman96.pdf)
- A dashboard should fit on a single screen and be monitorable at a glance. — [Few, "Why Most Dashboards Fail"](https://blogs.ischool.berkeley.edu/i247s13/files/2013/02/WhyMostDashboardsFail.pdf)
- Sparklines and bullet graphs pack a lot of information into a small space. — [Tufte](https://www.edwardtufte.com/notebook/sparkline-theory-and-practice-edward-tufte/); [Few bullet graph spec](https://www.telerik.com/docs/default-source/blogs-docs/bullet_graph_design_spec-pdf)
- HP-HMI uses a display hierarchy, with Level 1 as the overview and deeper levels for unit detail and diagnostics. — [Tatsoft ISA-101 how-to](https://docs.tatsoft.com/display/FX/ISA-101+HMI+Compliance+How-to); [Control.com, Going Gray](https://control.com/technical-articles/going-gray/)
- Timestamps should be used sparingly, only where critical (for example on the card), and not on every field. — [Google Open Health Stack](https://developers.google.com/open-health-stack/design/offline-sync-guideline)

### Inferences
- **Level 1, Houses (overview):**
  - a farm summary line;
  - ranked house cards (status chip, one plain-language finding, a banded sparkline, last-updated time);
  - Normal houses can collapse to one-line rows ("House 1 · Normal · 2 min ago").
  - Laptop: a grid or table of houses × key metrics, with exceptions highlighted and normal cells neutral.
- **Level 2, House detail:** the active incident card(s) with actions. Then per-metric bullet graphs or sparklines against normal, and the camera status.
- **Level 3, Evidence and diagnostics:** camera snapshots or short clips that triggered the alert, model confidence, history timeline, and how the baseline was computed.
- Filtering is mostly unnecessary for a small farm. Sorting by severity is the filter. Add a "Show only problems" toggle if a farm has more than about 8 houses.

### Gaps
- I found no authoritative numeric limit for "items per screen" on mobile monitoring views. The 4–8 card guidance is an inference from the single-screen principle and typical phone viewport height, not a cited standard.
- I found no NN/g article on mobile dashboards or alerts retrievable in this session (nngroup.com fetch was blocked).
