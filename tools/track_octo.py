"""Rebuild the Asset Viewer crawl from a local copy of Movie S2 (CREDITS.md).

From the repository root with OpenCV, NumPy, SciPy and a folder of JPEGs
numbered 000.jpg onward, run python tools/track_octo.py path/to/frames.
Input is 25 Hz, scaled to 720 pixels wide and cropped to 520x400 at (90,0).
Keep the movie and all images outside the repository.
"""

import base64
from pathlib import Path
import sys
import numpy as np, cv2
from scipy.ndimage import gaussian_filter1d as smooth
from scipy.interpolate import PchipInterpolator as curve

cv2.setNumThreads(1)
frames = []
centers = []
for i in range(91):
    a = cv2.imread(str(Path(sys.argv[1]) / ("%03d.jpg" % i)))
    b, g, r = a.astype(float).transpose(2, 0, 1)
    y, x = np.where(r - g > 70)
    center = np.array([x.mean(), y.mean()])
    y, x = np.where(g - r > 52)
    vec = np.array([x, y]).T - center
    u = np.linalg.eigh(vec.T @ vec)[1][:, -1]
    centers.append([*center, np.arctan2(-u[1] / u[0], 1)])
    # Remove the markers before following the underlying texture.
    frames.append(
        cv2.inpaint(
            cv2.cvtColor(a, cv2.COLOR_BGR2GRAY),
            cv2.dilate(
                ((a.max(2) - a.min(2)) > 42).astype("uint8"), np.ones((4, 4), np.uint8)
            ),
            3,
            cv2.INPAINT_TELEA,
        )
    )
centers = np.array(centers)
print(centers[::15])
# Visible arm centrelines marked by hand every 15 frames. The middle
# arms cross and disappear under the body. Those positions are estimates.
anchors = [
    [
        "166 75 198 46 228 30 241 13",
        "143 78 160 43 211 23 233 13",
        "108 76 71 45 45 17 36 13",
        "91 108 29 96 16 110 16 173 26 170",
        "104 135 92 162 25 172 16 201 28 232 38 221",
        "149 167 154 207 112 210 114 191",
        "175 166 190 225 213 277 234 289",
        "197 169 252 222 336 262 368 285 384 302",
    ],
    [
        "166 83 197 48 223 32 241 12",
        "141 80 161 39 210 20 235 14",
        "105 98 74 45 60 13 96 16 122 36 147 27",
        "90 131 25 105 16 115 16 185 24 175",
        "124 166 95 175 25 178 18 207 32 234 40 221",
        "157 187 181 227 140 226 139 210",
        "185 193 209 262 234 300 248 309",
        "205 182 272 222 333 255 386 268 396 297 399 317",
    ],
    [
        "165 105 183 53 205 34 218 16",
        "135 98 145 51 173 28 218 15",
        "94 102 69 30 81 13 102 14 119 28 146 21",
        "92 157 26 117 16 131 20 198 30 193",
        "147 199 110 194 53 182 26 198 26 221 42 224 41 216",
        "180 216 207 253 189 249 174 228",
        "204 218 232 273 259 305 279 312",
        "228 190 293 222 355 255 400 269 429 295 425 310 410 302",
    ],
    [
        "165 115 169 65 184 46 192 21 225 11",
        "136 115 137 55 154 26 186 17",
        "111 128 79 65 84 22 98 7",
        "94 168 26 131 16 144 18 208 24 191",
        "160 205 127 193 102 177 77 175",
        "196 232 223 274 245 281 240 264",
        "219 236 265 284 288 317 306 327",
        "237 190 303 226 359 252 415 265 451 287 454 304",
    ],
    [
        "171 145 158 86 185 44 242 16",
        "144 140 139 80 157 40 208 9",
        "111 146 86 71 85 17 98 49",
        "111 200 72 168 23 150 16 171 21 203 35 202 30 194",
        "184 242 209 268 222 257 198 238",
        "218 261 254 298 276 302 276 285",
        "232 244 276 285 318 322 338 328",
        "249 198 309 230 372 254 431 261 466 274 469 286",
    ],
    [
        "179 173 174 129 161 91 173 64 199 52 212 41",
        "148 164 149 92 166 58 221 13 243 10",
        "125 185 105 112 86 40 98 55",
        "146 237 92 199 33 173 17 181 31 199 43 192 36 185",
        "209 283 234 319 246 315 231 284",
        "243 297 272 322 301 321 298 303",
        "254 260 300 304 327 330 343 337",
        "253 200 300 229 370 254 431 261 463 273 467 285",
    ],
    [
        "188 217 187 164 166 128 164 91 181 64",
        "158 205 154 144 168 80 214 34 234 14",
        "142 231 126 188 124 132 101 82 97 64",
        "159 297 119 235 83 186 56 180 47 194",
        "220 330 242 390 257 338 274 327",
        "262 328 300 347 326 342 331 333",
        "267 293 307 319 343 341",
        "261 218 324 242 373 255 427 261 462 275 462 287",
    ],
]


def sample(a, c):
    p = np.vstack([c, np.fromstring(a, sep=" ").reshape(-1, 2)])
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
    return curve(s, p)(np.linspace(0, s[-1], 20))


keys = np.array(
    [[sample(a, c[:2]) for a in aa] for aa, c in zip(anchors, centers[::15])]
)
guide = curve(np.arange(0, 91, 15), keys)(np.arange(91))
# Track texture forward and backward. Limit drift and fall back to
# the interpolated guide where tracking fails or contrast is poor.
path = guide.copy()
for k in range(0, 90, 15):

    def trace(start, step):
        q = guide[start].astype("f").reshape(-1, 2)
        pts = [q]
        for t in range(start, start + 15 * step, step):
            v, ok, err = cv2.calcOpticalFlowPyrLK(
                frames[t], frames[t + step], q, None, winSize=(17, 17), maxLevel=2
            )
            pred = guide[t + step].reshape(-1, 2)
            q = (pred + np.clip(v - pred, -8, 8) * ok * (err < 12)).astype("f")
            pts.append(q)
        return np.array(pts).reshape(16, 8, 20, 2)

    w = np.linspace(0, 1, 16)[:, None, None, None]
    path[k : k + 16] = trace(k, 1) * (1 - w) + trace(k + 15, -1)[::-1] * w
path = smooth(0.82 * path + 0.18 * guide, 0.72, axis=2, mode="nearest")
print("refinement", np.mean(abs(path - guide)))
# Advance along the observed direction. Recover in groups, with staggered releases
# and a delayed distal sweep. Keep the outside arm anchored through the turn.
N = 155
stride = np.array([100, 252])
body = np.zeros((N, 3))
body[:91] = centers
p = np.zeros((N, 8, 20, 2))
p[:91] = path


def ease(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


for i in range(91, N):
    t = (i - 90) / 65
    body[i, :2] = (
        centers[-1, :2]
        + t * (stride + centers[0, :2] - centers[-1, :2])
        + np.array([1, 6]) * np.sin(t * 2 * np.pi)
    )
    body[i, 2] = centers[-1, 2] + ease(t) * (centers[0, 2] - centers[-1, 2])
    for j, (start, end) in enumerate(
        [(4, 51), (14, 62), (2, 45), (10, 52), (1, 43), (19, 59), (10, 56), (24, 64)]
    ):
        r = np.linspace(0, 1, 20)[:, None]
        u = (i - 90 - start - 7 * (r - 0.5)) / (end - start)
        w = ease(u)
        a, b = path[-1, j], path[0, j] + stride
        delta = b - a
        sweep = np.stack([-delta[:, 1], delta[:, 0]], 1)
        target = a + delta * w + sweep * (0.14 if j % 3 else -0.12) * np.sin(np.pi * w)
        local = (
            body[i, :2]
            + (1 - t) * (a - centers[-1, :2])
            + t * (b - stride - centers[0, :2])
        )
        p[i, j] = local + (target - local) * ease(r / 0.52)


def periodic(a, d):
    return smooth(np.concatenate([a - d, a, a + d]), 1.7, axis=0)[N : 2 * N]


# Keep the outermost visible contact on the floor during the turn.
for k in range(48, 117):
    w = (
        ease((k - 48) / 12)
        * ease((117 - k) / 9)
        * ease((np.arange(20) - 13) / 4)[:, None]
    )
    p[k, 7] += w * (path[70, 7] - p[k, 7])
p = periodic(p, stride)
body = periodic(body, np.r_[stride, 0])
speed = np.linalg.norm(np.diff(np.concatenate([p, p[:1] + stride]), axis=0), axis=-1)
lift = smooth(ease((speed - 0.65) / 5), 2, axis=0, mode="wrap") * 13
# Check continuity in unwrapped coordinates before exporting.
assert np.isfinite(p).all() and np.isfinite(body).all()
assert speed[-1].max() < 5 and speed.max() < 14
assert np.diff(np.r_[body[:, 1], body[0, 1] + stride[1]]).min() > 0

values = np.c_[
    body * [4, 4, 10000],
    np.concatenate([p * 4, lift[..., None] * 4], axis=3).reshape(N, -1),
]
v = np.round(values).astype("<i2")
print("delta", abs(np.diff(v[:, 3:], axis=0)).max())
with open("src/octoTrack.js", "w") as f:
    f.write(
        "// 25 Hz. See CREDITS.md and octoReplay.js for source and reconstruction.\nexport const stride = [100,252];\nexport const frames = [\n"
    )
    for row in v:
        f.write("  '" + base64.b64encode(row.tobytes()).decode() + "',\n")
    f.write("];\n")
