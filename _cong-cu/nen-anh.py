"""Nén ảnh gốc (wp-content/uploads/2025/01) sang webp trong anh/, kèm bản nhỏ cho điện thoại.
Chạy: python _cong-cu/nen-anh.py  (từ thư mục gốc web)"""
import os, sys, json
from PIL import Image
sys.stdout.reconfigure(encoding='utf-8')
GOC = 'wp-content/uploads/2025/01'
RA = 'anh'
# ảnh lớn: thêm bản 800px cho điện thoại
LON = 1600
NHO = 800
DOI_TEN = {
    '2PN.png': 'tieu-de-can-ho-2pn',
    '2PN.webp': 'tieu-de-can-ho-2pn-plus',
    '2PN-min.webp': 'can-ho-2pn-happy-home',
    '2PN-min-1.webp': 'can-ho-2pn-plus-happy-home',
    'can-ho-1PN-title.png': 'tieu-de-can-ho-1pn',
    'CAN-HO-1PN-HAPPY-HOME-min.webp': 'can-ho-1pn-happy-home',
    'BG-scaled.jpg': 'nen-giay',
    'CTA-BG-01.jpg': 'nen-dang-ky',
}
kq = {}
for f in sorted(os.listdir(GOC)):
    p = os.path.join(GOC, f)
    ten = DOI_TEN.get(f) or os.path.splitext(f)[0].replace('-min', '').replace('-88x75-1', '').lower()
    im = Image.open(p)
    co_alpha = im.mode in ('RGBA', 'LA', 'P')
    im = im.convert('RGBA' if co_alpha else 'RGB')
    w, h = im.size
    ban = {}
    for rong in ([LON, NHO] if w > 1000 else [w]):
        rong = min(rong, w)
        cao = round(h * rong / w)
        anh = im if rong == w else im.resize((rong, cao), Image.LANCZOS)
        hau = '' if rong == min(LON, w) or w <= 1000 else f'-{rong}'
        ra = os.path.join(RA, f'{ten}{hau}.webp')
        anh.save(ra, 'WEBP', quality=80, method=6)
        ban[rong] = [ra.replace(os.sep, '/'), rong, cao, os.path.getsize(ra)]
    kq[f] = ban
    print(f, w, 'x', h, os.path.getsize(p)//1024, 'KB ->', {k: v[3]//1024 for k, v in ban.items()})
json.dump(kq, open('_cong-cu/anh.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
