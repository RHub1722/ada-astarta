"""Find gold stars and moons on the curtain background and write their positions as JSON."""
import json
import sys
from collections import deque

import numpy as np
from PIL import Image, ImageDraw

src, out_json, out_dbg = sys.argv[1], sys.argv[2], sys.argv[3]
img = Image.open(src).convert("RGB")
W, H = img.size
a = np.asarray(img).astype(np.float32)
R, G, B = a[..., 0], a[..., 1], a[..., 2]

row_r, row_b = R.mean(axis=1), B.mean(axis=1)
band_top = H
for y in range(int(H * 0.5), H):
    if row_r[y] > row_b[y] * 1.15 and row_r[y] > 60:
        band_top = y
        break

bright = (R + G + B) / 3
mask = (((R + G) / 2 - B) > 55) & (bright > 120)
mask[band_top - int(H * 0.012):, :] = False

seen = np.zeros_like(mask)
items = []
for y0, x0 in zip(*np.nonzero(mask)):
    if seen[y0, x0]:
        continue
    queue, pts = deque([(y0, x0)]), []
    seen[y0, x0] = True
    while queue:
        y, x = queue.popleft()
        pts.append((y, x))
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < H and 0 <= nx < W and mask[ny, nx] and not seen[ny, nx]:
                seen[ny, nx] = True
                queue.append((ny, nx))
    if len(pts) < 4:
        continue
    p = np.array(pts)
    cy, cx = p.mean(axis=0)
    radius = max(np.ptp(p[:, 0]) + 1, np.ptp(p[:, 1]) + 1) / 2
    items.append({
        "x": round(float(cx) / W, 4), "y": round(float(cy) / H, 4), "r": round(float(radius) / W, 4),
        "peak": round(float(bright[p[:, 0], p[:, 1]].max()) / 255, 3),
        "type": "moon" if radius > W * 0.011 else "star",
    })

items.sort(key=lambda i: -i["r"])
with open(out_json, "w", encoding="utf-8") as f:
    json.dump({"width": W, "height": H, "bandTop": round(band_top / H, 4), "count": len(items), "items": items}, f)

dbg = img.copy()
draw = ImageDraw.Draw(dbg)
for it in items:
    x, y, r = it["x"] * W, it["y"] * H, max(it["r"] * W, 3)
    draw.ellipse([x - r - 2, y - r - 2, x + r + 2, y + r + 2], outline=(255, 0, 0) if it["type"] == "moon" else (0, 255, 0), width=2)
draw.line([0, band_top, W, band_top], fill=(255, 0, 255), width=2)
dbg.save(out_dbg)
print(f"{W}x{H} bandTop={band_top / H:.3f} stars={sum(i['type'] == 'star' for i in items)} moons={sum(i['type'] == 'moon' for i in items)}")
