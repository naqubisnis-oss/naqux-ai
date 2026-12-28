#!/usr/bin/env python3
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "public" / "1000163539.png"
RES = ROOT / "android" / "app" / "src" / "main" / "res"

if not SOURCE.exists():
    raise SystemExit(f"Official NAQUX logo not found: {SOURCE}")

logo = Image.open(SOURCE).convert("RGBA")
# Fit the official mark into a square canvas without stretching or cropping it.
side = max(logo.width, logo.height)
square = Image.new("RGBA", (side, side), (0, 0, 0, 0))
square.alpha_composite(logo, ((side - logo.width) // 2, (side - logo.height) // 2))

densities = {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}
for density, size in densities.items():
    folder = RES / f"mipmap-{density}"
    folder.mkdir(parents=True, exist_ok=True)
    icon = square.resize((size, size), Image.Resampling.LANCZOS)
    icon.save(folder / "ic_launcher.png", optimize=True)
    icon.save(folder / "ic_launcher_round.png", optimize=True)

# Android 8+ adaptive icon foreground, with safe padding for launcher masks.
foreground_folder = RES / "drawable-nodpi"
foreground_folder.mkdir(parents=True, exist_ok=True)
canvas = Image.new("RGBA", (432, 432), (0, 0, 0, 0))
mark = square.copy()
mark.thumbnail((300, 300), Image.Resampling.LANCZOS)
canvas.alpha_composite(mark, ((432 - mark.width) // 2, (432 - mark.height) // 2))
canvas.save(foreground_folder / "ic_launcher_foreground.png", optimize=True)

(RES / "drawable").mkdir(parents=True, exist_ok=True)
(RES / "drawable" / "ic_launcher_background.xml").write_text(
    '<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle"><solid android:color="#101318"/></shape>\n',
    encoding="utf-8",
)
adaptive = RES / "mipmap-anydpi-v26"
adaptive.mkdir(parents=True, exist_ok=True)
(adaptive / "ic_launcher.xml").write_text(
    '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android"><background android:drawable="@drawable/ic_launcher_background"/><foreground android:drawable="@drawable/ic_launcher_foreground"/></adaptive-icon>\n',
    encoding="utf-8",
)
print("Generated NAQUX launcher icons for all Android densities and adaptive launchers.")
