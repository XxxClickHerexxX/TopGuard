"""Generate night overrides for the Fokusda site stylesheets.
Reads web.css, showroom.css, day.css, premium.css; for every declaration whose colour is light (or dark ink),
emits the same selector, scoped to the night root, with the colour mapped to the Studio Night palette.
Phone pictures, the admin-panel picture and tone colours are left alone."""
import re, sys, colorsys

SRC = sys.argv[1]
OUT = sys.argv[2]
FILES = ["web.css", "showroom.css", "day.css", "premium.css"]
SKIP_SEL = re.compile(r"(m-phone|\.fk\b|mx-fk|sr-dash|phone|island|dk-|dy-tt-cell\.now|::selection|mx-skip|sr-mark|dy-dial li b|\.lk-|dy-swatches i|mx-header)")
COLOR = re.compile(r"#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b|rgba?\([^)]*\)")
PROPS = {"background", "background-color", "color", "border", "border-color", "border-top", "border-bottom", "border-left",
         "border-right", "border-top-color", "border-bottom-color", "box-shadow", "outline-color", "fill", "stroke", "border-image"}

def parse(c):
    if c.startswith("#"):
        h = c[1:]
        if len(h) == 3: h = "".join(x * 2 for x in h)
        return int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), 1.0
    nums = [float(x) for x in re.findall(r"[\d.]+", c)]
    if len(nums) < 3: return None
    return nums[0], nums[1], nums[2], (nums[3] if len(nums) > 3 else 1.0)

def lum(r, g, b):
    f = lambda v: (v / 255) / 12.92 if v / 255 <= 0.03928 else (((v / 255) + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)

def sat(r, g, b):
    return colorsys.rgb_to_hls(r / 255, g / 255, b / 255)[2]

STATUS_SEL = re.compile(r"(em\.|\.ok|\.warn|\.off|chip|plate|badge|pill|tag|break|live|\.yes|\.part|status)")

def map_color(c, prop, sel=""):
    p = parse(c)
    if not p: return None
    r, g, b, a = p
    L, S = lum(r, g, b), sat(r, g, b)
    tone = S > 0.42 and 0.08 < L < 0.75   # saturated app/tone colours stay
    if tone: return None
    is_bg = prop.startswith("background")
    is_line = prop.startswith("border") or prop in ("box-shadow", "outline-color", "stroke")
    if is_bg:
        if a < 1:
            if L > 0.5: return f"rgba(238,234,228,{min(0.14, a * 0.35):.3f})"   # light veils -> faint light veils
            return None
        h_, l_, s_ = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
        if s_ > 0.25 and L > 0.45 and STATUS_SEL.search(sel):   # pastel status tints keep their hue
            rr, gg, bb = colorsys.hls_to_rgb(h_, 0.55, 0.6)
            return f"rgba({round(rr*255)},{round(gg*255)},{round(bb*255)},0.18)"
        if L > 0.86: return "var(--n-raise)"      # white tiles
        if L > 0.55: return "var(--n-bg2)"        # cream / stone bands
        if L > 0.25: return "var(--n-raise-2)"
        return None                                 # already dark
    if is_line:
        if L > 0.5: return f"rgba(238,234,228,{0.10 if a >= 0.5 else 0.06})"
        if L < 0.1 and a < 0.5: return f"rgba(0,0,0,{min(0.6, a * 2.5):.2f})"   # shadows deepen
        return None
    if prop in ("color", "fill"):
        if L < 0.03: return "var(--n-ink)"
        if L < 0.30: return "var(--n-dim)"
        return None
    return None

def transform_decl(prop, val, sel=""):
    changed = False
    def rep(m):
        nonlocal changed
        n = map_color(m.group(0), prop, sel)
        if n: changed = True; return n
        return m.group(0)
    v = COLOR.sub(rep, val)
    return v if changed else None

def scope(sel):
    out = []
    for s in sel.split(","):
        s = s.strip()
        if not s or SKIP_SEL.search(s): continue
        if ".look-dusk" in s: s = s.replace(".look-dusk", ".look-dusk.look-night", 1)
        elif s.startswith(".mx.") or s.startswith(".mx "): s = ".mx.look-night" + s[3:]
        elif s.startswith(":root"): continue
        else: s = ".look-night " + s
        out.append(s)
    return ", ".join(out)

def walk(css, out, media=None):
    i = 0
    while i < len(css):
        j = css.find("{", i)
        if j < 0: break
        head = css[i:j].strip()
        head = re.sub(r"/\*.*?\*/", "", head, flags=re.S).strip()
        depth, k = 1, j + 1
        while depth and k < len(css):
            if css[k] == "{": depth += 1
            elif css[k] == "}": depth -= 1
            k += 1
        body = css[j + 1:k - 1]
        if head.startswith("@media"):
            inner = []
            walk(body, inner)
            if inner: out.append(head + " {\n" + "\n".join(inner) + "\n}")
        elif head.startswith("@"):
            pass
        else:
            sel = scope(head)
            if sel:
                decls = []
                for d in re.sub(r"/\*.*?\*/", "", body, flags=re.S).split(";"):
                    if ":" not in d: continue
                    prop, val = d.split(":", 1)
                    prop = prop.strip()
                    if prop not in PROPS: continue
                    nv = transform_decl(prop, val.strip(), sel)
                    if nv: decls.append(f"{prop}: {nv}")
                if decls: out.append(f"{sel} {{ {'; '.join(decls)}; }}")
        i = k

out = ["/* GENERATED by gen_night.py from web.css, showroom.css, day.css, premium.css. Do not edit by hand; edit night.css. */"]
for f in FILES:
    css = open(f"{SRC}/{f}").read()
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    block = []
    walk(css, block)
    out.append(f"/* from {f} */")
    out += block
open(OUT, "w").write("\n".join(out) + "\n")
print(len(out), "rules")
