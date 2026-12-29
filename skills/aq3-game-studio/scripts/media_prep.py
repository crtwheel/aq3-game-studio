#!/usr/bin/env python3
"""AQ-3 asset prep — turn raw generated images into game-ready sprites and plates.

Needs Python 3.10+, Pillow and numpy:
    python3 -m pip install --user Pillow numpy

Subcommands
-----------
key    Key out a flat background (magenta by default), despill, trim, resize
       premultiplied, quantize the palette, save a crisp RGBA PNG.

       python3 media_prep.py key raw/keeper.jpg -o out/keeper.png --height 46 --colors 24
       python3 media_prep.py key raw/wisp.jpg -o out/wisp.png --height 30 --soft --colors 12

plate  Center-crop to an aspect ratio, downscale, palette-lock (optional Floyd-Steinberg
       dither) and save an RGB PNG for backdrops, key art and capsules.

       python3 media_prep.py plate raw/backdrop.jpg -o out/backdrop.png --width 480 --height 270 --colors 32 --dither
       python3 media_prep.py plate raw/keyart.jpg -o docs/capsule.png --width 630 --height 500 --colors 64

Options common to both: --preview <file.png> writes a nearest-neighbour preview
(--preview-bg for key, --preview-scale for plate) and --palette prints the hex colours.
"""
import argparse
import sys

try:
    import numpy as np
    from PIL import Image
except Exception as exc:  # pragma: no cover - environment hint
    sys.stderr.write("media_prep.py needs Pillow and numpy: python3 -m pip install --user Pillow numpy\n(%s)\n" % exc)
    raise SystemExit(2)


def hex_to_rgb(value):
    v = value.strip().lstrip("#")
    if len(v) == 3:
        v = "".join(c * 2 for c in v)
    return tuple(int(v[i:i + 2], 16) for i in (0, 2, 4))


def print_palette(q, colors):
    pal = q.getpalette()[: colors * 3]
    hexes = ["#%02x%02x%02x" % tuple(pal[i:i + 3]) for i in range(0, len(pal), 3)]
    print("  palette:", " ".join(hexes))


def cmd_key(args):
    src = Image.open(args.input).convert("RGB")
    arr = np.asarray(src).astype(np.float32)
    h, w, _ = arr.shape
    bw = max(4, min(12, h // 20, w // 20))
    border = np.concatenate([arr[:bw].reshape(-1, 3), arr[-bw:].reshape(-1, 3),
                             arr[:, :bw].reshape(-1, 3), arr[:, -bw:].reshape(-1, 3)])
    if args.key:
        key = np.array(hex_to_rgb(args.key), dtype=np.float32)
    else:
        key = np.median(border, axis=0)
    dist = np.sqrt(((arr - key) ** 2).sum(axis=2))
    a = np.clip((dist - args.alpha_lo) / max(1.0, args.alpha_hi - args.alpha_lo), 0.0, 1.0)

    # Unmix the key colour from edge pixels, then despill the fringe.
    safe = np.maximum(a, 0.08)[..., None]
    unmixed = (arr - (1.0 - a[..., None]) * key) / safe
    rgb = np.where(a[..., None] < 0.999, np.clip(unmixed, 0, 255), arr)
    edge = (a < 0.999).astype(np.float32)
    kr, kg, kb = key
    if kb > kg + 40 and kr > kg + 40:      # magenta-style key
        spill = np.clip(np.minimum(rgb[..., 0], rgb[..., 2]) - rgb[..., 1], 0, None)
        rgb[..., 0] -= spill * 0.9 * edge
        rgb[..., 2] -= spill * 0.9 * edge
    elif kg > kr + 40 and kg > kb + 40:    # green key
        spill = np.clip(rgb[..., 1] - np.maximum(rgb[..., 0], rgb[..., 2]), 0, None)
        rgb[..., 1] -= spill * 0.9 * edge
    rgb = np.clip(rgb, 0, 255)

    ys, xs = np.where(a > 0.25)
    if len(xs) == 0:
        sys.stderr.write("error: no foreground found — check the background colour or lower --alpha-lo\n")
        raise SystemExit(1)
    pad = args.pad
    x0, x1 = max(0, xs.min() - pad), min(w, xs.max() + 1 + pad)
    y0, y1 = max(0, ys.min() - pad), min(h, ys.max() + 1 + pad)
    rgb, a = rgb[y0:y1, x0:x1], a[y0:y1, x0:x1]

    # Premultiplied resize so transparent edges do not halo.
    ch, cw = a.shape
    scale = args.height / ch
    new_w = max(1, int(round(cw * scale)))
    prem = np.dstack([rgb * a[..., None], a * 255.0]).astype(np.float32)
    resized = np.dstack([
        np.asarray(Image.fromarray(prem[..., c], mode="F").resize((new_w, args.height), Image.Resampling.LANCZOS))
        for c in range(4)
    ])
    ra = np.clip(resized[..., 3] / 255.0, 0, 1)
    rrgb = np.clip(np.where(ra[..., None] > 0.02, resized[..., :3] / np.maximum(ra[..., None], 0.02), 0), 0, 255)

    if args.soft:
        out_a = np.where(ra > 0.55, 255, (ra * 255).astype(np.uint8))
    else:
        out_a = np.where(ra > 0.42, 255, 0).astype(np.uint8)

    rgb_img = Image.fromarray(rrgb.astype(np.uint8), "RGB")
    if args.colors > 0:
        q = rgb_img.quantize(colors=args.colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
        q_rgb = q.convert("RGB")
    else:
        q = None
        q_rgb = rgb_img
    out = Image.fromarray(np.dstack([np.asarray(q_rgb), out_a]).astype(np.uint8), "RGBA")
    out.save(args.output, optimize=True)
    opaque = float((np.asarray(out)[..., 3] > 0).mean())
    print("%s: %dx%d, %d colours, %.0f%% opaque, %d bytes" % (args.output, out.size[0], out.size[1], args.colors, opaque * 100, __import__("os").path.getsize(args.output)))
    if q is not None:
        print_palette(q, args.colors)

    if args.preview:
        zoom = args.preview_scale
        big = out.resize((out.size[0] * zoom, out.size[1] * zoom), Image.Resampling.NEAREST)
        bg = Image.new("RGB", (big.size[0] + 32, big.size[1] + 32), hex_to_rgb(args.preview_bg))
        bg.paste(big, (16, 16), big)
        bg.save(args.preview)


def cmd_plate(args):
    im = Image.open(args.input).convert("RGB")
    w, h = im.size
    want = args.width / args.height
    if w / h > want:
        nw = int(round(h * want))
        x0 = (w - nw) // 2 if args.anchor == "center" else 0
        im = im.crop((x0, 0, x0 + nw, h))
    else:
        nh = int(round(w / want))
        y0 = (h - nh) // 2 if args.anchor == "center" else 0
        im = im.crop((0, y0, w, y0 + nh))
    small = im.resize((args.width, args.height), Image.Resampling.LANCZOS)
    dither = Image.Dither.FLOYDSTEINBERG if args.dither else Image.Dither.NONE
    q = small.quantize(colors=args.colors, method=Image.Quantize.MEDIANCUT, dither=dither)
    out = q.convert("RGB")
    out.save(args.output, optimize=True)
    print("%s: %dx%d, %d colours, %s, %d bytes" % (args.output, args.width, args.height, args.colors, "dithered" if args.dither else "clean", __import__("os").path.getsize(args.output)))
    print_palette(q, args.colors)
    if args.preview:
        s = args.preview_scale
        out.resize((args.width * s, args.height * s), Image.Resampling.NEAREST).save(args.preview)


def main():
    p = argparse.ArgumentParser(description="AQ-3 asset prep: key sprites and palette-lock plates.")
    sub = p.add_subparsers(dest="cmd", required=True)

    k = sub.add_parser("key", help="key out a flat background and produce a crisp RGBA sprite")
    k.add_argument("input")
    k.add_argument("-o", "--output", required=True)
    k.add_argument("--height", type=int, required=True, help="target height in logical pixels")
    k.add_argument("--colors", type=int, default=20, help="palette size, 0 = keep true colour")
    k.add_argument("--soft", action="store_true", help="keep soft semi-transparent edges (glows, wisps)")
    k.add_argument("--key", default=None, help="background hex to remove (default: median of the image border)")
    k.add_argument("--alpha-lo", type=float, default=52.0)
    k.add_argument("--alpha-hi", type=float, default=104.0)
    k.add_argument("--pad", type=int, default=3)
    k.add_argument("--preview", default=None)
    k.add_argument("--preview-bg", default="#0d132b")
    k.add_argument("--preview-scale", type=int, default=3)

    pl = sub.add_parser("plate", help="crop, downscale and palette-lock a backdrop or capsule")
    pl.add_argument("input")
    pl.add_argument("-o", "--output", required=True)
    pl.add_argument("--width", type=int, required=True)
    pl.add_argument("--height", type=int, required=True)
    pl.add_argument("--colors", type=int, default=32)
    pl.add_argument("--dither", action="store_true")
    pl.add_argument("--anchor", choices=["center", "top", "left"], default="center")
    pl.add_argument("--preview", default=None)
    pl.add_argument("--preview-scale", type=int, default=2)

    args = p.parse_args()
    if args.cmd == "key":
        cmd_key(args)
    else:
        cmd_plate(args)


if __name__ == "__main__":
    main()
