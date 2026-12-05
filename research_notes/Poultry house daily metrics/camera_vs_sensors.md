# Camera vs. Cheap Sensors vs. Manual Logging for Per-House Poultry Metrics

> Method note: these notes come from web-search result snippets (Dec 2026). Full-text fetches were blocked in this session (pmc.ncbi.nlm.nih.gov, accessagric.com and africaprize.raeng.org.uk did not resolve), so figures are taken from abstracts and snippets rather than read in context from the full papers. Accuracy figures come from different datasets, metrics (accuracy vs. mAP vs. recall) and camera setups, so they **cannot be compared directly**. Most come from research settings rather than commercial deployments.

## Summary matrix: where each number on the Houses page should come from

| Metric | Camera? | Best-reported accuracy (research) | Recommended source for a camera-first app |
|---|---|---|---|
| Bird count (whole house) | Partial: works per camera field-of-view, not whole house | Count near-perfect at low and medium density, degrading at high density (PCCNet); YOLOv5x-hen >0.95 accuracy (cage-free) | **Manual** (placed count minus logged deaths, culls and sales) is the source of truth. Camera density or count is an estimate or cross-check. |
| Dead / immobile birds | Yes (alerts) | 86.7% to 96.7% detection accuracy; recall up to 0.972 | Camera **alert** ("possible dead bird at cam 2"), plus **manual** count of dead birds removed. |
| Activity / movement | Yes (strong) | eYeNamic activity correlates with gait score at r = -0.76 | **Camera**, shown as a relative index against the flock's own baseline. |
| Distribution / huddling / clustering | Yes | Uses eYeNamic distribution index (about 1x1 m cells) | **Camera**, shown as an index. |
| Feeding behaviour / feeder visits | Yes (time at feeder) | Feeding time 0.895 to 97.9% accuracy | **Camera**, as time or occupancy at feeders. It does NOT give kg eaten. |
| Drinking visits | Yes, less reliable | Drinking time 85.4% to 0.9 accuracy | **Camera**, as an occupancy index. It does NOT give litres. |
| Heat-stress behaviours (panting / open beak, wing spreading) | Yes for open-beak/panting; wing spreading is little studied | Heat-stress behaviours P 95.95%, R 94.13%, mAP 97.67% (hens) | **Camera** behaviour index combined with a **sensor** temperature/humidity reading. |
| Body weight (mean) | Yes, with dedicated systems | About 5 to 8% error (research); vendor claims >95 to 97% for mean weight | **Camera** estimate where calibrated. Otherwise a **manual** weekly sample weigh. |
| Uniformity (CV%) | Weak, rarely validated | No solid figure found | **Manual** sample weighing. Show a camera estimate only as experimental. |
| Egg count (layers) | Floor eggs yes; conveyor counting is possible but not well validated | Floor eggs: 88% mAP to 98.1% accuracy (controlled) | **Manual** daily eggs collected or crates (source of truth). Camera for floor-egg alerts. |
| Air temperature | **No** | — | **Sensor** (SHT31 / DHT22 / BME280). |
| Relative humidity | **No** | — | **Sensor**. |
| Ammonia | **No** | — | **Sensor** (MQ-137, indicative only) or a manual smell or test-strip score. |
| Water intake (litres) | **No** | — | **Sensor** (pulse or ultrasonic water meter) or **manual** tank readings. |
| Feed intake (kg) | **No** | — | **Manual** bags used per day, or a **load cell** on the hopper or bin. |

---

## 1. Published accuracy of computer vision (CV) per metric

### Takeaway
Cameras measure **behaviour and spatial patterns** reliably: activity, distribution or huddling, time at feeders and drinkers, dead or immobile birds, and open-beak panting. They give **estimates** of body weight and local counts. Reported accuracies are usually 85 to 98%, but mostly from controlled or single-farm datasets. Reviews say fully automated commercial monitoring is not yet solved.

### Cited Findings

**Counting birds**
- DFCCNet (density-map counting): YOLOv5x counted well under light occlusion but struggled when occlusion was heavy. Density-map methods did better in dense scenes. In sparse scenes, density maps were not better than YOLOv5x. — [DFCCNet, Animals 2023](https://doi.org/10.3390/ani13233729)
- PCCNet (point-supervised counting): near-perfect counts at low and medium stocking densities. It was robust to occlusion by drinkers, but performance degraded when density was very high. — [PCCNet, ScienceDirect 2025](https://www.sciencedirect.com/science/article/pii/S2772375525000292)
- MGLCNet (2026): detection-based counting "becomes increasingly difficult under severe overlap, occlusion, and high flock density". — [MGLCNet, Springer 2026](https://link.springer.com/article/10.1007/s44443-026-01509-5)
- Caged chickens (YOLOv8): too many chickens in a cage can lead to undercounting. The authors propose robotic rechecking. — [Animals 2025, 15(6):853](https://www.mdpi.com/2076-2615/15/6/853)
- Cage-free hens: YOLOv5x-hen reached >0.95 accuracy across lighting, angles and ages, but struggled with high density and occlusion by equipment (cited in a review). — [CV narrative review (ScienceOpen copy of PMC article)](https://www.scienceopen.com/document_file/1d8d511c-064d-456a-9f35-ef7a28ce4dd9/PubMedCentral/1d8d511c-064d-456a-9f35-ef7a28ce4dd9.pdf)

**Dead or immobile bird detection**
- YOLO vs. transformer detectors on farm inspection images: YOLO26-L had the highest dead-class mAP50-95 (0.912 ± 0.003). RT-DETR-L had the highest dead-broiler recall (0.972 ± 0.001). Leading models performed comparably. — [PubMed 43022403](https://pubmed.ncbi.nlm.nih.gov/43022403/)
- Caged broilers with infrared and visible image fusion: 96.67% detection success rate on a commercial farm (mAP reported at 99.7%). — [Measurement, ScienceDirect 2025](https://www.sciencedirect.com/science/article/abs/pii/S0263224125028611)
- High-density houses with high-resolution video, semantic segmentation and temporal modelling: overall accuracy 88.64% on a mixed dead/live test set. — [PMC13141723](https://pmc.ncbi.nlm.nih.gov/articles/PMC13141723/)
- Video combined with each bird's movement history: 86.7% accuracy. Heavy occlusion of dead birds limits any vision method. — [Agriculture 2025, 15(3):225](https://doi.org/10.3390/agriculture15030225)
- Improved YOLOv3 inspection system for large farms: mAP 98.6%, recall 96.8%, precision 95.0%. — [Agriculture 2022, 12(8):1176](https://doi.org/10.3390/agriculture12081176)
- 2026 scoping review: vision and sound systems dominate broiler precision livestock farming (PLF), and several show high accuracy for detecting dead birds. Thermal imaging appears useful only for detecting *young* dead birds. — [Food Control 2026, ScienceDirect](https://www.sciencedirect.com/science/article/pii/S0956713526001398)
- Commercial example: Faromatics ChickenBoy is a ceiling-rail robot, one per house, with visible and thermal cameras, sound, and temperature/RH/air-speed/CO2 sensors. It detects dead birds and leaking nipple drinkers. — [WATTAgNet](https://www.wattagnet.com/articles/35898-a-robot-that-watches-over-and-analyzes-broiler-houses); [Compasslist](https://compasslist.com/amp/insights/faromatics-chickenboy-robot-brings-smart-analytics-to-poultry-farming)

**Activity / distribution (eYeNamic by Fancom)**
- The activity index is pixel change between images over time. Activity density is computed by comparing images taken by the same camera 1 second apart. — [KU Leuven (lirias)](https://lirias.kuleuven.be/retrieve/546170); [J. Agric. Eng. 2013](https://doaj.org/article/94b4709a33234b07b8cb2afe1252eb46)
- The distribution index measures how well birds are spread over the house, using image cells of about 1 x 1 m. The vendor-independent Flemish guidance says cameras should cover at least 10% of floor area and be placed so the footage represents the whole house. — [Proefbedrijf Pluimveehouderij brochure](https://lv.vlaanderen.be/sites/default/files/attachments/brochure_gezondheidsmonitoring_beelttechnologie_bij_vleeskuikens_0.pdf)
- Per-camera data are aggregated per house into per-minute averages of activity, occupation density and a distribution index. — [Flemish brochure (as above)](https://lv.vlaanderen.be/sites/default/files/attachments/brochure_gezondheidsmonitoring_beelttechnologie_bij_vleeskuikens_0.pdf)
- eYeNamic activity correlated with flock gait score: Spearman r = -0.76 (p<0.001), Silvera et al. 2017. It detected high gait scores (4 to 6) but not intermediate ones (2 to 3). — [UGA Extension C1256](https://secure.caes.uga.edu/extension/publications/files/pdf/C%201256_1.PDF)
- Deviations in activity and distribution have been used as early-warning signals (Kashiha et al. 2013). A 24-h sliding-window early-warning algorithm was tested on 3 Belgian farms. No detection-rate percentage was found. — [KU Leuven](https://lirias.kuleuven.be/retrieve/546170)

**Feeding and drinking behaviour**
- YOLOv5l with tracking: feeding-time accuracy 0.895, drinking-time accuracy 0.9. Active and inactive time were poor (0.545 and 0.505). — [Poultry Science Dec 2024 (DOAJ)](https://doaj.org/article/febfd66541db4e148c46a377c4ac0052)
- Camera systems measured overall feeding time with 97.9% accuracy and drinking time with 85.4% accuracy (research project reported in trade press). — [WATTAgNet](https://wattagnet.com/broilers-turkeys/broilers/article/15670259/broiler-welfare-can-be-monitored-with-imaging-technology)
- DenseNet-264 classifying 4 behaviours (feeding, drinking, standing, resting) reached about 90% at day 2. Feeding and drinking were classified better than standing and resting. An earlier drinking-only CNN reached 88.2%. — [Guo et al., Animals 2022, 12(23):3390](https://www.mdpi.com/2076-2615/12/23/3390)
- van der Eijk et al. (2022, Frontiers review): current CV is "not sufficient to allow the transition to fully automated monitoring in a commercial environment" for broiler welfare. — [WATTAgNet summary](https://wattagnet.com/broilers-turkeys/broilers/article/15670259/broiler-welfare-can-be-monitored-with-imaging-technology)

**Heat-stress behaviours**
- YOLO-HGP (YOLOv8n variant) for heat-stress behaviours in hens: Precision 95.952%, Recall 94.127%, mAP 97.667%. It also defines an open-beak ratio to track stress over time. — [Poultry Science Nov 2024 (DOAJ)](https://doaj.org/article/33a6334b1f4c4409af7eb8dc035d590c)
- Thermal plus visual YOLOv8 (Elmessery et al., Agriculture 2023): multi-class pathology detection including a "stressed (beaks open)" class reached thermal mAP50 = 0.988. This figure is for all classes, not heat stress alone. — [Agriculture 2023 (DOAJ)](https://doaj.org/article/fd5ad39b0b374e5a9786e8d2a40119f8)
- OM-YOLO (2025) detects open-mouth breathing in caged broilers and reports "superior detection accuracy". No numbers were visible in the snippet. — [PMC12466475](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12466475/)
- A Cascade R-CNN heat-stress study combined visual detection with temperature and humidity data. — [Agriculture 2023, 13(8):1527](https://mdpi.com/2077-0472/13/8/1527)
- A panting-based framework has been used to assess summer ventilation quality in layer houses. — [PMC12173049](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12173049/)

**Body weight**
- Depth camera with 12 geometric features on free-ranging broilers: about 7.8% error (Mortensen et al. 2016). — [Comput. Electron. Agric. 2016](https://www.sciencedirect.com/science/article/abs/pii/S016816991630076X)
- Top-view 2D imaging combined with a weighing platform: 5% error on the last day, vs. 14.1% for automatic weighing alone. — [ResearchGate](https://www.researchgate.net/publication/281475903_Improving_the_accuracy_of_automatic_broiler_weighing_by_image_analysis)
- Surface-area pixel methods: relative errors from 0.04% to 16.47%. — [ScienceDirect](https://sciencedirect.com/science/article/abs/pii/S0168169910000384)
- Overhead 2D video (Queen's University Belfast, 2025): including age improved accuracy. The system struggled with chicks under 5 days old. — [QUB PDF](https://pureadmin.qub.ac.uk/ws/files/629393097/1-s2.0-S2772375525000279-main.pdf)
- Feathers limit 2D accuracy. Thermal or 3D imaging may reduce the feather effect. — [UGA Precision Poultry](https://site.caes.uga.edu/precisionpoultry/2026/03/a-precision-poultry-weighing-system/)
- Birdoo (Cargill-backed, built by Knex): a shoe-box-sized camera hung about 4 ft above the floor with onboard AI. The vendor claims >95% accuracy with no calibration labour, and a Japfa trial showed 97% accuracy for mean weight over 9 months. Results are processed on the device into a text file, which helps with poor connectivity. **Vendor-associated claim, not independently verified.** — [Feed Strategy](https://www.feedstrategy.com/home/article/15536986/advances-in-poultry-weighing-simplify-supply-chain-planning)
- Low-cost cameras with AI to estimate broiler weight (FFAR-funded project). — [FFAR](https://foundationfar.org/?p=14735)

**Eggs**
- Floor eggs in cage-free houses: Faster R-CNN had recall 98.4 ± 0.4% and accuracy 98.1 ± 0.3% under simulated cage-free conditions. Light, egg cleanliness, colour and size vary in real houses. — [PMC7013917](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7013917/)
- YOLOv5x-egg reached 88% mAP (UGA). A related UGA CNN study reported 94.8% accuracy. The authors call for testing in commercial houses. — [UGA Precision Poultry](https://site.caes.uga.edu/precisionpoultry/2023/03/tracking-floor-eggs-in-cage-free-houses-with-machine-vision-technologies); [UT PLF PDF](https://plf.tennessee.edu/wp-content/uploads/sites/229/2024/01/Floor-egg-detection-with-machine-vision-in-cage-free-houses.pdf)
- Existing commercial egg counters can be 5 to 20% inaccurate. Dirt and closely grouped eggs hurt accuracy. The proposed design combines an IR beam, an ultrasonic sensor and a camera. — [WATTAgNet](https://wattagnet.com/articles/46276-computer-vision-could-improve-egg-counting-accuracy)

### Inferences
- For a camera-first app, the most defensible camera-derived numbers are **relative indices** (activity, distribution or huddling, feeder or drinker occupancy, panting ratio) compared with the same flock's history. Absolute numbers (exact bird count, kg weight, eggs) should be labelled as estimates.
- Dead-bird detection should trigger **alerts that a person confirms**, not an automatic mortality count. Recall is high (about 87 to 97%), but occlusion and false positives make it unsuitable as the official death tally.
- Huddling (cold) vs. dispersal or panting (heat) can be inferred from distribution and open-beak indices. Studies pair these with sensor temperature and RH to interpret them, as the Cascade R-CNN study did.

### Gaps
- No independent accuracy figures were found for Porphyrio (search only returned descriptions of its modular platform, which uses IoT sensors for environment and feed — [FAO Agritech Observatory](https://agritechobservatory.review.fao.org/ru/porphyrio)). No figures were found for Fancom's official problem-detection rate.
- No benchmarked accuracy was found for **wing-spreading** detection specifically.
- No validated camera method was found for flock **uniformity (CV%)**.
- No peer-reviewed figure was found for per-lane **conveyor egg counting** accuracy.

---

## 2. Practical constraints (coverage, density, lighting, dust, occlusion, camera count)

### Takeaway
A few ceiling cameras sample the house rather than see all of it. Research and commercial systems use 3 to 4 top-down cameras, or one moving robot, per house, aiming to cover at least 10% of the floor in representative spots. Density, occlusion by equipment, low or uneven light, and very young chicks are the main causes of errors.

### Cited Findings
- eYeNamic trials used 4 top-down ceiling cameras (Belgian trial) and 3 ridge-mounted cameras in another house. — [KU Leuven](https://lirias.kuleuven.be/retrieve/546170); [J. Agric. Eng.](https://agroengineering.org/jae/article/download/jae.2013.s2.e33/237/1026)
- Recommendation: monitor at least 10% of floor area, with footage representative of the whole house. — [Flemish brochure](https://lv.vlaanderen.be/sites/default/files/attachments/brochure_gezondheidsmonitoring_beelttechnologie_bij_vleeskuikens_0.pdf)
- ChickenBoy: one rail robot per house covers the whole house by moving. — [Compasslist](https://compasslist.com/amp/insights/faromatics-chickenboy-robot-brings-smart-analytics-to-poultry-farming)
- Birdoo: one camera unit hung about 4 ft above the floor (sampling area under the unit). — [Feed Strategy](https://www.feedstrategy.com/home/article/15536986/advances-in-poultry-weighing-simplify-supply-chain-planning)
- Density and occlusion degrade counting (DFCCNet, PCCNet, MGLCNet) and dead-bird detection (Agriculture 2025). — sources in Section 1
- Weight estimation error depends on age. It struggles with chicks under 5 days old, and some studies report error increasing with age. — [QUB](https://pureadmin.qub.ac.uk/ws/files/629393097/1-s2.0-S2772375525000279-main.pdf)
- Floor-egg detection is sensitive to light distribution and egg cleanliness. — [PMC7013917](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7013917/)
- Low-cost hardware: ESP32-CAM boards are sold in Ghana (e.g., Geek Electronics, "ESP32 Camera with base board"). — [geekelectronics.io](https://geekelectronics.io/shop/esp32-camera-with-base-board/)

### Inferences
- In open-sided West African houses with variable daylight and dust, expect lower accuracy than published results. Cameras will need regular lens cleaning and should not point directly into sunlight. Night monitoring needs IR-capable cameras.
- Present camera metrics as "from N cameras covering ~X% of floor" so users understand that the numbers come from a sample.

### Gaps
- No studies found specific to camera performance in open-sided tropical houses or under dust loads typical of West African farms.
- No official vendor guidance found on cameras per m² (Fancom).

---

## 3. What cameras cannot measure, and cheap sensors for it (costs, Ghana availability)

### Takeaway
Air temperature, RH, ammonia, litres of water and kg of feed need sensors or manual records. A DIY ESP32 node with an SHT31 or DHT22 costs about GH₵130 to 200 (about USD 10 to 15) in parts bought in Ghana. MQ-137 ammonia sensors are cheap but only indicative. Water metering by pulse or ultrasonic meter is useful because water intake tracks feed intake. Hopper load cells (HX711) are feasible but rarely validated on farms.

### Cited Findings

**Temperature / humidity**
- DHT22 in Ghana: ₵48 at Oku Electronics (in stock, nationwide delivery); ₵40 at Anycomponentlab (out of stock). — [Oku Electronics](https://okuelectronics.com/store/dht22-temperature-humidity-sensor/); [Anycomponentlab](https://anycomponentlab.com/product/dht22-temperature-humidity-sensor/)
- ESP32 in Ghana: GH₵78 (WROOM-32 chip, Nauvitel, Accra); GHS 122 (dev board, DaakyeTech); ₵140 (38-pin, Innovice, Kumasi); ₵165 (38-pin board) and ₵399 (starter kit) at DIYGH, Kumasi. — [Nauvitel](https://nauvitel.com/shop); [DaakyeTech](https://www.daakyetech.com/store/esp32-wroom-dev-board/); [Innovice](https://innovicetech.com/product-category/arduino-microcontroller/); [DIYGH](https://diygh.com/product-category/arduino-microcontrollers/)
- SHT31 (more accurate and robust than DHT22) at Western distributors: DFRobot breakout USD 8.90; Adafruit SHT31-D USD 13.95; about USD 10.60 each in a Newegg 3-pack. BME280: USD 12.54 (Mouser). These are **upper-bound** distributor prices. Generic modules are usually cheaper but no AliExpress prices were found. — [DFRobot via DigiKey](https://www.digikey.com/en/products/detail/dfrobot/sen0331/12324931); [Adafruit](https://www.adafruit.com/products/2857); [Mouser](https://www.mouser.com/c/sensors/sensor-development-tools/multiple-function-sensor-development-tools/?m=Soldered)
- Research ESP32 poultry controllers target 32 to 35 °C (brooding), 60 to 70% RH and NH3 below 50 ppm. They switch heaters, fans and sprinklers. — [Nature Sci. Rep. 2025](https://www.nature.com/articles/s41598-025-17074-2.pdf)
- A BME680-based (gas, RH, pressure, temperature) IoT early-warning system has been proposed for poultry in developing countries. — [PMC13577395](https://pmc.ncbi.nlm.nih.gov/articles/PMC13577395/)

**Ammonia**
- The MQ-137 is a metal-oxide (MOX) sensor, not electrochemical. In a lab chamber (Penn State), its average accuracy was within 1.4% of a 65.4 ppm IR-analyser reading. These were steady-state conditions. — [Sensors 2021 / PMC8512546](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8512546/)
- 2026 Indonesian broiler-house IoT study: the ammonia channel was the weakest sensor, with an average absolute error of 3.9 ppm. The paper inconsistently names it MQ-135/MQ-137. — [BIO Web of Conferences 2026](https://www.bio-conferences.org/articles/bioconf/pdf/2026/03/bioconf_icofa2026_04004.pdf)
- NERC field study of six low-cost NH3 sensors at a poultry site: outdoor sensor measurements were "not yet ready for routine use". Electrochemical sensors vary and have temperature and RH interference. — [NERC NORA](https://nora.nerc.ac.uk/id/eprint/540843/1/N540843JA.pdf)
- Electrochemical NH3 cells consume electrolyte when exposed, which limits service life at high exposure. — [USPTO patent 8152991](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/8152991)
- MQ137 breakout: USD 25.14 at Mouser (Soldered brand, non-stocked). — [Mouser](https://www.mouser.com/c/sensors/sensor-development-tools/multiple-function-sensor-development-tools/?m=Soldered)

**Water intake**
- Water consumption is closely correlated with feed consumption, so a drop flags reduced feed intake or illness. Ultrasonic meters are precise enough to monitor individual drinker lines. — [LSU AgCenter](https://www.lsuagcenter.com/articles/page1727107907552); [The Poultry Site](https://www.thepoultrysite.com/articles/benefits-of-using-ultrasonic-water-meters)
- A low-flow water monitoring system for commercial broilers was developed (J. Appl. Poult. Res. 2021). — [DOAJ](https://doaj.org/article/45e74524c128428faf5508613db3b731); [The Poultry Site](https://www.thepoultrysite.com/articles/researchers-develop-automated-water-measurement-system-for-poultry)
- YF-S201 Hall-effect pulse sensor: rated 1 to 30 L/min, about 2.25 mL per pulse (nominal). — [vishaworld listing](https://vishaworld.com/products/yf-s201-1-2-inch-water-flow-sensor); [EasyEDA](https://easyeda.com/component/ae0e2a5e609c4e4fb077fc3ea2c5d7e8)

**Feed intake**
- HX711 amplifier with load cells (e.g., 4 cells at 1 Hz; 20 kg cells) is a common DIY scale. Broiler-oriented Arduino/RPi systems read a load sensor on the feeder. — [Sensors 2026, 26(4):1279](https://www.mdpi.com/1424-8220/26/4/1279); [UDRU journal](https://technology.udru.ac.th/journal/assets/journals_details/dcd9313f3e6e03b2f9266cb04e256a29.pdf)

**Commercial integrated example**
- ChickenBoy combines cameras with temperature, RH, air-speed and CO2 sensors, plus add-on modules for weighing, stress, disease and litter nitrogen. — [WATTAgNet](https://www.wattagnet.com/articles/35898-a-robot-that-watches-over-and-analyzes-broiler-houses)

### Inferences
- Minimum useful sensor kit per house: 1 ESP32 with SHT31 or DHT22. This is about GH₵130 to 200 using the Ghana prices above (DHT22 ₵48 + ESP32 ₵78 to 165), before enclosure, power and connectivity. Add a pulse or ultrasonic water meter on the house supply line next.
- Treat MQ-137 ammonia readings as a **trend or alarm indicator**, not ppm-accurate, unless calibrated. A daily manual "ammonia smell / eye irritation" score is a reasonable fallback.
- YF-S201's 1 L/min minimum flow may miss low-flow drinker-line demand (especially young chicks). Install it on the house main line or calibrate it against a tank. This is my inference and is not validated in the sources.
- Feed kg is most practically logged manually (bags x 50 kg or 25 kg). Hopper load cells are an optional upgrade.

### Gaps
- No Jumia Ghana listings were retrieved for these sensors. No Ghana prices were found for SHT31, BME280, MQ-137, HX711/load cells or water meters.
- No AliExpress (low-end) USD prices were retrieved.
- No published field validation of YF-S201 on poultry drinker lines.

---

## 4. African agritech poultry-monitoring examples (Ghana, Nigeria, Kenya)

### Takeaway
African products mostly sell **environmental sensor kits** (temperature, RH, air quality, water) via subscription or per-bird pricing, plus **record-keeping apps**. Camera or CV products are emerging in Kenya (e-Poultry, Poulguard), but no published accuracy or price was found.

### Cited Findings
- **PenKeep (Nigeria; Farm Support Innovation)**: solar-powered IoT device with 5 sensors (water temperature, water level, room temperature, air quality, humidity). Subscription about USD 15/month. Royal Academy of Engineering Africa Prize 2024 cohort. — [Context News / Thomson Reuters](https://www.context.news/climate-risks/solar-dry-soldier-fly-ai-africans-fight-hunger-with-innovation); [Taipei Times reprint](https://www.taipeitimes.com/News/biz/archives/2024/08/04/2003821730); [Africa Prize page](https://africaprize.raeng.org.uk/2024-cohort/adaeze-akpagbula)
- Farm Support Innovation markets in Nigeria, Ghana and Cameroon with Nigeria-built climate stations. A third-party listing says pricing is "one token per bird per production cycle" with no subscription. This is company-reported and unverified. — [fsinnovation.net](https://www.fsinnovation.net/); [liners.com listing](https://liners.com/farm-support-innovation)
- **e-Poultry (Kenya)**: platform for East African smallholders. Reports 20+ smart hardware devices deployed (solar cameras, sirens, IoT sensors). — [e-poultry.com](https://www.e-poultry.com/about/)
- **Poulguard Intelligence (Kenya)**: AI monitoring that tracks flock behaviour with cameras and computer vision. No specs or price found. — [UK-Kenya Shipping article](https://ukkenyashipping.co.uk/innovation-technologies-transforming-kenyas-poultry-industry/)
- **ProSect Feed (Ghana)**: described as a Ghanaian startup using IoT in livestock farming (page could not be fetched, so details are unverified). — [Access Agric](https://accessagric.com/prosect-feed-a-ghanaian-startup-transforming-livestock-farming-with-internet-of-things/)
- A Ghana "smart poultry farm" page lists sensors for temperature, RH, feed-bin level, movement index, water flow and NH3, with "15 to 20 sensors per house". It names no farm or company and is **unreliable**. — [yoursolutioner.com](https://www.yoursolutioner.com/news/news/Headquarter_Office/ghana-smart-poultry-farm-automation-feeding.html)

### Inferences
- The local price anchor is about USD 15/month (PenKeep) for a sensor subscription. A camera-first app should price at or below this, or bundle cameras plus a cheap temperature/RH node.

### Gaps
- No hardware purchase prices were found for PenKeep, e-Poultry or Poulguard.
- No Ghana-headquartered camera or CV poultry product was found.
- Farmerline and similar Ghanaian agritechs did not show up as poultry-monitoring offerings.

---

## 5. Metrics best recorded manually, and how products combine manual and sensor data

### Takeaway
Stock-flow and inventory numbers should be entered manually each day: dead birds removed, culls, birds sold, bags of feed used, eggs collected (crates), medication and vaccination, and sample weights. These are the ledger that cameras and sensors are checked against. Farm apps used in Ghana and elsewhere centre on exactly these daily entries.

### Cited Findings
- Koklo Nya (Ghana, commercial layers): daily egg collection per house and crate, deaths and treatments. Priced in cedis, with a Starter tier at ₵450/month. The site marks its pricing as "indicative placeholders". — [Koklo Nya](https://koklonya-marketing.pages.dev/)
- Cluck Mobile: egg production, mortality, medication, feeding, weight and finances. — [App Store](https://apps.apple.com/be/app/cluck-mobile/id6547871671)
- Easy Poultry & Chicken Manager: daily egg collection, mortality, feed use and stock. — [App Store](https://apps.apple.com/us/app/-/id6469481170)
- Other record apps (Kukufarm, Broiler Plus, My Poultry Manager, 123Poultry) log eggs, mortality and feed. — [Kukufarm](https://apps.apple.com/us/app/kukufarm/id6478126331); [Broiler Plus](https://apps.apple.com/in/app/broiler-plus/id6479211532); [123Poultry](https://apps.apple.com/gb/app/123poultry/id1560301990)
- Porphyrio is a modular platform combining farm management (records) with IoT data on environment and feed. — [FAO Agritech Observatory](https://agritechobservatory.review.fao.org/ru/porphyrio)
- Birdoo outputs on-device text files, so it can sync later on poor connectivity. — [Feed Strategy](https://www.feedstrategy.com/home/article/15536986/advances-in-poultry-weighing-simplify-supply-chain-planning)
- Existing automated egg counters can be 5 to 20% off, which supports keeping manual crate counts as the reference. — [WATTAgNet](https://wattagnet.com/articles/46276-computer-vision-could-improve-egg-counting-accuracy)

### Inferences
- Suggested Houses-page provenance model:
  - **Manual (daily):** dead removed, culls, birds sold or moved, feed bags used, eggs collected (crates + loose), cracked or dirty eggs, water tank readings (if no meter), meds and vaccines, weekly sample weight (for uniformity).
  - **Derived from manual:** birds alive = placed − cumulative dead − culls − sold. Also mortality %, feed per bird per day, FCR (with weights) and hen-day production %.
  - **Camera:** activity index, distribution or huddling index, feeder and drinker occupancy, panting/open-beak index, dead or immobile bird alerts (to be confirmed by a person), estimated mean weight (if calibrated), floor-egg alerts.
  - **Sensor:** temperature, RH, (indicative) NH3, water litres, optional hopper kg.
- Cross-checks the app can run: camera dead-bird alerts vs. manual deaths logged; water litres vs. feed bags (water:feed ratio); camera feeder occupancy vs. feed logged; panting index vs. temperature and RH.

### Gaps
- No public documentation was found describing how a specific commercial product reconciles camera alerts with manual mortality entries.
- No evidence was found on adoption or usage rates of these apps among Ghanaian farmers.
