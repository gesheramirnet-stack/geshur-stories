# Composite on post 7's backgrounds: keeps logo, page count, top wave, "swipe" button and footer; clears the rest.
import sys
from PIL import Image
repo, layers, out, prefix = sys.argv[1:5]
for k in (1, 2):
    base = Image.open(f"{repo}/posts/post07-{k}.jpg").convert("RGB")
    bg = base.copy()
    if k == 1:
        col = base.crop((1060, 0, 1061, 1350)).resize((1080, 1350))
        bg.paste(col.crop((560, 150, 1080, 340)), (560, 150))
        mask = Image.linear_gradient("L").resize((520, 24))
        bg.paste(col.crop((560, 126, 1080, 150)), (560, 126), mask)
        bg.paste(col.crop((0, 340, 1080, 1195)), (0, 340))
    else:
        col = base.crop((20, 0, 21, 1350)).resize((1080, 1350))
        bg.paste(col.crop((0, 180, 1080, 1200)), (0, 180))
        mask = Image.linear_gradient("L").resize((1080, 40))
        logo = base.crop((40, 140, 230, 186))  # keep the logo's white speech-bubble tail only
        tail = logo.convert("L").point(lambda v: 255 if v >= 252 else 0)
        bg.paste(col.crop((0, 140, 1080, 180)), (0, 140), mask)
        bg.paste(col.crop((40, 180, 230, 190)), (40, 180))
        bg.paste(logo, (40, 140), tail)
        foot = Image.open(f"{repo}/posts/post06-2.jpg").convert("RGB").crop((0, 1190, 1080, 1350))
        bg.paste(foot, (0, 1190))
    layer = Image.open(f"{layers}/layer{k}.png").convert("RGBA")
    bg = bg.convert("RGBA"); bg.alpha_composite(layer)
    bg.convert("RGB").save(f"{out}/{prefix}-{k}.jpg", quality=92)
