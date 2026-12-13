# Converts one PNG to a 480x252 WebP card thumbnail: python -I tools/thumbs.py in.png out.webp [quality] (one place for the resize, called by thumbs.js).
import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGB').resize((480, 252), Image.LANCZOS)
im.save(sys.argv[2], 'WEBP', quality=int(sys.argv[3]) if len(sys.argv) > 3 else 72, method=6)
