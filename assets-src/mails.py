"""Arma las imágenes de public/mails (Python 3 + Pillow). Correr desde la raíz: python3 assets-src/mails.py"""
from PIL import Image, ImageDraw, ImageFont

TINTA, PAPEL, ORO, ROJO, VERDE = '#0E0E0E', '#FBF9F4', '#F5C04C', '#A4371F', '#3C5A1E'
W, BORDE = 1200, 72  # BORDE: el 6% que queda libre a cada lado del papel (GUTTER en lib/mails.ts y lib/tarjeta.tsx)
F = lambda archivo, n: ImageFont.truetype(f'assets-src/fuentes/{archivo}.ttf', n)


def logo(color, fondo, n):
    f = F('InstrumentSerif-Regular', n)
    a, b, c, d = f.getbbox('ZETA')
    im = Image.new('RGB', (c - a + 4, d - b + 4), fondo)
    ImageDraw.Draw(im).text((2 - a, 2 - b), 'ZETA', font=f, fill=color)
    return im


def riel(foto, salida, arriba, H=620):
    """La foto, el riel de metal y el comienzo de la comanda con el logo. `arriba`: a qué altura de la foto empieza."""
    im = Image.open('public/' + foto).convert('RGB')
    im = im.resize((W, round(im.height * W / im.width)), Image.LANCZOS)
    y = round(im.height * arriba)
    fin = min(H, im.height - y)
    im = im.crop((0, y, W, y + H))  # si la foto no alcanza, sigue en negro (queda detrás del papel)
    fondo, velo = Image.new('RGB', im.size, TINTA), Image.new('L', (1, H))
    for i in range(H):
        velo.putpixel((0, i), round(255 * (0.12 if i < 320 else min(1, 0.12 + 0.88 * (i - 320) / (fin - 330)))))
    im = Image.composite(fondo, im, velo.resize(im.size))
    d = ImageDraw.Draw(im)
    d.rectangle((BORDE, 320, W - BORDE - 1, H), fill=PAPEL)
    metal = [(0, 243), (0.45, 141), (0.6, 208), (1, 100)]
    for i in range(58):
        t = i / 57
        (a, va), (b, vb) = next((p, q) for p, q in zip(metal, metal[1:]) if t <= q[0])
        v = round(va + (vb - va) * (t - a) / (b - a))
        d.line((0, 286 + i, W, 286 + i), fill=(v, v, v))
    l = logo(TINTA, PAPEL, 230)
    im.paste(l, ((W - l.width) // 2, 420))
    im.save('public/mails/' + salida, quality=82, optimize=True)


def picos():
    """El borde cortado de abajo."""
    im = Image.new('RGB', (W * 2, 72), TINTA)
    x0, x1, n = BORDE * 2, (W - BORDE) * 2, 24
    paso = (x1 - x0) / n
    pts = [(x0, 0)] + [(x0 + paso * i / 2, 62 if i % 2 else 8) for i in range(n * 2 + 1)] + [(x1, 0)]
    ImageDraw.Draw(im).polygon(pts, fill=PAPEL)
    im.resize((W, 36), Image.LANCZOS).save('public/mails/picos.png', optimize=True)


def sello(texto, color, salida):
    im = Image.new('RGB', (1000, 420), PAPEL)
    d, f = ImageDraw.Draw(im), F('CourierPrime-Bold', 104)
    d.rectangle((110, 70, 890, 350), outline=color, width=14)
    d.multiline_text((500, 218), texto, font=f, fill=color, anchor='mm', align='center', spacing=16)
    im.rotate(7, Image.BICUBIC, fillcolor=PAPEL).resize((500, 210), Image.LANCZOS).save('public/mails/' + salida, optimize=True)


logo(ORO, TINTA, 150).save('public/mails/zeta.png', optimize=True)
riel('projects/rock-n-roll/zeta-25.jpg', 'evento.jpg', 0.72)
riel('home/chef-en-tu-casa.jpg', 'cena.jpg', 0.5)
riel('projects/pizza-omakase/zeta-35.jpg', 'empresa.jpg', 0.36)
riel('projects/collaborations/zeta3010-99.jpg', 'plato.jpg', 0.36)
picos()
sello('FECHA A\nCONFIRMAR', ROJO, 'sello-confirmar.png')
sello('FECHA A\nDEFINIR', ROJO, 'sello-definir.png')
sello('FECHA\nCONFIRMADA', VERDE, 'sello-confirmada.png')

# El servidor lee su propia copia, fuera de public/ (ver lib/tarjeta.tsx).
import shutil
shutil.copytree('public/mails', 'assets-src/tarjeta', dirs_exist_ok=True)
