# Composite: header + footer from posts/post06-K.jpg, clean gradient in between, then the rendered layer.
import sys
from PIL import Image
repo, layers, out, prefix = sys.argv[1:5]
for k in (1, 2):
    base = Image.open(f"{repo}/posts/post06-{k}.jpg").convert("RGB")
    col = base.crop((20, 0, 21, 1350)).resize((1080, 1350))
    bg = base.copy(); bg.paste(col.crop((0, 256, 1080, 1200)), (0, 256))
    # fade over rows 216-256 so the pill's shadow does not end in a hard line
    mask = Image.linear_gradient("L").resize((1080, 40))
    bg.paste(col.crop((0, 216, 1080, 256)), (0, 216), mask)
    layer = Image.open(f"{layers}/layer{k}.png").convert("RGBA")
    bg = bg.convert("RGBA"); bg.alpha_composite(layer)
    bg.convert("RGB").save(f"{out}/{prefix}-{k}.jpg", quality=92)
