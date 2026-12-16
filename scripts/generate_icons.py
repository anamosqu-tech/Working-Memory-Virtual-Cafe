#!/usr/bin/env python3
"""Genera iconos provisionales (sin texto) para la demo de cafetería.

Los iconos son material provisional: formas planas dibujadas localmente, no
fotografías. Se pueden sustituir por fotos reales manteniendo el mismo nombre
de archivo y la misma ruta declarada en estimulos.json.
"""
from __future__ import annotations

import json
import math
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
DATA = json.loads((ROOT / "estimulos.json").read_text(encoding="utf-8"))
OUT = ROOT / "assets" / "icons"
OUT.mkdir(parents=True, exist_ok=True)

S = 4  # supersampling
W = 512 * S

CAT_COLORS = {
    "comida": "#C4552D",
    "guarnicion": "#4F7A3A",
    "bebida": "#2E6F9E",
    "postre": "#9A4F7A",
}


def canvas(cat: str) -> tuple[Image.Image, ImageDraw.ImageDraw]:
    img = Image.new("RGBA", (W, W), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    m = 34 * S
    d.rounded_rectangle(
        (m, m, W - m, W - m),
        radius=118 * S,
        fill="#FFF9EE",
        outline=CAT_COLORS[cat],
        width=12 * S,
    )
    return img, d


def ellipse(d, box, fill, outline=None, width=0):
    d.ellipse([v * S for v in box], fill=fill, outline=outline, width=width * S)


def rect(d, box, fill, radius=0, outline=None, width=0):
    args = [v * S for v in box]
    if radius:
        d.rounded_rectangle(args, radius=radius * S, fill=fill, outline=outline, width=width * S)
    else:
        d.rectangle(args, fill=fill, outline=outline, width=width * S)


def poly(d, points, fill, outline=None, width=0):
    pts = [(x * S, y * S) for x, y in points]
    d.polygon(pts, fill=fill)
    if outline:
        d.line(pts + [pts[0]], fill=outline, width=width * S, joint="curve")


def line(d, points, fill, width=6):
    d.line([(x * S, y * S) for x, y in points], fill=fill, width=width * S, joint="curve")


def plate(d, cx=256, cy=300, r=150):
    ellipse(d, (cx - r, cy - r * 0.55, cx + r, cy + r * 0.55), "#FFFFFF", "#D9CBB8", 5)
    ellipse(d, (cx - r * 0.78, cy - r * 0.43, cx + r * 0.78, cy + r * 0.43), "#F4EBDD")


def bowl(d, cx=256, cy=285, w=190, h=105):
    d.pieslice([(cx - w) * S, (cy - h) * S, (cx + w) * S, (cy + h) * S], 0, 180, fill="#E8DDCB")
    ellipse(d, (cx - w, cy - h * 0.55, cx + w, cy + h * 0.45), "#FFF9EE")
    d.pieslice([(cx - w + 8) * S, (cy - h * 0.55 + 8) * S, (cx + w - 8) * S, (cy + h * 0.45) * S], 0, 180, fill="#FFFFFF")


def steam(d, xs=(210, 256, 302), top=120, bottom=205):
    for x in xs:
        line(d, [(x, bottom), (x - 14, bottom - 32), (x + 12, bottom - 64), (x - 4, top)], "#D9CDBD", 9)


def draw_hamburguesa(d):
    ellipse(d, (150, 330, 362, 382), "#D89A4A")
    rect(d, (160, 300, 352, 344), "#7A4A2B", radius=18)
    for x in range(172, 345, 28):
        ellipse(d, (x, 276, x + 34, 322), "#5C9E4A")
    rect(d, (165, 258, 347, 306), "#D9A45C", radius=22)
    d.pieslice([160 * S, 120 * S, 352 * S, 330 * S], 180, 360, fill="#E8B163")
    for x, y in [(205, 196), (250, 180), (298, 198), (270, 216)]:
        ellipse(d, (x, y, x + 11, y + 7), "#FFF4D6")


def draw_bocadillo(d):
    d.rounded_rectangle((120 * S, 220 * S, 392 * S, 330 * S), radius=52 * S, fill="#E4B26C")
    line(d, [(150, 250), (250, 250)], "#FFF0CE", 7)
    line(d, [(170, 292), (330, 292)], "#C98A45", 6)
    for x in range(180, 350, 34):
        ellipse(d, (x, 254, x + 30, 284), "#6FA34F")
        ellipse(d, (x + 8, 274, x + 24, 298), "#D96C57")


def draw_ensalada_cesar(d):
    bowl(d, cy=300, w=200, h=110)
    for x, y, r in [(190, 250, 34), (240, 235, 40), (300, 250, 34), (225, 270, 38), (280, 278, 36)]:
        ellipse(d, (x - r, y - r, x + r, y + r), "#5E9D49")
    # Tiras de pollo a la plancha.
    for x, y, w in [(200, 230, 74), (255, 262, 82), (285, 228, 62)]:
        d.rounded_rectangle((x * S, y * S, (x + w) * S, (y + 18) * S), radius=8 * S, fill="#E8C9A0")
        line(d, [(x + 8, y + 6), (x + w - 8, y + 6)], "#C99B6A", 4)
    for x, y in [(210, 238), (270, 230), (315, 268)]:
        rect(d, (x, y, x + 24, y + 24), "#E8C36A", radius=5)
    for x in [230, 255, 280]:
        line(d, [(x, 218), (x + 14, 262)], "#F7EBD2", 9)


def draw_pasta(d):
    plate(d, cy=300, r=155)
    ellipse(d, (180, 240, 332, 345), "#C94D32")
    for k in range(11):
        pts = []
        for i in range(34):
            t = i / 33
            angle = t * math.tau * 0.9 + k * 0.55
            r = 22 + 70 * t
            pts.append((256 + r * math.cos(angle), 292 + r * 0.38 * math.sin(angle)))
        line(d, pts, "#F4C95D", 7)
    for x, y in [(215, 260), (300, 292), (265, 242)]:
        ellipse(d, (x, y, x + 22, y + 14), "#6E9C4B")
    ellipse(d, (230, 310, 282, 332), "#C94D32")


def draw_sopa(d):
    bowl(d, cy=300, w=195, h=115)
    d.pieslice([(72 * S), (215 * S), (440 * S), (385 * S)], 0, 180, fill="#E08A3C")
    steam(d, top=125, bottom=205)
    for x, y, c in [(205, 270, "#6E9C4B"), (255, 255, "#F2C14E"), (300, 280, "#C94D32"), (240, 292, "#6E9C4B")]:
        ellipse(d, (x, y, x + 22, y + 16), c)
    line(d, [(150, 255), (360, 255)], "#F6D7A8", 5)


def draw_wrap(d):
    # Tortilla enrollada en diagonal con el relleno visible en el extremo.
    d.line([(190 * S, 365 * S), (345 * S, 190 * S)], fill="#C98A45", width=92 * S)
    d.line([(190 * S, 358 * S), (340 * S, 185 * S)], fill="#E7C08A", width=76 * S)
    line(d, [(210, 340), (320, 220)], "#D7A868", 5)
    line(d, [(235, 355), (350, 225)], "#D7A868", 5)
    ellipse(d, (300, 148, 392, 240), "#F2D6B3", "#C98A45", 5)
    ellipse(d, (318, 166, 374, 222), "#7FAE56")
    ellipse(d, (330, 178, 370, 212), "#D96C57")
    ellipse(d, (338, 182, 358, 200), "#F4C95D")


def draw_tortilla(d):
    plate(d, cy=305, r=150)
    ellipse(d, (165, 225, 347, 365), "#E8C24E")
    ellipse(d, (185, 245, 327, 345), "#F2D46A")
    for x, y in [(210, 275), (270, 255), (290, 305), (235, 315), (255, 290)]:
        ellipse(d, (x, y, x + 22, y + 15), "#D9A93A")
        line(d, [(x + 11, y + 2), (x + 11, y + 12)], "#C99B2A", 3)


def draw_crepe(d):
    plate(d, cy=305, r=145)
    poly(d, [(160, 335), (250, 190), (360, 335)], "#C98A45")
    poly(d, [(180, 325), (250, 215), (338, 325)], "#E7B978")
    poly(d, [(200, 315), (250, 235), (315, 315)], "#F2D6A0")
    # Queso fundido.
    poly(d, [(225, 300), (250, 245), (278, 300)], "#F4C95D")
    ellipse(d, (240, 300, 292, 322), "#F4C95D")
    line(d, [(175, 335), (340, 335)], "#B07A3A", 6)


def draw_patatas_fritas(d):
    poly(d, [(185, 240), (327, 240), (355, 400), (157, 400)], "#C94D32")
    poly(d, [(185, 240), (327, 240), (318, 270), (194, 270)], "#A83A28")
    for x, top, h in [(190, 155, 115), (212, 135, 135), (236, 165, 105), (260, 140, 130), (284, 158, 112), (308, 145, 125)]:
        rect(d, (x, top, x + 20, top + h), "#F2C14E", radius=7)
        line(d, [(x + 10, top + 8), (x + 10, top + h - 8)], "#E0A93A", 3)


def draw_ensalada_verde(d):
    bowl(d, cy=300, w=195, h=110)
    for x, y, r, c in [(200, 245, 40, "#4F8B3E"), (255, 230, 44, "#67A84F"), (305, 250, 36, "#4F8B3E"), (230, 272, 38, "#7FBE60"), (285, 278, 34, "#67A84F")]:
        ellipse(d, (x - r, y - r, x + r, y + r), c)
    for x, y in [(225, 250), (280, 245), (260, 285)]:
        ellipse(d, (x, y, x + 16, y + 12), "#D96C57")


def draw_arroz(d):
    bowl(d, cy=300, w=190, h=105)
    ellipse(d, (155, 225, 357, 330), "#E8D5B0")
    for i in range(90):
        x = 175 + (i * 37) % 165
        y = 240 + (i * 23) % 75
        ellipse(d, (x, y, x + 11, y + 7), "#B08A5A")
    for x, y in [(210, 255), (280, 245), (300, 285)]:
        ellipse(d, (x, y, x + 14, y + 10), "#6E9C4B")


def draw_patatas_asadas(d):
    plate(d, cy=305, r=145)
    for pts, skin in [
        ([(180, 335), (225, 205), (265, 335)], "#8B5A2B"),
        ([(240, 342), (292, 210), (330, 342)], "#8B5A2B"),
        ([(292, 332), (342, 238), (368, 332)], "#8B5A2B"),
    ]:
        poly(d, pts, skin)
        inset = [(pts[0][0] + 9, pts[0][1] - 7), (pts[1][0], pts[1][1] + 16), (pts[2][0] - 9, pts[2][1] - 7)]
        poly(d, inset, "#E0A93A")
        poly(d, [(inset[0][0] + 6, inset[0][1] - 4), (inset[1][0], inset[1][1] + 10), (inset[2][0] - 5, inset[2][1] - 5)], "#F2C14E")
    for x, y in [(215, 285), (290, 280), (335, 300)]:
        ellipse(d, (x, y, x + 14, y + 8), "#6B3E26")


def draw_agua(d):
    poly(d, [(195, 175), (317, 175), (345, 405), (167, 405)], "#DDF0F7", outline="#8FBFD4", width=6)
    poly(d, [(192, 270), (320, 270), (342, 397), (170, 397)], "#74B9D6")
    line(d, [(205, 295), (205, 375)], "#C9E9F4", 9)
    for x, y, r in [(235, 320, 7), (280, 345, 5), (255, 370, 6), (300, 310, 4)]:
        ellipse(d, (x, y, x + r * 2, y + r * 2), "#EAF8FC")
    rect(d, (220, 150, 292, 180), "#5A9FBC", radius=8)


def draw_zumo(d):
    poly(d, [(190, 170), (322, 170), (345, 405), (167, 405)], "#FFF1D6", outline="#E0B060", width=6)
    poly(d, [(193, 255), (319, 255), (342, 397), (170, 397)], "#F59B2E")
    line(d, [(300, 160), (245, 330)], "#C94D32", 10)
    ellipse(d, (155, 145, 245, 235), "#F59B2E", "#E07D1C", 5)
    for a in range(0, 360, 45):
        line(d, [(200, 190), (200 + 32 * math.cos(math.radians(a)), 190 + 32 * math.sin(math.radians(a)))], "#FFD08A", 3)
    ellipse(d, (275, 330, 303, 358), "#FFE0A8")


def draw_cafe(d):
    ellipse(d, (120, 355, 392, 405), "#C9B7A2")
    d.rounded_rectangle((150 * S, 230 * S, 340 * S, 350 * S), radius=30 * S, fill="#FFFFFF", outline="#8B6A4F", width=8)
    d.arc([320 * S, 255 * S, 405 * S, 335 * S], 270, 90, fill="#8B6A4F", width=16 * S)
    ellipse(d, (165, 248, 325, 300), "#6B3E26")
    ellipse(d, (185, 258, 245, 286), "#8B5A3C")
    steam(d, xs=(210, 256, 302), top=120, bottom=210)


def draw_te(d):
    ellipse(d, (120, 355, 392, 405), "#C9B7A2")
    d.rounded_rectangle((150 * S, 230 * S, 340 * S, 350 * S), radius=30 * S, fill="#FFFFFF", outline="#4F7A3A", width=8)
    d.arc([320 * S, 255 * S, 405 * S, 335 * S], 270, 90, fill="#4F7A3A", width=16 * S)
    ellipse(d, (165, 248, 325, 300), "#8FAE55")
    line(d, [(215, 250), (215, 190), (240, 185)], "#6B4E2E", 4)
    rect(d, (238, 178, 268, 210), "#E8D5B0", radius=4)
    steam(d, xs=(210, 256, 302), top=120, bottom=210)


def draw_refresco(d):
    d.rounded_rectangle((190 * S, 150 * S, 330 * S, 400 * S), radius=28 * S, fill="#C94D32")
    ellipse(d, (190, 140, 330, 180), "#D9D9D9")
    ellipse(d, (205, 150, 315, 172), "#BFC3C7")
    rect(d, (190, 205, 330, 235), "#F2E3C2")
    line(d, [(220, 245), (220, 370)], "#F2E3C2", 8)
    for x, y in [(260, 280), (285, 320), (250, 345)]:
        ellipse(d, (x, y, x + 14, y + 14), "#F2A48F")


def draw_leche(d):
    # Cartón de leche: blanco con tejado y franja azul, sin texto.
    poly(d, [(190, 190), (322, 190), (322, 400), (190, 400)], "#FFFFFF", "#7FA8C0", 6)
    poly(d, [(190, 190), (256, 130), (322, 190)], "#EAF4FA", "#7FA8C0", 6)
    poly(d, [(190, 190), (256, 130), (256, 190)], "#D5EAF3")
    rect(d, (190, 275, 322, 330), "#74B9D6", radius=4)
    line(d, [(210, 220), (302, 220)], "#B8D8E6", 6)
    ellipse(d, (236, 350, 276, 384), "#F4FBFF", "#B8D8E6", 4)


def draw_manzana(d):
    ellipse(d, (155, 210, 357, 380), "#C94D32")
    ellipse(d, (170, 205, 250, 275), "#D96C57")
    line(d, [(256, 215), (256, 160)], "#6B4E2E", 14)
    poly(d, [(258, 195), (320, 145), (330, 195), (285, 215)], "#4F8B3E")
    line(d, [(230, 250), (230, 300)], "#F2A48F", 8)


def draw_tarta(d):
    plate(d, cy=345, r=150)
    poly(d, [(160, 340), (256, 175), (352, 340)], "#8B5A2B")
    poly(d, [(185, 320), (256, 205), (327, 320)], "#A86B3C")
    poly(d, [(205, 300), (256, 225), (307, 300)], "#C98A5A")
    line(d, [(190, 322), (322, 322)], "#F2E3C2", 12)
    ellipse(d, (238, 155, 274, 191), "#C94D32")
    line(d, [(256, 185), (256, 165)], "#4F8B3E", 5)


def draw_yogur(d):
    # Vaso de yogur con contenido rosa y frutos rojos.
    poly(d, [(175, 225), (337, 225), (315, 395), (197, 395)], "#FCEFF4", outline="#C77A9A", width=7)
    ellipse(d, (175, 205, 337, 250), "#FFFFFF", outline="#C77A9A", width=6)
    ellipse(d, (200, 212, 312, 255), "#E8A0B8")
    ellipse(d, (200, 240, 312, 300), "#F7DCE6")
    for x, y, r in [(230, 225, 12), (268, 232, 10), (250, 245, 9)]:
        ellipse(d, (x - r, y - r, x + r, y + r), "#C94D70")
    line(d, [(205, 300), (310, 300)], "#E8A0B8", 7)
    ellipse(d, (230, 330, 285, 365), "#F2A0B8")


def draw_helado(d):
    poly(d, [(210, 305), (302, 305), (256, 430)], "#D9A45C")
    for y in [330, 355, 380]:
        line(d, [(235 - (y - 330) // 2, y), (277 + (y - 330) // 2, y)], "#B07A3A", 4)
    ellipse(d, (160, 190, 278, 308), "#F2A0B8")
    ellipse(d, (235, 170, 350, 290), "#F4D06F")
    ellipse(d, (196, 140, 310, 250), "#A8D8C0")
    ellipse(d, (222, 128, 246, 152), "#C94D32")


def draw_galletas(d):
    for cx, cy, r in [(205, 280, 78), (310, 270, 72), (255, 350, 70)]:
        ellipse(d, (cx - r, cy - r, cx + r, cy + r), "#D9A45C", "#B07A3A", 5)
        for dx, dy in [(-30, -20), (15, -30), (30, 10), (-10, 25), (5, -5)]:
            ellipse(d, (cx + dx - 7, cy + dy - 7, cx + dx + 7, cy + dy + 7), "#6B3E26")


def draw_flan(d):
    plate(d, cy=360, r=155)
    poly(d, [(180, 310), (332, 310), (305, 375), (207, 375)], "#F2C14E")
    poly(d, [(190, 300), (322, 300), (305, 335), (207, 335)], "#C57A2E")
    ellipse(d, (225, 268, 287, 310), "#F4D46A")
    line(d, [(207, 375), (305, 375)], "#C9B7A2", 6)
    ellipse(d, (238, 250, 274, 280), "#C94D32")


DRAWERS = {
    "hamburguesa_vegetal": draw_hamburguesa,
    "bocadillo_pollo": draw_bocadillo,
    "ensalada_cesar": draw_ensalada_cesar,
    "pasta_tomate": draw_pasta,
    "sopa_verduras": draw_sopa,
    "wrap_atun": draw_wrap,
    "tortilla_patatas": draw_tortilla,
    "crepe_queso": draw_crepe,
    "patatas_fritas": draw_patatas_fritas,
    "ensalada_verde": draw_ensalada_verde,
    "arroz_integral": draw_arroz,
    "patatas_asadas": draw_patatas_asadas,
    "agua": draw_agua,
    "zumo_naranja": draw_zumo,
    "cafe": draw_cafe,
    "te_verde": draw_te,
    "refresco": draw_refresco,
    "leche": draw_leche,
    "manzana": draw_manzana,
    "tarta_chocolate": draw_tarta,
    "yogur": draw_yogur,
    "helado": draw_helado,
    "galletas": draw_galletas,
    "flan": draw_flan,
}


def main() -> None:
    for item in DATA["items"]:
        img, d = canvas(item["categoria"])
        DRAWERS[item["id"]](d)
        img = img.resize((512, 512), Image.LANCZOS)
        dest = ROOT / item["icono"]
        dest.parent.mkdir(parents=True, exist_ok=True)
        img.save(dest)
    print(f"Generados {len(DATA['items'])} iconos en {OUT}")


if __name__ == "__main__":
    main()
