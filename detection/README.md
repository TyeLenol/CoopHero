# Bird detection (spike)

Finds chickens in camera video, follows each one over time, and flags birds
that have barely moved. Output uses the same shape as `COOPHERO_DEMO.birds`
in `assets/js/demo-data.js`, so the pages can show it.

This is the KAN-24 spike: it checks whether a stock model is good enough
before training our own (KAN-14).

## Set up (CPU is fine for testing)

```bash
python3 -m venv .venv
.venv/bin/pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu
.venv/bin/pip install -r requirements.txt
```

## Run

```bash
.venv/bin/python detect.py path/to/video.mp4 --camera A1 --start 10 --seconds 30
```

Results go to `out/`. Videos, weights and `out/` are not committed.

## Model and licence

- Stock model: Ultralytics YOLO11 (`yolo11s.pt`, downloaded on first run).
  It knows "bird" but not "chicken", so it misses birds in crowded houses.
- Licence: Ultralytics is **AGPL-3.0**. Fine for testing. Shipping it in a
  closed product needs their paid licence, or a switch to an Apache-2.0
  model such as RT-DETR (Hugging Face `PekingU/rtdetr_r18vd`).
- Next step (KAN-14): fine-tune on labelled poultry-house pictures (for example
  datasets on Roboflow Universe), then on our own cameras' footage.

## Test videos

Free-licensed clips from Wikimedia Commons; credit them if shown:

- "56.000 kippen leggen 40.000 eieren per dag", CC BY-SA 3.0, Wikimedia Commons.
