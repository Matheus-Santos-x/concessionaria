# Junta cada quadro do giro com o reflexo no piso e recorta nos tamanhos do site.
# uso: python3 tools/compor-giro.py <pasta-dos-png> <pasta-public-img> <nome>
import sys
from PIL import Image, ImageFilter, ImageChops
D, OUT, NOME = sys.argv[1], sys.argv[2], sys.argv[3]
X0, X1, Y0 = 134, 2278, 535  # recorte no quadro de 2880x1620
H = round((X1 - X0) / (1100 / 407)); Y1 = Y0 + H
import os
for suf in ('', '-cel', '-hd'): os.makedirs(f'{OUT}/giro-{NOME}{suf}', exist_ok=True)
for i in range(48):
    a = Image.open(f'{D}/{i:02d}.png').convert('RGBA'); r = Image.open(f'{D}/{i:02d}-r.png').convert('RGBA')
    base = a.getchannel('A').point(lambda v: 255 if v > 200 else 0).getbbox()[3]
    col = [max(0, min(255, int(255 * 0.32 * (1 - (y - base + 7) / 180)))) if y >= base - 7 else 0 for y in range(a.size[1])]
    grad = Image.new('L', (1, a.size[1])); grad.putdata(col); grad = grad.resize(a.size)
    ra = ImageChops.multiply(r.getchannel('A'), grad)
    r = r.filter(ImageFilter.GaussianBlur(3)); r.putalpha(ra.filter(ImageFilter.GaussianBlur(3)))
    out = Image.alpha_composite(r, a).crop((X0, Y0, X1, Y1))
    # PC, celular e a versão grande da lupa (carregada só quando a pessoa abre)
    out.resize((1600, 592), Image.LANCZOS).save(f'{OUT}/giro-{NOME}/{i:02d}.webp', quality=90, method=6)
    out.resize((960, 355), Image.LANCZOS).save(f'{OUT}/giro-{NOME}-cel/{i:02d}.webp', quality=88, method=6)
    out.save(f'{OUT}/giro-{NOME}-hd/{i:02d}.webp', quality=88, method=6)
