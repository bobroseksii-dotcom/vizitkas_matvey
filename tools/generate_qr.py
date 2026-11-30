"""Создаёт QR-код опубликованного сайта-портфолио."""
from pathlib import Path
import sys

try:
    import qrcode
except ImportError as exc:
    raise SystemExit("Установите библиотеку: pip install qrcode[pil]") from exc

if len(sys.argv) != 2 or not sys.argv[1].startswith(("https://", "http://")):
    raise SystemExit('Использование: python tools/generate_qr.py "https://USERNAME.github.io/REPOSITORY/"')

root = Path(__file__).resolve().parents[1]
image = qrcode.make(sys.argv[1])
output = root / "assets" / "site-qr.png"
image.save(output)
print(f"QR-код сохранён: {output}")
