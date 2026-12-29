"""Recorta granos sueltos de las fotos de especias y los junta en public/especias/granos.webp.

Es la hoja que usa components/home/SpiceLine.tsx: una fila por especia (cúrcuma, ají molido,
orégano) y COLS granos por fila, cada uno en una celda de CELL px con fondo transparente.
Uso, desde la raíz del repo: python3 assets-src/granos-especias.py (necesita pillow y numpy)
"""
import math
import random

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

CELL, COLS, BIG = 40, 24, 160
random.seed(7)

# Foto, color del título (tailwind.config.ts) y cuánto del color propio de la foto se conserva.
ROWS = [
    ('curcuma-polvo', (246, 191, 76), 0.25),
    ('aji-seco-rojo', (238, 98, 79), 0.4),
    ('oregano-hojas', (150, 212, 94), 0.35),
]


def shape(row, i):
    """Contorno del grano: terrón de cúrcuma, escama de ají o pedacito de hoja."""
    c, r = BIG / 2, BIG * 0.44
    pts = []
    if row == 0:
        flat, n, rough = random.uniform(0.75, 1), 22, 0.1
    elif row == 1:
        flat, n, rough = random.uniform(0.4, 0.85), 8, 0.2
    else:
        flat, n, rough = random.uniform(0.32, 0.6), 26, 0.05
    for k in range(n):
        a = 2 * math.pi * k / n
        rad = r * (1 - random.random() * rough * 1.6)
        x, y = math.cos(a) * rad, math.sin(a) * rad * flat
        if row == 2:  # hoja: termina en punta de los dos lados
            y *= 1 - abs(math.cos(a)) ** 3 * 0.75
            y += (x / r) ** 2 * r * 0.18
        pts.append((c + x, c + y))
    return pts


sheet = Image.new('RGBA', (CELL * COLS, CELL * len(ROWS)))
for row, (name, color, keep) in enumerate(ROWS):
    photo = Image.open(f'public/especias/{name}.jpg').convert('RGB')
    for i in range(COLS):
        seed = row == 1 and i % 6 == 5  # semillas claras entre el ají molido
        size = random.randint(70, 130)
        while True:  # evita los rincones negros de la foto
            x, y = random.randint(0, photo.width - size), random.randint(0, photo.height - size)
            crop = np.asarray(photo.crop((x, y, x + size, y + size)).resize((BIG, BIG), Image.LANCZOS), float)
            if crop.mean() > 60:
                break
        lum = crop.mean(axis=2, keepdims=True)
        lum = np.clip(1 + (lum - lum.mean()) / (lum.std() + 1e-6) * 0.2, 0.5, 1.5)
        target = np.array((240, 205, 140) if seed else color, float)
        own = crop / crop.mean() * target.mean()
        k = 0 if seed else keep
        rgb = (target * (1 - k) + own * k) * lum * random.uniform(0.72, 1.1)

        mask = Image.new('L', (BIG, BIG))
        ImageDraw.Draw(mask).polygon(shape(0 if seed else row, i), fill=255)
        mask = mask.filter(ImageFilter.GaussianBlur(3)).point(lambda v: max(0, min(255, (v - 100) * 5)))
        # Volumen: luz desde arriba a la izquierda y sombra del otro lado.
        soft = np.asarray(mask.filter(ImageFilter.GaussianBlur(14)), float) / 255
        gy, gx = np.gradient(soft)
        rgb *= np.clip(1 + (gx + gy) * 14, 0.5, 1.45)[..., None]
        if row == 2:  # nervadura
            vein = np.exp(-((np.arange(BIG) - BIG / 2 - 4) / 4.0) ** 2)
            rgb *= (1 - 0.28 * vein)[:, None, None]

        grain = Image.fromarray(np.clip(rgb, 0, 255).astype('uint8')).convert('RGBA')
        grain.putalpha(mask)
        inner = CELL - 4
        sheet.paste(grain.resize((inner, inner), Image.LANCZOS), (i * CELL + 2, row * CELL + 2))
sheet.save('public/especias/granos.webp', quality=86, alpha_quality=90, method=6)
