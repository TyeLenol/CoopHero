# CoopHero

CoopHero is a poultry-house monitoring website for farms in Ghana. It gives farmers and farm managers a clear view of bird health, house conditions, camera activity, alerts, and daily records.

The repository includes a public product website and an interactive farm dashboard. The dashboard currently uses sample farm data by default, so the complete experience can be explored without cameras or a live backend.

![CoopHero landing page](docs/images/homepage.png)

## What the site does

### Public website

The landing page explains:

- Why early detection matters for poultry health
- How camera monitoring, comparison, and alerts work
- What farm staff should receive from the system
- Benefits such as fewer losses, lower medicine use, and steadier production
- The planned progression from bird-health alerts to feed, water, and mortality tracking

### Interactive demo dashboard

Open `dashboard.html?demo` to view a sample farm with four houses. The overview includes:

- Birds, deaths, temperature, feed, water, eggs, and alert totals
- Houses that need attention
- A camera view with normal, watch, and alert markers
- House-by-house status and daily measurements
- Temperature and feeding charts
- Links into detailed live-camera, house, alert, and report views

![CoopHero dashboard](docs/images/dashboard.png)

### Farm pages

| Page | Purpose |
| --- | --- |
| `dashboard.html` | Farm-wide overview, key numbers, camera preview, and charts |
| `live.html` | Switch between houses and cameras, show or hide detections, and enter full screen |
| `houses.html` | Compare houses and open a house-specific log or status view |
| `house.html` | View one house's problems, cameras, measurements, and daily logs |
| `alerts.html` | Review new and fixed alerts, filter them, and mark them as fixed |
| `alert.html` | Read an alert and its recommended on-farm checks |
| `reports.html` | Explore farm, comparison, house, and logging reports across several periods |
| `settings.html` | Configure the farm, houses, flocks, daily-log preferences, alert limits, and account |
| `login.html` | Sign in or request a password-reset email |
| `reset-password.html` | Set a new password from a Supabase reset link |

## Demo data and local settings

The sample farm is defined in `assets/js/demo-data.js`. It represents:

- Broiler and layer houses
- Bird counts and flock ages
- Deaths, feed, water, temperature, heat exposure, and egg counts
- Camera availability and detected bird activity
- High-priority, warning, offline-camera, and resolved alerts

Browser `localStorage` keeps settings and alert fixes made in the demo. This means names, house/flock configuration, daily logs, theme, alert preferences, and resolved items can be changed locally without a database.

When Supabase is not configured or unavailable, the demo remains usable. With Supabase configured, dashboard pages can require an authenticated user and sign-in/password flows can use Supabase Auth.

## Computer-vision spike

`detection/detect.py` is a separate Python spike for testing bird detection and motion tracking in poultry-house video.

It:

- Runs Ultralytics YOLO with ByteTrack
- Tracks birds across sampled video frames
- Marks birds with low movement as worth checking
- Writes a frame, a boxed frame, and JSON compatible with the dashboard demo shape

This is a prototype rather than the production camera pipeline. The stock model detects generic birds and may not perform well in crowded poultry houses; `detection/README.md` documents setup and the next fine-tuning step.

## Running the site

### Docker

The simplest setup uses Docker:

```bash
./run_coophero_docker.sh
```

Open `http://localhost:8080`.

For a live-mounted development copy that reflects edits without rebuilding:

```bash
./run_coophero_docker.sh dev
```

To stop and remove the container:

```bash
docker rm -f coophero-site-container
```

### Static development server

The site can also be served by any static HTTP server. For example:

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080`.

## Authentication setup

Supabase configuration is optional for the public and demo experience. To enable owner sign-in and password reset:

1. Create a Supabase project.
2. Put the project URL and anon public key in `assets/js/config.js`.
3. Disable public sign-up and create the owner account manually.
4. Configure the site and reset-password redirect URLs.

Full instructions are in [`docs/LOGIN_SETUP.md`](docs/LOGIN_SETUP.md).

## Development checks

Install the Node.js dependencies and run the repository checks:

```bash
npm ci
npm run lint
```

The lint command validates HTML, CSS, JavaScript, internal links, and cache-busting asset stamps.

GitHub Actions also builds the Docker image and smoke-tests the landing page and major static routes.

## Technology

- HTML and CSS
- Vanilla JavaScript
- Supabase Auth
- SVG and canvas-like DOM rendering
- nginx in Docker
- Ultralytics YOLO and ByteTrack for the detection spike
- GitHub Actions for linting and Docker smoke tests

## Repository map

```text
assets/
  css/        Page and component styles
  img/        Landing-page photography
  js/         Demo data, dashboard logic, cameras, reports, and auth
detection/    Optional Python bird-detection spike
docs/         Setup documentation and README images
nginx/        nginx configuration
reports/      Product and research reports
research_notes/
              Product-design and poultry-monitoring research
scripts/      Link and asset-stamp checks
```

## Image credits

Landing-page photographs come from Wikimedia Commons and are credited in the page and in [`assets/img/CREDITS.md`](assets/img/CREDITS.md). The README screenshots show the current demo interface.
