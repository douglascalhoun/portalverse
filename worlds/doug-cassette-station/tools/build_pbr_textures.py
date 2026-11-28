"""
Offline PBR Texture & Street-Art Generator for Sector 9 Rain Corner (`doug-cassette-station`).
Uses NumPy + SciPy + Pillow + OpenSimplex to bake seamless, rain-soaked Neo-Tokyo PBR maps
(Albedo, Tangent-Space Normal, Roughness) plus a multi-room skyscraper window facade atlas
and a Little Prince B-612 street mural.

All textures are strictly <= 1024x1024 PNGs (well within Portalverse's 2048px / 4 MiB / 12 MiB budgets).

Run via:
  python3 worlds/doug-cassette-station/tools/build_pbr_textures.py
"""

import math
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from scipy.ndimage import gaussian_filter

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
OUT_DIR = os.path.abspath(os.path.join(SCRIPT_DIR, "..", "assets", "textures"))
os.makedirs(OUT_DIR, exist_ok=True)


def tileable_fbm(size: int, seed: int, octaves: int = 5, base_freq: int = 4) -> np.ndarray:
    """Fast tileable periodic multi-octave noise using FFT-shaped spectrum."""
    rng = np.random.default_rng(seed)
    white = rng.standard_normal((size, size))
    fft = np.fft.fft2(white)
    freqs = np.fft.fftfreq(size) * size
    fx, fy = np.meshgrid(freqs, freqs)
    dist = np.sqrt(fx * fx + fy * fy)
    # 1/f^beta pink/brownian falloff bounded cleanly for seamless wrapping
    mask = np.where((dist >= base_freq * 0.5) & (dist <= base_freq * (2 ** octaves)), 1.0 / np.maximum(dist, 1.0) ** 1.25, 0.0)
    field = np.fft.ifft2(fft * mask).real
    field -= field.min()
    field /= max(field.max(), 1e-6)
    return field.astype(np.float32)


def height_to_normal(height: np.ndarray, strength: float = 2.4) -> np.ndarray:
    """Convert seamless tileable heightmap [0,1] into tangent-space RGB normal map."""
    gx = (np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)) * strength
    gy = (np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)) * strength
    nx = -gx
    ny = -gy
    nz = np.ones_like(height)
    norm = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-6
    rgb = np.stack([
        (nx / norm) * 0.5 + 0.5,
        (ny / norm) * 0.5 + 0.5,
        (nz / norm) * 0.5 + 0.5,
    ], axis=-1)
    return np.clip(rgb * 255.0, 0, 255).astype(np.uint8)


def save_png(arr: np.ndarray, name: str, mode: str | None = None):
    path = os.path.join(OUT_DIR, name)
    img = Image.fromarray(arr, mode=mode) if mode else Image.fromarray(arr)
    img.save(path, format="PNG", optimize=True, compress_level=9)
    kb = os.path.getsize(path) / 1024.0
    print(f"[pbr] saved {name} ({img.size[0]}x{img.size[1]}, {kb:.1f} KiB)")


# ---------------------------------------------------------------------------
# 1. WET BRUTALIST NEO-TOKYO CONCRETE (Cast panels + tie-holes + rain streaks)
# ---------------------------------------------------------------------------
def build_concrete_pbr(size: int = 512):
    n_coarse = tileable_fbm(size, seed=2049, octaves=5, base_freq=3)
    n_fine = tileable_fbm(size, seed=2050, octaves=4, base_freq=18)

    # Vertical acid-rain streak field (stretched vertically)
    rng = np.random.default_rng(612)
    streak_cols = rng.uniform(0.0, 1.0, (1, size))
    streak_cols = gaussian_filter(streak_cols, sigma=(0, 3.5), mode="wrap")
    streak_y = np.linspace(0, 1, size, endpoint=False)[:, None]
    rain_streaks = np.clip((streak_cols * 1.4) * (0.45 + 0.55 * np.sin(streak_y * math.pi * 2 + n_coarse * 4.0)), 0, 1)

    # Architectural precast panel grid (2x4 panels) + recessed form-tie holes
    panel_h = np.ones((size, size), dtype=np.float32) * 0.65
    seam = np.zeros((size, size), dtype=np.float32)
    for y in (0, size // 4, size // 2, (3 * size) // 4):
        seam[y : y + 3, :] = 1.0
    for x in (0, size // 2):
        seam[:, x : x + 3] = 1.0
    seam = gaussian_filter(seam, sigma=0.9, mode="wrap")

    # Form-tie recessed circular bolt holes
    yy, xx = np.mgrid[0:size, 0:size]
    holes = np.zeros((size, size), dtype=np.float32)
    for row in range(4):
        cy = int((row + 0.5) * (size / 4))
        for col in range(4):
            cx = int((col + 0.5) * (size / 4))
            d = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2)
            holes = np.maximum(holes, np.clip(1.0 - d / 5.5, 0.0, 1.0))

    height = np.clip(
        panel_h + (n_coarse - 0.5) * 0.24 + (n_fine - 0.5) * 0.14 - seam * 0.34 - holes * 0.28,
        0.0,
        1.0,
    )

    # Albedo: cool slate Neo-Tokyo concrete with darker rain grime & subtle moss tint near seams
    base = 0.21 + n_coarse * 0.11 + (n_fine - 0.5) * 0.045 - seam * 0.09 - holes * 0.10 - rain_streaks * 0.065
    albedo = np.stack([
        base * 0.90,
        base * 0.96,
        base * 1.12,
    ], axis=-1)
    albedo = np.clip(albedo * 255.0, 0, 255).astype(np.uint8)

    # Roughness: rain streaks are slicker (lower roughness ~0.28), dry patches ~0.78
    rough = np.clip(0.76 - rain_streaks * 0.42 - (n_coarse - 0.5) * 0.16 + seam * 0.14, 0.22, 0.92)
    rough_u8 = np.clip(rough * 255.0, 0, 255).astype(np.uint8)

    normal = height_to_normal(height, strength=3.0)
    save_png(albedo, "concrete_albedo.png", "RGB")
    save_png(normal, "concrete_normal.png", "RGB")
    save_png(rough_u8, "concrete_roughness.png", "L")


# ---------------------------------------------------------------------------
# 2. WET RIVETED INDUSTRIAL STEEL (Sky-bridges, awnings, catwalks, shop frames)
# ---------------------------------------------------------------------------
def build_steel_pbr(size: int = 512):
    n_brush = tileable_fbm(size, seed=707, octaves=4, base_freq=8)
    n_wear = tileable_fbm(size, seed=708, octaves=5, base_freq=4)
    # Brushed anisotropic horizontal stretch
    brushed = gaussian_filter(n_brush, sigma=(0.8, 7.0), mode="wrap")

    seam = np.zeros((size, size), dtype=np.float32)
    for p in (0, size // 2):
        seam[p : p + 3, :] = 1.0
        seam[:, p : p + 3] = 1.0
    seam = gaussian_filter(seam, sigma=0.7, mode="wrap")

    # Rivets along plate borders
    yy, xx = np.mgrid[0:size, 0:size]
    rivets = np.zeros((size, size), dtype=np.float32)
    step = size // 8
    for i in range(8):
        pos = int((i + 0.5) * step)
        for edge in (14, size // 2 - 14, size // 2 + 14, size - 14):
            d1 = np.sqrt((xx - pos) ** 2 + (yy - edge) ** 2)
            d2 = np.sqrt((xx - edge) ** 2 + (yy - pos) ** 2)
            rivets = np.maximum(rivets, np.clip(1.0 - d1 / 4.2, 0, 1))
            rivets = np.maximum(rivets, np.clip(1.0 - d2 / 4.2, 0, 1))

    height = np.clip(0.55 + (brushed - 0.5) * 0.14 - seam * 0.32 + rivets * 0.28, 0.0, 1.0)
    # Dark gunmetal steel with subtle rust/copper edge oxidation
    rust = np.clip((n_wear - 0.62) * 2.5, 0.0, 1.0)
    base = 0.15 + brushed * 0.10 - seam * 0.07 + rivets * 0.06
    albedo = np.stack([
        base * 0.88 + rust * 0.16,
        base * 0.96 + rust * 0.07,
        base * 1.15 - rust * 0.04,
    ], axis=-1)
    albedo = np.clip(albedo * 255.0, 0, 255).astype(np.uint8)

    rough = np.clip(0.32 + (n_wear - 0.5) * 0.22 + rust * 0.34 + seam * 0.22, 0.14, 0.86)
    rough_u8 = np.clip(rough * 255.0, 0, 255).astype(np.uint8)
    normal = height_to_normal(height, strength=3.2)

    save_png(albedo, "steel_albedo.png", "RGB")
    save_png(normal, "steel_normal.png", "RGB")
    save_png(rough_u8, "steel_roughness.png", "L")


# ---------------------------------------------------------------------------
# 3. RAIN-DARKENED JAPANESE CEDAR PLANKS (Loft, Cloud Nine Summit, Balconies)
# ---------------------------------------------------------------------------
def build_wood_pbr(size: int = 512):
    n_grain = tileable_fbm(size, seed=314, octaves=5, base_freq=6)
    n_grain = gaussian_filter(n_grain, sigma=(1.2, 10.0), mode="wrap")
    yy, xx = np.mgrid[0:size, 0:size]
    plank_count = 8
    plank_h = size // plank_count
    plank_id = yy // plank_h
    plank_offset = (plank_id * 73) % size
    grain_wave = 0.5 + 0.5 * np.sin((yy * 0.28 + n_grain * 12.0 + (xx + plank_offset) * 0.012))

    # Plank seams + staggered end joints
    groove = np.zeros((size, size), dtype=np.float32)
    for row in range(plank_count):
        y0 = row * plank_h
        groove[y0 : y0 + 2, :] = 1.0
        joint_x = ((row * 179 + 90) % size)
        groove[y0 : y0 + plank_h, joint_x : min(size, joint_x + 2)] = 0.9
    groove = gaussian_filter(groove, sigma=0.75, mode="wrap")

    # Per-plank slight warm tone variation
    rng = np.random.default_rng(912)
    plank_tone = rng.uniform(-0.04, 0.04, plank_count)[plank_id]

    height = np.clip(0.62 + (grain_wave - 0.5) * 0.14 - groove * 0.42, 0.0, 1.0)
    r = np.clip(0.30 + grain_wave * 0.11 + plank_tone - groove * 0.16, 0.03, 0.85)
    g = np.clip(0.18 + grain_wave * 0.075 + plank_tone * 0.7 - groove * 0.11, 0.02, 0.7)
    b = np.clip(0.11 + grain_wave * 0.045 + plank_tone * 0.5 - groove * 0.08, 0.02, 0.5)
    albedo = np.clip(np.stack([r, g, b], axis=-1) * 255.0, 0, 255).astype(np.uint8)

    rough = np.clip(0.46 + (1.0 - grain_wave) * 0.20 + groove * 0.26, 0.22, 0.88)
    rough_u8 = np.clip(rough * 255.0, 0, 255).astype(np.uint8)
    normal = height_to_normal(height, strength=2.6)

    save_png(albedo, "wood_albedo.png", "RGB")
    save_png(normal, "wood_normal.png", "RGB")
    save_png(rough_u8, "wood_roughness.png", "L")


# ---------------------------------------------------------------------------
# 4. NEO-TOKYO LIVING FACADE & WINDOW ATLAS (Emissive + Albedo for Megatowers!)
# ---------------------------------------------------------------------------
def build_facade_atlas(size: int = 512):
    albedo = Image.new("RGB", (size, size), (17, 21, 33))
    emissive = Image.new("RGB", (size, size), (0, 0, 0))
    da = ImageDraw.Draw(albedo)
    de = ImageDraw.Draw(emissive)

    rng = np.random.default_rng(2049612)
    cols, rows = 8, 8
    cw, ch = size // cols, size // rows

    # Horizontal brutalist floor ledges
    for r in range(rows):
        y0 = r * ch
        da.rectangle([0, y0, size, y0 + 5], fill=(32, 39, 56))
        da.rectangle([0, y0 + ch - 4, size, y0 + ch], fill=(12, 15, 24))

    palettes = [
        ((255, 198, 112), (185, 110, 42)),  # warm apartment lamp
        ((56, 220, 248), (18, 122, 165)),   # cyberpunk holo desk
        ((248, 92, 152), (150, 32, 88)),    # magenta neon loft
        ((254, 224, 96), (178, 126, 28)),   # Little Prince star-gold room!
        ((80, 232, 168), (24, 130, 96)),    # bio-terrarium window
    ]

    for r in range(rows):
        for c in range(cols):
            x0, y0 = c * cw + 6, r * ch + 9
            x1, y1 = (c + 1) * cw - 6, (r + 1) * ch - 8
            # Window frame
            da.rectangle([x0 - 2, y0 - 2, x1 + 2, y1 + 2], fill=(28, 35, 50))
            lit = rng.random() < 0.62
            if not lit:
                da.rectangle([x0, y0, x1, y1], fill=(10, 14, 24))
                # Subtle sky reflection diagonal
                da.line([(x0 + 4, y1 - 4), (x1 - 4, y0 + 4)], fill=(20, 30, 48), width=2)
                continue

            hi, lo = palettes[int(rng.integers(0, len(palettes)))]
            # Interior ceiling-to-floor lighting gradient
            for py in range(y0, y1):
                t = (py - y0) / max(1, y1 - y0)
                col = tuple(int(hi[k] * (1 - t * 0.55) + lo[k] * (t * 0.55)) for k in range(3))
                da.line([(x0, py), (x1, py)], fill=col)
                de.line([(x0, py), (x1, py)], fill=col)

            # Interior furniture silhouettes / venetian blinds / hanging plants!
            style = (r * 7 + c * 3) % 5
            if style == 0:
                # Venetian blinds (top half)
                for by in range(y0 + 3, (y0 + y1) // 2, 4):
                    da.line([(x0, by), (x1, by)], fill=(18, 22, 34), width=2)
                    de.line([(x0, by), (x1, by)], fill=(10, 12, 20), width=2)
            elif style == 1:
                # Bookshelf & potted plant silhouette
                da.rectangle([x0 + 3, y1 - 18, x0 + 16, y1], fill=(18, 16, 28))
                de.rectangle([x0 + 3, y1 - 18, x0 + 16, y1], fill=(14, 12, 22))
                da.ellipse([x1 - 18, y1 - 16, x1 - 5, y1 - 2], fill=(16, 26, 22))
                de.ellipse([x1 - 18, y1 - 16, x1 - 5, y1 - 2], fill=(10, 20, 16))
            elif style == 2:
                # Little Prince Rose under glass silhouette in select warm windows!
                cx = (x0 + x1) // 2
                da.arc([cx - 9, y1 - 24, cx + 9, y1 - 4], 180, 360, fill=(210, 240, 255), width=2)
                de.ellipse([cx - 4, y1 - 19, cx + 4, y1 - 11], fill=(255, 64, 96))
                da.line([(cx, y1 - 11), (cx, y1 - 2)], fill=(40, 175, 92), width=2)
            elif style == 3:
                # CRT monitor / person silhouette at desk
                cx = (x0 + x1) // 2
                da.ellipse([cx - 5, y1 - 22, cx + 5, y1 - 12], fill=(18, 18, 28))
                da.rectangle([cx - 9, y1 - 12, cx + 9, y1], fill=(18, 18, 28))
                de.ellipse([cx - 5, y1 - 22, cx + 5, y1 - 12], fill=(12, 12, 20))
                de.rectangle([cx - 9, y1 - 12, cx + 9, y1], fill=(12, 12, 20))
            else:
                # Mullion crossbars
                mx = (x0 + x1) // 2
                da.line([(mx, y0), (mx, y1)], fill=(22, 26, 38), width=2)
                de.line([(mx, y0), (mx, y1)], fill=(8, 10, 16), width=2)

    albedo.save(os.path.join(OUT_DIR, "facade_atlas_albedo.png"), format="PNG", optimize=True)
    emissive.save(os.path.join(OUT_DIR, "facade_atlas_emissive.png"), format="PNG", optimize=True)
    print(f"[pbr] saved facade_atlas_albedo.png & facade_atlas_emissive.png ({size}x{size})")


# ---------------------------------------------------------------------------
# 5. THE LITTLE PRINCE × NEO-TOKYO ALLEY STREET MURAL (`prince_mural.png`)
#    Features: Asteroid B-612, 3 tiny volcanoes, glowing rose under glass,
#    golden scarf silhouette, stars, and Drawing #1 (Boa constrictor / Elephant!)
# ---------------------------------------------------------------------------
def build_little_prince_mural(w: int = 1024, h: int = 512):
    img = Image.new("RGB", (w, h), (15, 19, 34))
    d = ImageDraw.Draw(img)

    # Twilight starfield wash on textured alley concrete
    for y in range(h):
        t = y / h
        r = int(12 + 18 * (1 - t) + 12 * math.sin(t * math.pi))
        g = int(16 + 22 * (1 - t))
        b = int(34 + 36 * (1 - t))
        d.line([(0, y), (w, y)], fill=(r, g, b))

    # Golden "500 million laughing bells" stars scattered across mural
    rng = np.random.default_rng(612612)
    for _ in range(110):
        sx = int(rng.integers(18, w - 18))
        sy = int(rng.integers(18, h - 90))
        sr = int(rng.integers(1, 4))
        col = (254, 232, 118) if rng.random() < 0.72 else (125, 228, 252)
        d.ellipse([sx - sr, sy - sr, sx + sr, sy + sr], fill=col)
        if sr >= 3:
            d.line([(sx - 7, sy), (sx + 7, sy)], fill=col, width=1)
            d.line([(sx, sy - 7), (sx, sy + 7)], fill=col, width=1)

    # Painted Asteroid B-612 (center-left)
    ax, ay, ar = 315, 345, 115
    d.ellipse([ax - ar, ay - ar, ax + ar, ay + ar], fill=(48, 56, 76), outline=(251, 191, 36), width=4)
    # Craters & 3 tiny volcanoes on B-612
    for vx, vy, active in ((ax - 62, ay - 86, True), (ax + 54, ay - 88, True), (ax + 86, ay - 38, False)):
        d.polygon([(vx - 16, vy + 18), (vx, vy - 14), (vx + 16, vy + 18)], fill=(68, 72, 92), outline=(245, 158, 11))
        if active:
            d.ellipse([vx - 8, vy - 32, vx + 8, vy - 18], fill=(252, 211, 77))
            d.ellipse([vx - 14, vy - 50, vx + 4, vy - 34], fill=(148, 163, 184))

    # The Little Prince silhouette with flowing golden scarf!
    px, py = ax - 8, ay - ar - 2
    # Coat & legs
    d.polygon([(px - 18, py), (px - 10, py - 58), (px + 10, py - 58), (px + 18, py)], fill=(30, 64, 132), outline=(253, 224, 71))
    # Head & golden hair tufts
    d.ellipse([px - 15, py - 88, px + 15, py - 58], fill=(253, 224, 71))
    # Flowing golden scarf whipping in the neon wind!
    scarf_pts = [(px + 6, py - 56), (px + 54, py - 68), (px + 108, py - 48), (px + 158, py - 62), (px + 152, py - 46), (px + 104, py - 34), (px + 48, py - 52), (px + 4, py - 44)]
    d.polygon(scarf_pts, fill=(251, 191, 36))

    # Glowing Crimson Rose inside Glass Bell Jar beside the Prince!
    rx, ry = ax + 34, ay - ar + 4
    d.arc([rx - 18, ry - 48, rx + 18, ry - 6], 180, 360, fill=(125, 211, 252), width=3)
    d.line([(rx - 18, ry - 27), (rx - 18, ry)], fill=(125, 211, 252), width=3)
    d.line([(rx + 18, ry - 27), (rx + 18, ry)], fill=(125, 211, 252), width=3)
    d.line([(rx, ry - 2), (rx, ry - 28)], fill=(52, 211, 153), width=3)
    d.ellipse([rx - 10, ry - 40, rx + 10, ry - 22], fill=(244, 63, 94))
    d.ellipse([rx - 5, ry - 36, rx + 5, ry - 27], fill=(251, 113, 133))

    # Right side: Iconic Drawing #1 (Boa Constrictor digesting an Elephant — NOT a hat!)
    bx, by = 745, 258
    boa_pts = [
        (bx - 160, by + 35),
        (bx - 110, by + 25),
        (bx - 75, by - 58),
        (bx - 20, by - 88),
        (bx + 45, by - 72),
        (bx + 85, by + 18),
        (bx + 155, by + 28),
        (bx + 145, by + 44),
        (bx - 155, by + 44),
    ]
    d.polygon(boa_pts, fill=(34, 48, 72), outline=(34, 211, 238), width=4)
    # Dotted x-ray elephant outline inside!
    d.ellipse([bx - 56, by - 58, bx + 48, by + 24], outline=(253, 224, 71), width=3)
    d.ellipse([bx + 22, by - 46, bx + 62, by - 6], outline=(253, 224, 71), width=3)
    d.line([(bx + 56, by - 16), (bx + 76, by + 12)], fill=(253, 224, 71), width=3)

    # Spray-paint border & typography
    d.rectangle([10, 10, w - 10, h - 10], outline=(251, 191, 36), width=5)
    try:
        font_lg = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf", 34)
        font_md = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf", 22)
        font_sm = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf", 18)
    except Exception:
        font_lg = font_md = font_sm = ImageFont.load_default()

    d.text((52, 34), "ASTEROID B-612  //  SECTOR 09", fill=(253, 224, 71), font=font_lg)
    d.text((540, 105), "NOT A HAT — DRAWING #1", fill=(34, 211, 238), font=font_md)
    d.text((540, 326), "BOA CONSTRICTOR + ELEPHANT", fill=(244, 114, 182), font=font_sm)
    d.text((52, 456), '"WHAT IS ESSENTIAL IS INVISIBLE TO THE EYES."  — LE PETIT PRINCE', fill=(224, 242, 254), font=font_md)

    # Subtle weathered concrete grain overlay
    noise = tileable_fbm(512, seed=888, octaves=4, base_freq=10)
    noise_rgb = np.repeat(np.concatenate([noise, noise], axis=1)[:, :, None], 3, axis=2)
    arr = np.asarray(img, dtype=np.float32) * (0.86 + 0.24 * noise_rgb)
    out = np.clip(arr, 0, 255).astype(np.uint8)
    save_png(out, "prince_mural.png", "RGB")


if __name__ == "__main__":
    build_concrete_pbr(512)
    build_steel_pbr(512)
    build_wood_pbr(512)
    build_facade_atlas(512)
    build_little_prince_mural(1024, 512)
    print("[pbr] all offline PBR textures & murals generated successfully!")
