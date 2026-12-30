"""The things in the TrackYourLot factory, written with sand3d (Apache-2.0).

Metres, Z up, every front looks -Y (which is +Z on the web page).
Two colours are placeholders that the page swaps: CLOTH for a lot's fabric, SHIRT for a worker's shirt.
Run: python factory_models.py <folder>
"""
import sys
import sand3d as s3d

CLOTH, SHIRT = "#ff00ff", "#00ff00"
WHITE, TEAL, DARK, STEEL = "#f1f4f1", "#1d8c7a", "#2c3533", "#aab4b1"


def paint(ob, color, kind="plastic", **more):
    s3d.material(ob, kind, color=color, **more)
    return ob


def block(name, w, d, h, r, color, x=0, y=0, z=0, kind="plastic", **more):
    ob = s3d.soften(s3d.box(name, w, d, h), r)
    return s3d.at(paint(ob, color, kind, **more), x=x, y=y, z=z)


def rod(name, d, h, color, x=0, y=0, z=0, rx=0, ry=0, kind="plastic", r=0, **more):
    ob = s3d.cylinder(name, d, h)
    if r:
        s3d.fillet(ob, r)
    return s3d.at(paint(ob, color, kind, **more), x=x, y=y, z=z, rx=rx, ry=ry)


# ---------- Washing ----------
def washer(w=2.2, d=1.9, h=2.35, door_z=1.02):
    front = -d / 2
    cab = s3d.at(s3d.soften(s3d.box("cabinet", w, d, h - 0.08), 0.09), z=0.08)
    s3d.cut(cab, s3d.at(s3d.cylinder("hole", 1.24, 1.0), y=front + 0.95, z=door_z, rx=90))
    paint(cab, WHITE)
    band = block("band", w - 0.16, 0.06, 0.36, 0.02, TEAL, y=front + 0.005, z=h - 0.5)
    drawer = block("drawer", 0.62, 0.07, 0.24, 0.02, WHITE, x=-0.68, y=front - 0.02, z=h - 0.44)
    screen = block("screen", 0.5, 0.05, 0.17, 0.02, "#0f2a2c", x=0.02, y=front - 0.02, z=h - 0.4, emission=0.8)
    dial = rod("dial", 0.25, 0.09, WHITE, x=0.55, y=front - 0.02, z=h - 0.32, rx=90, r=0.02)
    light = rod("light", 0.07, 0.04, "#6fdcc8", x=0.86, y=front - 0.02, z=h - 0.32, rx=90, emission=0.8)
    ring = s3d.revolve("ring", [(0.58, 0), (0.8, 0), (0.8, 0.07), (0.74, 0.13), (0.62, 0.13), (0.58, 0.08)])
    ring = s3d.at(paint(ring, STEEL, "brushed_steel"), y=front, z=door_z, rx=90)
    glass = s3d.at(paint(s3d.dome("glass", 1.18, 0.14), "#9fd0da", "glass", opacity=0.22), y=front - 0.01, z=door_z, rx=90)
    handle = block("handle", 0.1, 0.1, 0.34, 0.03, DARK, x=0.71, y=front - 0.13, z=door_z - 0.17)
    kick = block("kick", w - 0.3, d - 0.2, 0.12, 0.02, DARK)
    return s3d.assembly("washer", cab, band, drawer, screen, dial, light, ring, glass, handle, kick, drum(front, door_z))


def drum(front, z):
    shell = s3d.at(s3d.cylinder("shell", 1.2, 0.88), y=0, z=0)
    s3d.cut(shell, s3d.at(s3d.cylinder("bore", 1.1, 0.9), z=0.06))
    fins = s3d.at(s3d.box("fin", 0.2, 0.09, 0.8), on=s3d.ring(3, 0.48), z=0.04)
    s3d.join(shell, *fins)
    paint(shell, "#8d9a98", "brushed_steel")
    return s3d.at(s3d.group("drum", shell), y=front + 0.94, z=z, rx=90)


# ---------- Stitching ----------
def sewing_station(w=1.85, d=1.05, h=0.98):
    top = block("top", w, d, 0.07, 0.03, "#c2935f", z=h - 0.07)
    edge = block("edge", w - 0.12, d - 0.12, 0.07, 0.01, DARK, z=h - 0.13)
    legs = []
    for x in (-w / 2 + 0.2, w / 2 - 0.2):
        legs += [block("foot", 0.09, d - 0.1, 0.07, 0.02, DARK, x=x), block("post", 0.09, 0.14, h - 0.14, 0.02, DARK, x=x, y=0.1)]
    bar = block("bar", w - 0.4, 0.07, 0.07, 0.02, DARK, y=0.1, z=0.24)
    pedal = s3d.at(block("pedal", 0.44, 0.3, 0.04, 0.015, STEEL, kind="steel"), y=-0.18, z=0.15, rx=14)
    motor = rod("motor", 0.24, 0.34, STEEL, x=0.17, y=0.12, z=0.72, ry=90, kind="steel", r=0.03)
    cloth = block("cloth", 0.78, 0.62, 0.03, 0.012, CLOTH, x=-0.36, y=-0.16, z=h + 0.1, kind="fabric")
    cone = s3d.at(paint(s3d.cone("cone", 0.17, 0.26, d2=0.07), "#ffffff"), x=0.72, y=0.3, z=h + 0.02)
    stand = rod("stand", 0.24, 0.02, DARK, x=0.72, y=0.3, z=h)
    return s3d.assembly("sewing", top, edge, *legs, bar, pedal, motor, cloth, cone, stand, s3d.at(sewing_head(), z=h))


def sewing_head():
    # The classic outline: a bed, a pillar on the right, an arm, and the head that comes down over the needle.
    side = s3d.poly([(-0.62, 0), (0.56, 0), (0.56, 0.78), (-0.56, 0.78), (-0.62, 0.72), (-0.62, 0.36), (-0.32, 0.36), (-0.32, 0.5),
                     (0.24, 0.5), (0.24, 0.1), (-0.62, 0.1)], fillet=0.045)
    frame = s3d.at(s3d.extrude("frame", side, 0.3), y=0.15, rx=90)
    paint(s3d.soften(frame, 0.03), WHITE)
    stripe = block("stripe", 0.62, 0.02, 0.06, 0.008, TEAL, x=0.02, y=-0.152, z=0.6)
    wheel = rod("wheel", 0.33, 0.08, DARK, x=0.56, z=0.62, ry=90, r=0.025)
    hub = rod("hub", 0.13, 0.11, STEEL, x=0.56, z=0.62, ry=90, kind="chrome")
    plate = block("plate", 0.24, 0.2, 0.015, 0.005, STEEL, x=-0.47, z=0.098, kind="steel")
    needle = s3d.group("needle", rod("shaft", 0.045, 0.22, STEEL, x=-0.47, z=0.17, kind="chrome"), block("shoe", 0.12, 0.13, 0.02, 0.008, STEEL, x=-0.47, z=0.15, kind="chrome"))
    pins = [rod("pin", 0.02, 0.24, STEEL, x=x, z=0.77, kind="chrome") for x in (0.1, 0.36)]
    spools = [rod("spool", 0.13, 0.17, c, x=x, z=0.79, kind="fabric", r=0.02) for x, c in ((0.1, "#d8648c"), (0.36, "#4f86d9"))]
    knob = rod("knob", 0.09, 0.05, DARK, x=-0.47, y=-0.15, z=0.6, rx=90, r=0.01)
    return s3d.group("head", frame, stripe, wheel, hub, plate, needle, *pins, *spools, knob)


# ---------- Cutting ----------
def cutter():
    base = block("base", 0.52, 0.34, 0.04, 0.015, STEEL, kind="steel")
    post = block("post", 0.07, 0.12, 0.62, 0.02, STEEL, x=0.14, z=0.03, kind="steel")
    blade = block("blade", 0.12, 0.015, 0.6, 0.004, "#e8eeee", x=0.02, z=0.03, kind="chrome")
    motor = rod("motor", 0.32, 0.4, TEAL, y=0.2, x=0.06, z=0.76, rx=90, r=0.05)
    cap = rod("cap", 0.22, 0.06, DARK, y=-0.19, x=0.06, z=0.76, rx=90, r=0.02)
    grip = paint(s3d.wire("grip", [(0.2, 0, 0.82), (0.44, 0, 0.82), (0.44, 0, 0.5), (0.16, 0, 0.5)], 0.06, fillet=0.07), DARK, "rubber")
    return s3d.assembly("cutter", base, post, blade, motor, cap, grip)


def cloth_roll(d=0.52, h=1.95):
    roll = paint(s3d.fillet(s3d.cylinder("roll", d, h), 0.03), CLOTH, "fabric")
    core = s3d.at(paint(s3d.tube("core", 0.17, 0.12, h + 0.14), "#b98d5e"), z=-0.0)
    flap = block("flap", 0.05, 0.3, h - 0.02, 0.015, CLOTH, x=d / 2 - 0.02, y=-0.1, z=0.01, kind="fabric")
    return s3d.assembly("roll", roll, core, flap)


# ---------- The cart and its load ----------
def cart(w=1.6, d=1.12):
    deck = s3d.at(paint(s3d.soften(s3d.extrude("deck", s3d.rect(w, d, r=0.12), 0.09), 0.02), TEAL), z=0.32)
    mat = s3d.at(paint(s3d.extrude("mat", s3d.rect(w - 0.14, d - 0.14, r=0.08), 0.02), DARK, "rubber"), z=0.4)
    push = paint(s3d.wire("push", [(-w / 2 + 0.07, -0.44, 0.36), (-w / 2 - 0.02, -0.44, 1.42), (-w / 2 - 0.02, 0.44, 1.42), (-w / 2 + 0.07, 0.44, 0.36)], 0.07, fillet=0.16), STEEL, "chrome")
    grip = rod("grip", 0.1, 0.5, DARK, x=-w / 2 - 0.02, y=0.25, z=1.42, rx=90, kind="rubber", r=0.02)
    brace = rod("brace", 0.045, 0.86, STEEL, x=-w / 2 + 0.025, y=0.43, z=0.9, rx=90, kind="chrome")
    wheels = [caster(x, y) for x in (-w / 2 + 0.24, w / 2 - 0.24) for y in (-d / 2 + 0.2, d / 2 - 0.2)]
    return s3d.assembly("cart", deck, mat, push, grip, brace, *wheels)


def caster(x, y):
    tyre = rod("tyre", 0.26, 0.09, "#1b2120", x=x, y=y + 0.045, z=0.13, rx=90, kind="rubber", r=0.025)
    hub = rod("hub", 0.12, 0.11, STEEL, x=x, y=y + 0.055, z=0.13, rx=90, kind="chrome")
    fork = block("fork", 0.09, 0.15, 0.17, 0.02, STEEL, x=x, y=y, z=0.17, kind="steel")
    return s3d.group("caster", tyre, hub, fork)


def folded(w=1.14, d=0.9, layers=3, t=0.095):
    # A folded pile: each layer is rounded at the fold in front and a little out of line.
    parts = []
    for i in range(layers):
        side = s3d.slot(d - 0.02 * (i % 2), t)
        layer = s3d.at(s3d.extrude("layer", side, w - 0.03 * (i % 2), both=True), z=t / 2 + i * t * 0.97, x=0.012 * (i - 1), rx=0, ry=90, rz=0)
        parts.append(s3d.transform(layer, rz=0))
    # The slot runs along X in its own plane; turned so that its length lies along Y.
    for i, p in enumerate(parts):
        s3d.at(p, rx=90, ry=0, rz=90)
        paint(p, CLOTH, "fabric")
    return s3d.assembly("folded", *parts)


# ---------- Quality check ----------
def shirt():
    body = s3d.loft("body", s3d.station(0, 0.72, 0.17, n=3), s3d.station(0.35, 0.66, 0.2, n=3), s3d.station(0.72, 0.7, 0.2, n=3), s3d.station(0.88, 0.56, 0.17, n=2.6), s3d.station(0.95, 0.26, 0.15))
    arms = []
    for s in (-1, 1):
        arms.append(s3d.wire("arm", [(s * 0.24, 0, 0.84), (s * 0.42, 0, 0.68), (s * 0.5, 0, 0.42)], [(0, 0.2), (0.5, 0.19), (1, 0.2)], fillet=0.12))
        arms.append(s3d.at(s3d.sphere("shoulder", 0.21), x=s * 0.25, z=0.72, scale=(1, 0.95, 1)))
    for part in [body, *arms]:
        paint(part, CLOTH, "fabric")
    collar = s3d.at(paint(s3d.torus("collar", 0.3, 0.065), "#f4f1ea", "fabric"), z=0.91)
    hook = paint(s3d.wire("hook", [(0, 0, 0.93), (0, 0, 1.1), (0, 0.07, 1.17), (0, 0.0, 1.24), (0, -0.07, 1.17)], 0.022, fillet=0.03), STEEL, "chrome")
    buttons = [rod("button", 0.04, 0.02, "#f4f1ea", y=-0.095, z=z, rx=90) for z in (0.25, 0.45, 0.65)]
    return s3d.assembly("shirt", body, *arms, collar, hook, *buttons)


def light_table(w=2.7, d=1.5, h=0.95):
    top = block("top", w, d, 0.1, 0.03, WHITE, z=h - 0.1)
    glow = block("glow", w - 0.3, d - 0.3, 0.02, 0.005, "#fff3d6", z=h - 0.005, emission=0.8)
    legs = [rod("leg", 0.09, h - 0.08, DARK, x=x, y=y) for x in (-w / 2 + 0.18, w / 2 - 0.18) for y in (-d / 2 + 0.18, d / 2 - 0.18)]
    shelf = block("shelf", w - 0.3, d - 0.4, 0.05, 0.015, STEEL, z=0.3, kind="steel")
    arm = paint(s3d.wire("arm", [(w / 2 - 0.2, d / 2 - 0.12, h - 0.02), (w / 2 - 0.2, d / 2 - 0.12, h + 1.2), (0.25, d / 2 - 0.5, h + 1.42)], 0.06, fillet=0.2), DARK)
    shade = s3d.at(paint(s3d.shell(s3d.cone("shade", 0.66, 0.3, d2=0.22), 0.02, open="bottom"), TEAL, "painted_metal"), x=0.25, y=d / 2 - 0.5, z=h + 1.12)
    bulb = s3d.at(paint(s3d.sphere("bulb", 0.2), "#fff3d6", emission=0.8), x=0.25, y=d / 2 - 0.5, z=h + 1.13)
    return s3d.assembly("light_table", top, glow, *legs, shelf, arm, shade, bulb)


# ---------- Packing ----------
def conveyor(l=9.6, d=1.3, h=0.92):
    rails = [block("rail", l, 0.08, 0.2, 0.02, TEAL, y=s * (d / 2 - 0.04), z=h - 0.14, kind="painted_metal") for s in (-1, 1)]
    n = 34
    rollers = [rod("roller", 0.15, d - 0.16, STEEL, x=-l / 2 + 0.2 + i * (l - 0.4) / (n - 1), y=d / 2 - 0.08, z=h - 0.07, rx=90, kind="brushed_steel") for i in range(n)]
    legs = []
    for i in range(5):
        x = -l / 2 + 0.5 + i * (l - 1) / 4
        legs += [block("leg", 0.09, 0.09, h - 0.12, 0.015, DARK, x=x, y=s * (d / 2 - 0.1)) for s in (-1, 1)] + [block("tie", 0.07, d - 0.2, 0.07, 0.015, DARK, x=x, z=0.22)]
    stop = s3d.group("stop", block("stop_box", 0.2, 0.12, 0.2, 0.02, "#f2c230", x=l / 2 - 0.5, y=-d / 2 - 0.05, z=h - 0.12), rod("stop_knob", 0.13, 0.07, "#c8372d", x=l / 2 - 0.5, y=-d / 2 - 0.1, z=h - 0.02, rx=90, r=0.02))
    return s3d.assembly("conveyor", *rails, *rollers, *legs, stop)


def carton(w=0.98, d=0.8, h=0.66):
    body = block("body", w, d, h, 0.02, "#c99b66")
    s3d.cut(body, s3d.at(s3d.box("seam", w * 2, 0.012, 0.02), z=h - 0.012))
    tape = block("tape", w + 0.012, 0.15, h * 0.32, 0.004, "#ead9b8", z=h * 0.68 + 0.006)
    label = block("label", 0.32, 0.012, 0.2, 0.003, "#ffffff", x=0.24, y=-d / 2 - 0.002, z=0.12)
    bars = [block("ink", 0.02 + 0.012 * (i % 2), 0.012, 0.09, 0.002, "#1b2120", x=0.13 + i * 0.045, y=-d / 2 - 0.007, z=0.18) for i in range(6)]
    grip = block("grip", 0.24, 0.012, 0.07, 0.004, "#6e4f2e", x=-0.2, y=-d / 2 - 0.001, z=0.36)
    return s3d.assembly("carton", body, tape, label, *bars, grip)


# ---------- Dispatch ----------
def truck():
    chassis = block("chassis", 7.3, 0.9, 0.22, 0.03, DARK, x=0.1, z=0.55)
    return s3d.assembly("truck", chassis, *cargo(), *cab(), *[wheel(x, s) for x in (-2.75, 1.35, 2.35) for s in (-1, 1)])


def cargo(l=5.5, w=2.2, h=2.35, x0=-1.72, z=0.8):
    x = x0 + l / 2
    shell = s3d.at(s3d.soften(s3d.box("cargo", l, w, h), 0.07), x=x, z=z)
    s3d.cut(shell, s3d.at(s3d.box("inside", l, w - 0.16, h - 0.18), x=x + 0.12, z=z + 0.09))
    paint(shell, "#f6f8f6", "painted_metal", metallic=0.05, roughness=0.35)
    stripe = [block("stripe", l - 0.24, 0.02, 0.24, 0.006, TEAL, x=x, y=s * (w / 2 + 0.002), z=z + 0.18) for s in (-1, 1)]
    skirt = [block("skirt", 2.6, 0.05, 0.3, 0.015, STEEL, x=-0.72, y=s * (w / 2 - 0.08), z=0.48, kind="steel") for s in (-1, 1)]
    trim = [block("trim", 0.07, 0.07, h, 0.015, STEEL, x=x0 + l - 0.03, y=s * (w / 2 - 0.01), z=z, kind="steel") for s in (-1, 1)]
    # The back doors stand open, folded along the sides.
    doors = [block("door", 1.0, 0.06, h - 0.12, 0.02, "#e4e9e6", x=x0 + l - 0.52, y=s * (w / 2 + 0.07), z=z + 0.05) for s in (-1, 1)]
    lamps = [block("lamp", 0.05, 0.22, 0.11, 0.015, "#c8372d", x=x0 + l + 0.0, y=s * 0.85, z=0.62, emission=0.8) for s in (-1, 1)]
    ramp = s3d.at(block("ramp", 1.55, 1.5, 0.06, 0.02, STEEL, kind="steel"), x=x0 + l + 0.68, z=0.42, ry=32)
    return [shell, *stripe, *skirt, *trim, *doors, *lamps, ramp]


def cab(w=2.1):
    # Side view, nose to the left (-X): bumper, short bonnet, raked windscreen, roof.
    side = s3d.poly([(-3.95, 0.42), (-1.85, 0.42), (-1.85, 2.62), (-2.95, 2.62), (-3.62, 1.72), (-3.95, 1.55)], fillet=0.16)
    body = s3d.at(s3d.extrude("cab", side, w), y=w / 2, rx=90)
    for s in (-1, 1):
        s3d.cut(body, s3d.at(s3d.cylinder("arch", 1.16, 0.7), x=-2.75, y=s * (w / 2) + 0.35, z=0.5, rx=90))
    s3d.soften(body, 0.05)
    paint(body, TEAL, "painted_metal", metallic=0.1, roughness=0.3)
    glass = dict(kind="glossy_plastic", roughness=0.08)
    screen = s3d.at(block("windscreen", 1.0, w - 0.26, 0.03, 0.01, "#16292d", **glass), x=-3.3, z=2.17, ry=-53.3)
    sides = []
    for s in (-1, 1):
        win = s3d.extrude("window", s3d.poly([(-3.3, 1.72), (-2.12, 1.72), (-2.12, 2.4), (-2.84, 2.4)], fillet=0.06), 0.03)
        sides += [s3d.at(paint(win, "#16292d", **glass), y=s * (w / 2 + 0.005) + 0.015, rx=90),
                  block("handle", 0.22, 0.05, 0.05, 0.015, STEEL, x=-2.2, y=s * (w / 2 + 0.02), z=1.45, kind="chrome"),
                  block("seam", 0.018, 0.02, 1.1, 0.004, "#12594d", x=-2.02, y=s * (w / 2 - 0.004), z=0.95),
                  block("mirror", 0.1, 0.16, 0.36, 0.03, DARK, x=-3.4, y=s * (w / 2 + 0.2), z=1.75),
                  rod("stem", 0.04, 0.22, DARK, x=-3.4, y=s * (w / 2) + 0.11 + 0.11 * s, z=1.95, rx=90),
                  block("headlight", 0.06, 0.38, 0.2, 0.03, "#fff6dc", x=-3.95, y=s * 0.72, z=0.92, emission=0.8)]
    bumper = block("bumper", 0.2, w + 0.06, 0.28, 0.05, DARK, x=-3.98, z=0.4)
    grille = [block("grille", 0.04, 0.84, 0.05, 0.012, DARK, x=-3.955, z=0.86 + i * 0.1) for i in range(4)]
    visor = block("visor", 0.3, w - 0.1, 0.06, 0.02, "#12594d", x=-2.95, z=2.6)
    return [body, screen, *sides, bumper, *grille, visor]


def wheel(x, s, d=0.98, t=0.34, y=0.92):
    tyre = s3d.revolve("tyre", [(0.27, 0), (d / 2 - 0.05, 0), (d / 2, 0.06), (d / 2, t - 0.06), (d / 2 - 0.05, t), (0.27, t)])
    paint(tyre, "#191e1d", "rubber")
    rim = s3d.revolve("rim", [(0, 0.1), (0.1, 0.1), (0.12, 0.16), (0.24, 0.2), (0.28, t - 0.02), (0.28, 0.02), (0, 0.02)])
    s3d.hole(rim, 0.07, on=s3d.ring(6, 0.185))
    paint(rim, "#dfe4e2", "brushed_steel")
    return s3d.at(s3d.group("wheel", tyre, rim), x=x, y=s * (y - t / 2), z=d / 2, rx=90 if s < 0 else -90)


# ---------- People ----------
def worker():
    apron = s3d.loft("apron", s3d.station(0.68, 0.46, 0.3, n=2.8), s3d.station(0.9, 0.44, 0.29, n=2.6), s3d.station(1.34, 0.34, 0.31, n=2.6))
    apron = s3d.split(apron, s3d.Frame((0, 0.02, 0), normal=(0, -1, 0)))
    paint(apron, "#e9efec", "fabric")
    return s3d.assembly("worker", *worker_body(), apron)


def worker_body(trousers="#37434d"):
    legs, shoes = [], []
    for s in (-1, 1):
        legs.append(paint(s3d.wire("leg", [(s * 0.13, 0, 0.95), (s * 0.14, -0.02, 0.5), (s * 0.14, 0, 0.08)], [(0, 0.24), (0.5, 0.19), (1, 0.15)], fillet=0.15), trousers, "fabric"))
        shoes.append(block("shoe", 0.15, 0.32, 0.11, 0.045, "#1b2120", x=s * 0.14, y=-0.05))
    torso = s3d.loft("torso", s3d.station(0.86, 0.42, 0.26, n=2.6), s3d.station(1.1, 0.4, 0.25, n=2.4), s3d.station(1.38, 0.5, 0.28, n=2.4), s3d.station(1.5, 0.4, 0.23), s3d.station(1.56, 0.16, 0.15))
    paint(torso, SHIRT, "fabric")
    arms, hands = [], []
    for s in (-1, 1):
        arms.append(paint(s3d.wire("arm", [(s * 0.23, 0, 1.43), (s * 0.31, -0.03, 1.16), (s * 0.2, -0.36, 1.12)], [(0, 0.16), (0.5, 0.13), (1, 0.1)], fillet=0.12), SHIRT, "fabric"))
        arms.append(s3d.at(paint(s3d.sphere("shoulder", 0.19), SHIRT, "fabric"), x=s * 0.23, z=1.335))
        hands.append(s3d.at(paint(s3d.sphere("hand", 0.12), "#a9714b"), x=s * 0.19, y=-0.41, z=1.06))
    neck = rod("neck", 0.13, 0.12, "#a9714b", z=1.53)
    head = s3d.at(paint(s3d.sphere("head", 0.34), "#a9714b"), z=1.6, scale=(0.92, 1, 1.12))
    hair = s3d.split(s3d.sphere("hair", 0.365), s3d.Frame((0, -0.02, 0.2), normal=(0, 0.82, 0.57)))
    hair = s3d.at(paint(hair, "#241a17", "fabric"), z=1.6, scale=(0.94, 1, 1.12))
    return [*legs, *shoes, torso, *arms, *hands, neck, head, hair]


def supervisor():
    """The same build as a worker, but with a bright vest, a cap, a name badge and a clipboard."""
    body = worker_body(trousers="#22303a")
    vest = s3d.loft("vest", s3d.station(0.84, 0.47, 0.31, n=2.7), s3d.station(1.1, 0.45, 0.3, n=2.5), s3d.station(1.36, 0.53, 0.325, n=2.5), s3d.station(1.47, 0.42, 0.28, n=2.4))
    paint(vest, "#ffd21f", "fabric")
    bands = []
    for z, w, d in ((0.93, 0.48, 0.32), (1.12, 0.47, 0.315)):
        bands.append(s3d.at(paint(s3d.extrude("band", s3d.superellipse(w, d, n=2.6), 0.055), "#f4f7f5"), z=z))
    zip_ = block("zip", 0.025, 0.02, 0.5, 0.005, DARK, y=-0.158, z=0.9)
    badge = block("badge", 0.11, 0.02, 0.14, 0.008, "#ffffff", x=0.12, y=-0.165, z=1.2)
    stripe = block("badge_stripe", 0.11, 0.022, 0.04, 0.004, TEAL, x=0.12, y=-0.166, z=1.3)
    cap = s3d.at(paint(s3d.dome("cap", 0.4, 0.2), TEAL, "fabric"), z=1.8, y=0.005)
    brim = s3d.at(paint(s3d.extrude("brim", s3d.superellipse(0.32, 0.36, n=2.4), 0.025), TEAL, "fabric"), y=-0.16, z=1.795)
    board = s3d.group("clipboard", block("board", 0.32, 0.42, 0.025, 0.01, "#8a5f38"), block("paper", 0.27, 0.35, 0.01, 0.003, "#ffffff", y=-0.02, z=0.024),
                      block("clip", 0.14, 0.06, 0.04, 0.01, STEEL, y=0.18, z=0.022, kind="chrome"), *[block("ink", 0.19, 0.016, 0.004, 0.001, "#5b6a67", y=0.1 - i * 0.07, z=0.032) for i in range(4)])
    return s3d.assembly("supervisor", *body, vest, *bands, zip_, badge, stripe, cap, brim, s3d.at(board, y=-0.5, z=1.08, rx=28))


MODELS = [washer, sewing_station, cutter, cloth_roll, cart, folded, shirt, light_table, conveyor, carton, truck, worker, supervisor]

if __name__ == "__main__":
    only = sys.argv[2:]
    for make in MODELS:
        if only and make.__name__ not in only:
            continue
        s3d.empty_scene()
        s3d.units("m")
        s3d.facets(24, smooth=True)
        try:
            s3d.export(make(), f"{sys.argv[1]}/{make.__name__}.glb")
            print("made", make.__name__)
        except Exception as e:
            print("FAILED", make.__name__, type(e).__name__, str(e)[:300])
