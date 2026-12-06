# Shared timeline for the Dribbble video (seconds, 60fps).
FPS = 60
DUR = 13.0
N = int(FPS * DUR)

CLICK = 1.10          # cursor clicks reload
CUT = 1.28            # page goes white (reload)
FADE = 0.10           # crossfade length into the white frame
REC_START = 0.683     # recorded time of first white frame after reload

def ease(x):  # easeInOutCubic
    x = max(0.0, min(1.0, x))
    return 4 * x * x * x if x < .5 else 1 - (-2 * x + 2) ** 3 / 2

def ease_out(x):
    x = max(0.0, min(1.0, x))
    return 1 - (1 - x) ** 3

def toolbar(v):
    """angle (deg), progress 0..1, progress opacity"""
    a = 360 * ease((v - CLICK) / 0.75) if v > CLICK else 0
    if v < CLICK + 0.04:
        return a, 0.0, 0.0
    t = v - (CLICK + 0.04)
    if t < 0.25:   prog = 0.35 * ease_out(t / 0.25)
    elif t < 0.75: prog = 0.35 + 0.45 * ease((t - 0.25) / 0.5)
    else:          prog = 0.80 + 0.20 * ease_out((t - 0.75) / 0.25)
    op = 1.0 if t < 1.0 else max(0.0, 1 - (t - 1.0) / 0.25)
    return a, prog, op

def toolbar_active(v):
    return CLICK - 0.02 < v < CLICK + 1.35

def cursor(v):
    """x, y (tip), opacity, scale"""
    P0, P1, P2 = (1215, 560), (1041, 88), (1150, 330)
    if v < 0.45 or v > 2.1:
        return None
    if v < 1.02:
        k = ease((v - 0.45) / 0.57); x, y = P0[0] + (P1[0] - P0[0]) * k, P0[1] + (P1[1] - P0[1]) * k
    elif v < 1.35:
        x, y = P1
    else:
        k = ease((v - 1.35) / 0.6); x, y = P1[0] + (P2[0] - P1[0]) * k, P1[1] + (P2[1] - P1[1]) * k
    op = min(1.0, (v - 0.45) / 0.15) * (1.0 if v < 1.7 else max(0.0, 1 - (v - 1.7) / 0.35))
    s = 1.0
    if CLICK - 0.06 < v < CLICK + 0.12:
        s = 1 - 0.14 * (1 - abs(v - (CLICK + 0.03)) / 0.09) if abs(v - (CLICK + 0.03)) < 0.09 else 1.0
    return x, y, op, s
