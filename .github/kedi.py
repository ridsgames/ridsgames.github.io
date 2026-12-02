import base64, io, json, os, random, sys, time, urllib.error, urllib.parse, urllib.request
from PIL import Image

KEY = os.environ.get('GEMINI_API_KEY', '')
OUT = 'vida-ustasi/kedi'
REF = '.github/kedi-ref.jpg'
FROM, TO = int(sys.argv[1]), int(sys.argv[2])
MODELS = [m for m in (sys.argv[3] if len(sys.argv) > 3 else '').split(',') if m] or ['gemini-2.5-flash-image', 'gemini-2.0-flash-preview-image-generation']

STYLE = ('Cute chibi kitten, soft 3D cartoon render, big glossy green eyes, small pink nose, happy open-mouth smile, fluffy fur, '
         'rounded chubby proportions, warm soft lighting, vibrant colors, mobile game collectible art. One kitten, full body, centered, '
         'softly blurred background with depth of field. Vertical portrait image, 2:3 aspect ratio. No text, no letters, no numbers, no logo, no watermark, no frame.')
SET = [
    'cozy wooden workshop, tools hanging on a pegboard wall, warm hanging lamp',
    'big steel hangar, riveted blue metal walls, tall factory windows, cool blue light',
    'garage at night, glowing pink and cyan neon signs shaped like gears and screws, wet reflective floor',
    'sunny garden shed, green wooden walls, flower pots, window with garden view',
]
FUR = ['orange tabby', 'gray tabby', 'black', 'white', 'calico', 'siamese', 'cream', 'brown tabby', 'tuxedo black and white', 'ginger and white']
WEAR = ['a yellow hard hat', 'blue work overalls', 'welding goggles on the forehead', 'a leather tool belt', 'a red bandana', 'glowing headphones', 'a straw hat', 'work gloves', 'a backwards cap', 'a work apron']
PROP = ['a big colorful screw', 'a screwdriver', 'a shiny wrench', 'a small hammer', 'a bolt and nut', 'a paint brush', 'a measuring tape', 'a watering can', 'a little toolbox', 'a pile of colorful screws']
POSE = ['sitting and hugging the object', 'standing and raising the object like a trophy', 'playfully batting the object with one paw', 'peeking happily from behind the object', 'jumping happily with the object']
FIXED = {
    1: ('orange tabby', 'a yellow hard hat', 'a big red screw', 'sitting and hugging the object'),
    30: ('gray tabby', 'blue work overalls', 'a shiny wrench', 'standing and raising the object like a trophy'),
    60: ('black', 'glowing pink headphones', 'a spinning neon screw toy', 'playfully batting the object with one paw'),
    90: ('calico', 'a straw hat with a flower', 'a watering can', 'sitting and watering a flower pot'),
}


def plan():
    rng = random.Random(20261202)
    used, res = set(FIXED.values()), {}
    for n in range(1, 101):
        if n in FIXED:
            res[n] = FIXED[n]
            continue
        while True:
            c = (rng.choice(FUR), rng.choice(WEAR), rng.choice(PROP), rng.choice(POSE))
            if c not in used and (n - 1 not in res or res[n - 1][0] != c[0]):
                used.add(c)
                res[n] = c
                break
    return res


def prompt(n, c):
    return (f'{STYLE}\nFur: {c[0]}. Wearing: {c[1]}. Holding or playing with: {c[2]}. Pose: {c[3]}.\n'
            f'Background: {SET[min(3, (n - 1) // 25)]}.\n'
            'Use the attached image only as a reference for the art style, rendering, lighting and proportions. Draw a different kitten as described.')


def poll(n, text):
    q = urllib.parse.quote(text.split('\nUse the attached')[0].replace('\n', ' '))
    req = urllib.request.Request(f'https://image.pollinations.ai/prompt/{q}?width=768&height=1152&model=flux&nologo=true&seed={n}', headers={'user-agent': 'kedi-uretici'})
    with urllib.request.urlopen(req, timeout=300) as r:
        return r.read()


def call(model, text, ref, aspect):
    if model == 'pollinations':
        return poll(call.n, text)
    cfg = {'responseModalities': ['TEXT', 'IMAGE']}
    if aspect:
        cfg['imageConfig'] = {'aspectRatio': '2:3'}
    body = {'contents': [{'parts': [{'text': text}, {'inline_data': {'mime_type': 'image/jpeg', 'data': ref}}]}], 'generationConfig': cfg}
    req = urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent',
                                 data=json.dumps(body).encode(), headers={'content-type': 'application/json', 'x-goog-api-key': KEY})
    with urllib.request.urlopen(req, timeout=180) as r:
        j = json.load(r)
    for cand in j.get('candidates', []):
        for p in cand.get('content', {}).get('parts', []):
            d = p.get('inlineData') or p.get('inline_data')
            if d and d.get('data'):
                return base64.b64decode(d['data'])
    raise RuntimeError('resim yok: ' + json.dumps(j)[:300])


def save(raw, path):
    im = Image.open(io.BytesIO(raw)).convert('RGB')
    w, h = im.size
    if w / h > 2 / 3:
        nw = round(h * 2 / 3)
        im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
    elif w / h < 2 / 3:
        nh = round(w * 3 / 2)
        im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
    im.resize((768, 1152), Image.LANCZOS).save(path, 'WEBP', quality=80, method=6)


def main():
    if not KEY and MODELS != ['pollinations']:
        sys.exit('GEMINI_API_KEY yok')
    if MODELS == ['liste']:
        req = urllib.request.Request('https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000', headers={'x-goog-api-key': KEY})
        for m in json.load(urllib.request.urlopen(req, timeout=60)).get('models', []):
            print(m['name'], ','.join(m.get('supportedGenerationMethods', [])), flush=True)
        return
    ref = base64.b64encode(open(REF, 'rb').read()).decode()
    P = plan()
    os.makedirs(OUT, exist_ok=True)
    json.dump({str(n): list(c) for n, c in P.items()}, open(f'{OUT}/liste.json', 'w'), ensure_ascii=False, indent=1)
    models, aspect, made = list(MODELS), True, 0
    for n in range(FROM, TO + 1):
        path = f'{OUT}/{n}.webp'
        if os.path.exists(path):
            continue
        tries = 0
        while models:
            try:
                call.n = n
                raw = call(models[0], prompt(n, P[n]), ref, aspect)
                save(raw, path)
                made += 1
                print(f'{n} tamam ({models[0]})', flush=True)
                time.sleep(7)
                break
            except urllib.error.HTTPError as e:
                msg = e.read().decode(errors='replace')
                print(f'{n} {models[0]} HTTP {e.code}: {" ".join(msg.split())[:1500]}', flush=True)
                if e.code == 400 and aspect and ('imageConfig' in msg or 'aspect' in msg.lower()):
                    aspect = False
                    continue
                if e.code == 404 or (e.code == 429 and ('limit: 0' in msg or 'PerDay' in msg)) or e.code == 403:
                    models.pop(0)
                    aspect = True
                    continue
                tries += 1
                if tries > 5:
                    print(f'{n} atlandı', flush=True)
                    break
                time.sleep(30 if e.code in (429, 502, 503) else 10)
            except Exception as e:
                print(f'{n} hata: {e}', flush=True)
                tries += 1
                if tries > 3:
                    break
                time.sleep(10)
        if not models:
            print('Kullanılabilir model kalmadı, durdu.', flush=True)
            break
    print(f'üretilen: {made}', flush=True)


main()
