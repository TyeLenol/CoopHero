"""Find and follow birds in a poultry-house video (KAN-24 / KAN-6 spike).

Runs a YOLO model with ByteTrack over a video, follows each bird over time,
and flags birds that have barely moved. Writes, for one camera:

  <out>/<camera>.jpg   the last frame looked at (what the page shows)
  <out>/<camera>.json  birds in that frame, in the same shape as
                       COOPHERO_DEMO.birds (x, y, w, h are % of the frame,
                       x/y the top-left corner; status ok | watch | alert)
  <out>/<camera>-boxes.jpg  the same frame with boxes drawn, for checking

Usage:
  python detect.py VIDEO --camera A1 [--model yolo11s.pt] [--start 0]
                   [--seconds 30] [--fps 2] [--out out/]

The stock COCO models have no "chicken" class; chickens come out as "bird"
(class 14). A model trained on poultry footage (KAN-14) will do far better
in a crowded house: pass it with --model and --classes.
"""

import argparse
import json
import math
from pathlib import Path

import cv2
from ultralytics import YOLO


def parse_args():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('video')
    p.add_argument('--camera', required=True, help='camera id, e.g. A1')
    p.add_argument('--model', default='yolo11s.pt')
    p.add_argument('--classes', type=int, nargs='*', default=[14], help='COCO 14 = bird')
    p.add_argument('--conf', type=float, default=0.15)
    p.add_argument('--start', type=float, default=0, help='seconds into the video')
    p.add_argument('--seconds', type=float, default=30, help='how much video to watch')
    p.add_argument('--fps', type=float, default=2, help='frames looked at per second')
    p.add_argument('--still', type=float, default=0.03,
                   help='moved less than this share of its own size per second = still')
    p.add_argument('--out', default='out')
    return p.parse_args()


def main():
    a = parse_args()
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)

    cap = cv2.VideoCapture(a.video)
    vid_fps = cap.get(cv2.CAP_PROP_FPS) or 25
    step = max(1, round(vid_fps / a.fps))
    first = int(a.start * vid_fps)
    last = first + int(a.seconds * vid_fps)
    cap.set(cv2.CAP_PROP_POS_FRAMES, first)

    model = YOLO(a.model)
    tracks = {}  # id -> list of (t, cx, cy, w, h)
    frame = None
    result = None
    n = first
    while n < last:
        ok, img = cap.read()
        if not ok:
            break
        if (n - first) % step == 0:
            r = model.track(img, persist=True, classes=a.classes, conf=a.conf,
                            tracker='bytetrack.yaml', verbose=False)[0]
            t = (n - first) / vid_fps
            if r.boxes.id is not None:
                for (cx, cy, w, h), tid in zip(r.boxes.xywh.tolist(), r.boxes.id.int().tolist()):
                    tracks.setdefault(tid, []).append((t, cx, cy, w, h))
            frame, result = img, r
        n += 1
    cap.release()
    if frame is None:
        raise SystemExit('no frames read: check the video path and --start')

    H, W = frame.shape[:2]
    watched = a.seconds
    birds = []
    if result.boxes.id is not None:
        for (x1, y1, x2, y2), tid, conf in zip(result.boxes.xyxy.tolist(),
                                               result.boxes.id.int().tolist(),
                                               result.boxes.conf.tolist()):
            path = tracks.get(tid, [])
            span = path[-1][0] - path[0][0] if len(path) > 1 else 0
            size = max(x2 - x1, y2 - y1)
            moved = sum(math.dist(p[1:3], q[1:3]) for p, q in zip(path, path[1:]))
            speed = moved / size / span if span else None  # body lengths per second
            if speed is None or span < watched * 0.5:
                status, label = 'ok', 'just seen'
            elif speed < a.still:
                status, label = 'watch', f'still {round(span)}s'
            else:
                status, label = 'ok', 'active'
            birds.append({
                'id': tid,
                'x': round(100 * x1 / W, 1), 'y': round(100 * y1 / H, 1),
                'w': round(100 * (x2 - x1) / W, 1), 'h': round(100 * (y2 - y1) / H, 1),
                'status': status, 'label': label,
                'conf': round(conf, 2), 'seen_for_s': round(span, 1),
                'speed': None if speed is None else round(speed, 3),
            })

    cv2.imwrite(str(out / f'{a.camera}.jpg'), frame, [cv2.IMWRITE_JPEG_QUALITY, 82])
    drawn = frame.copy()
    for b in birds:
        x, y = int(b['x'] * W / 100), int(b['y'] * H / 100)
        w, h = int(b['w'] * W / 100), int(b['h'] * H / 100)
        colour = (0, 200, 255) if b['status'] == 'watch' else (60, 180, 60)
        cv2.rectangle(drawn, (x, y), (x + w, y + h), colour, 2)
        cv2.putText(drawn, f"#{b['id']} {b['label']}", (x, max(12, y - 4)),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.45, colour, 1, cv2.LINE_AA)
    cv2.imwrite(str(out / f'{a.camera}-boxes.jpg'), drawn, [cv2.IMWRITE_JPEG_QUALITY, 82])

    summary = {
        'camera': a.camera, 'video': Path(a.video).name, 'model': a.model,
        'start_s': a.start, 'watched_s': watched, 'frame': f'{a.camera}.jpg',
        'size': [W, H], 'birds_in_frame': len(birds), 'tracks_seen': len(tracks),
        'still': sum(b['status'] == 'watch' for b in birds), 'birds': birds,
    }
    (out / f'{a.camera}.json').write_text(json.dumps(summary, indent=1))
    print(f"{a.camera}: {len(birds)} birds in last frame, {len(tracks)} tracked, "
          f"{summary['still']} barely moving")


if __name__ == '__main__':
    main()
