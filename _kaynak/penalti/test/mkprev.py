import os, re, shutil, sys
ROOT = '/home/user/ridsgames.github.io'
R = sys.argv[1]
shutil.rmtree(R, ignore_errors=True)
for d in ['js', 'css', 'pt/fonts', 'pt/img']:
    os.makedirs(os.path.join(R, d))
for f in os.listdir(ROOT + '/penalti/js'):
    shutil.copy(ROOT + '/penalti/js/' + f, R + '/js/' + f)
shutil.copy(ROOT + '/penalti/css/pn.css', R + '/css/pn.css')
for f in os.listdir(ROOT + '/pocket-tilt/fonts'):
    shutil.copy(ROOT + '/pocket-tilt/fonts/' + f, R + '/pt/fonts/' + f)
for n in ['back', 'gear', 'help', 'home', 'pause']:
    shutil.copy(ROOT + '/pocket-tilt/img/b-%s.webp' % n, R + '/pt/img/b-%s.webp' % n)
shutil.copy(ROOT + '/assets/dil.js', R + '/dil.js')
s = open(ROOT + '/penalti/index.html', encoding='utf-8').read()
head, body = s.split('</head>', 1)
links = re.findall(r'<link[^>]*>', head)
desc = re.search(r'<meta name="description" content="([^"]*)">', head).group(1)
body = body.replace('<body>', '').replace('</body>', '').replace('</html>', '')
body = body.replace('../pocket-tilt/', 'pt/').replace('src="../assets/dil.js?v=1"', 'src="dil.js"').replace('href="../"', 'href="#"')
assert '../' not in body, re.findall(r'.{30}\.\./.{30}', body)
links = [l.replace('../pocket-tilt/', 'pt/') for l in links]
out = ['<title>Penaltı önizleme</title>',
       '<meta name="claude:search" content="Penaltı, a 3D penalty shootout game played in the browser. You swipe up from the ball to shoot and tap where the ball is going to dive as the goalkeeper. A floodlit stadium with a full stand behind the goal, a scoreboard and slow-motion replays. Quick match, a 16-team tournament and a two-player mode.">',
       '<meta name="claude:viewport-fit-sides" content="cover">',
       '<meta name="description" content="%s">' % desc,
       '<meta name="theme-color" content="#0b1430">'] + links + ['<script>window.rgSay = function () {};</script>']
open(R + '/index.html', 'w', encoding='utf-8').write('\n'.join(out) + '\n' + body.strip() + '\n')
print('ok', sum(os.path.getsize(os.path.join(dp, f)) for dp, dn, fn in os.walk(R) for f in fn))
