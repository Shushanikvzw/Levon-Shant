#!/usr/bin/env python3
"""Writes share/<event|post|album>-<id>[-nl|-en].html plus a preview picture for each item.

Social networks do not run the website's own code, so they can only show the picture and title
of an event when it has a page of its own. Visitors are sent on to the event at once.
Reads the public data only, with the same public key as the website (taken from app.js).
Run by .github/workflows/share-pages.yml.
"""
import hashlib, html, io, json, re, sys, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "share"
APP = (ROOT / "app.js").read_text(encoding="utf8")
API = re.search(r'url:\s*"(https://[^"]+)"', APP)[1]
KEY = re.search(r'anonKey:\s*"([^"]+)"', APP)[1]
cname = ROOT / "CNAME"
SITE = f"https://{cname.read_text().split()[0]}/" if cname.exists() and cname.read_text().split() else re.search(r'SITE_URL = "([^"]+)"', APP)[1]
LANGS = {"hy": ("hy_AM", "Լևոն Շանթի անվան շաբաթօրյա դպրոց", "Բացել"),
         "nl": ("nl_BE", "Levon Shant Zaterdagschool", "Openen"),
         "en": ("en_US", "Levon Shant Saturday School", "Open")}
MAX_BYTES = 30_000_000


def get(url, headers=None):
    with urllib.request.urlopen(urllib.request.Request(url, headers=headers or {"User-Agent": "share-pages"}), timeout=40) as r:
        data = r.read(MAX_BYTES + 1)
    if len(data) > MAX_BYTES:
        raise ValueError("picture too large")
    return data


def rows(table):
    found, step = [], 500
    while True:
        part = json.loads(get(f"{API}/rest/v1/{table}?select=*&order=id&limit={step}&offset={len(found)}",
                              {"apikey": KEY, "Authorization": f"Bearer {KEY}"}))
        found += part
        if len(part) < step:
            return found


def text(item, field, lang):
    own = item.get(field if lang == "hy" else f"{field}_{lang}")
    return (own or item.get(field) or item.get(f"{field}_nl") or item.get(f"{field}_en") or "").strip()


def youtube(url):
    m = re.search(r"(?:v=|youtu\.be/|shorts/|embed/)([\w-]{6,})", url or "")
    return f"https://i.ytimg.com/vi/{m[1]}/hqdefault.jpg" if m else None


def source_picture(kind, item):
    media = item.get("media") or [] if kind == "album" else [{"url": item.get("media_url"), "type": item.get("media_type") or "image"}]
    media = [m for m in media if isinstance(m, dict) and str(m.get("url") or "").startswith("https://")]
    for m in media:
        if m.get("type") == "image":
            return m["url"]
    for m in media:
        if m.get("type") == "youtube" and youtube(m["url"]):
            return youtube(m["url"])
    return None


def picture(name, url):
    """A 1200x630 picture that shows the whole poster on a soft, blurred background."""
    if not url:
        return None
    file = f"{name}-{hashlib.sha256(url.encode()).hexdigest()[:10]}.jpg"
    if (OUT / file).exists():
        return file
    try:
        from PIL import Image, ImageEnhance, ImageFilter, ImageOps
        img = ImageOps.exif_transpose(Image.open(io.BytesIO(get(url))))
        img.thumbnail((2400, 2400))
        if img.mode in ("RGBA", "LA", "P"):
            img = img.convert("RGBA")
            white = Image.new("RGBA", img.size, "white")
            white.alpha_composite(img)
            img = white
        img = img.convert("RGB")
        back = ImageOps.fit(img, (300, 158)).filter(ImageFilter.GaussianBlur(9)).resize((1200, 630))
        back = ImageEnhance.Brightness(back).enhance(.6)
        front = ImageOps.contain(img, (1200, 630))
        back.paste(front, ((1200 - front.width) // 2, (630 - front.height) // 2))
        for quality in (84, 74, 62):
            data = io.BytesIO()
            back.save(data, "JPEG", quality=quality, optimize=True, progressive=True)
            if data.tell() < 290_000:   # WhatsApp skips heavy pictures
                break
        (OUT / file).write_bytes(data.getvalue())
        return file
    except Exception as err:  # one broken picture must not stop the others
        print(f"  picture of {name} skipped: {err}")
        return None


# The website's and the Christmas tree's own share pictures: (left, top, width, height) of the place for the logo
LOGO_PLACES = {"school": (270, 34, 660, 362), "tree-hy": (100, 72, 250, 188), "tree-nl": (100, 72, 250, 188), "tree-en": (100, 72, 250, 188)}


def with_logo(data):
    """Puts the logo from the staff area into the pictures of tools/share-base."""
    from PIL import Image, ImageChops
    logo = Image.open(io.BytesIO(data)).convert("RGBA")
    white = Image.new("RGBA", logo.size, "white")
    white.alpha_composite(logo)
    logo = white.convert("RGB")
    # cut off the empty white margins, so the drawing itself is as large as possible
    edge = ImageChops.difference(logo, Image.new("RGB", logo.size, "white")).convert("L").point(lambda v: 255 if v > 14 else 0).getbbox()
    logo = logo.crop(edge) if edge else logo
    for name, (x, y, w, h) in LOGO_PLACES.items():
        base = Image.open(ROOT / "tools" / "share-base" / f"{name}.png").convert("RGB")
        scale = min(w / logo.width, h / logo.height)
        small = logo.resize((max(1, round(logo.width * scale)), max(1, round(logo.height * scale))), Image.LANCZOS)
        base.paste(small, (x + (w - small.width) // 2, y + (h - small.height) // 2))
        out = io.BytesIO()
        base.save(out, "JPEG", quality=88, optimize=True, progressive=True)
        file = OUT / f"{name}.jpg"
        if not file.exists() or file.read_bytes() != out.getvalue():
            file.write_bytes(out.getvalue())


def school_logo():
    try:
        found = json.loads(get(f"{API}/rest/v1/site_content?select=value_hy&key=eq.logoUrl", {"apikey": KEY, "Authorization": f"Bearer {KEY}"}))
        url = (found[0].get("value_hy") or "") if found else ""
        data = get(url) if url.startswith("https://") else b""
        # a small logo would look blurry here: then the sharp one next to the base pictures is used
        from PIL import Image
        if not data or max(Image.open(io.BytesIO(data)).size) < 900:
            data = (ROOT / "tools" / "share-base" / "logo.png").read_bytes()
        with_logo(data)
        print("logo placed in the share pictures")
    except Exception as err:
        print(f"logo skipped, share pictures unchanged: {err}")


def page(kind, item, lang, img):
    locale, school, open_word = LANGS[lang]
    title = " ".join(text(item, "title", lang).split()) or school
    # the date of an announcement is the day it was published, not the day something takes place
    date = "" if kind == "post" else str(item.get("event_date" if kind == "album" else "date") or "")
    d = re.fullmatch(r"(\d{4})-(\d\d)-(\d\d)", date)
    date = f"{d[3]}/{d[2]}/{d[1]}" if d else ""
    body = " ".join(text(item, "description" if kind == "album" else "body", lang).split())
    if len(body) > 180:
        body = body[:180].rsplit(" ", 1)[0] + "…"
    about = " · ".join(x for x in (date, body or school) if x)
    e = lambda s: html.escape(s, quote=True)
    suffix = "" if lang == "hy" else f"-{lang}"
    me = f"{SITE}share/{kind}-{item['id']}{suffix}.html"
    pic = f"{SITE}share/{img}" if img else f"{SITE}share/school.jpg"
    go = f"../?{kind}={item['id']}" + ("" if lang == "hy" else f"&lang={lang}")
    return f"""<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)} | {e(school)}</title>
<meta name="description" content="{e(about)}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="{e(school)}">
<meta property="og:locale" content="{locale}">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(about)}">
<meta property="og:url" content="{e(me)}">
<meta property="og:image" content="{e(pic)}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{e(title)}">
<meta name="twitter:card" content="summary_large_image">
<script>location.replace({json.dumps(go)});</script>
<style>body{{margin:0;padding:24px;font:17px/1.6 system-ui,sans-serif;background:#12353D;color:#fff;text-align:center}}img{{max-width:100%;border-radius:12px}}a{{color:#F8DC93}}</style>
</head>
<body>
<h1>{e(title)}</h1>
<p>{e(about)}</p>
<p><a href="{e(go)}">{open_word}</a></p>
</body>
</html>
"""


def main():
    OUT.mkdir(exist_ok=True)
    items = [("event" if p.get("type") == "event" else "post", p) for p in rows("posts")]
    items += [("album", a) for a in rows("gallery_albums")]
    school_logo()
    keep, known = {f"{n}.jpg" for n in LOGO_PLACES}, {f.name for f in OUT.iterdir()}
    for kind, item in items:
        item["id"] = str(item.get("id"))
        if not re.fullmatch(r"[A-Za-z0-9-]{1,64}", item["id"]):
            continue
        name = f"{kind}-{item['id']}"
        img = picture(name, source_picture(kind, item))
        if img:
            keep.add(img)
        # A post keeps both addresses, so a shared link still works after an announcement becomes an event
        for address in (kind,) if kind == "album" else ("event", "post"):
            for lang in LANGS:
                file = f"{address}-{item['id']}" + ("" if lang == "hy" else f"-{lang}") + ".html"
                new = page(kind, item, lang, img)
                if not (OUT / file).exists() or (OUT / file).read_text(encoding="utf8") != new:
                    (OUT / file).write_text(new, encoding="utf8")
                keep.add(file)
    for old in known - keep:      # deleted on the website: no longer shareable
        (OUT / old).unlink()
    print(f"{len(items)} items, {len(keep)} files, {len(known - keep)} removed")


if __name__ == "__main__":
    sys.exit(main())
