"""Package public files only, keeping the local editor out of deployment."""
import os
from pathlib import Path
import re
import shutil
from store import ROOT, locked, build

def package():
    code = os.environ.get('GOATCOUNTER_CODE', '').strip()
    if code and not re.fullmatch(r'[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?', code):
        raise ValueError('GOATCOUNTER_CODE にはサイトコードだけを指定してください')
    with locked(): build()
    destination = ROOT / 'dist'
    destination.mkdir(exist_ok=True)
    for name in ['index.html', 'style.css', 'pop-type.css', 'app.js', 'radio-cover.js', 'feed.js', 'favicon.svg']:
        shutil.copyfile(ROOT / 'site' / name, destination / name)
    for name in ['assets', 'fonts', 'preview-echo']:
        shutil.copytree(ROOT / 'site' / name, destination / name, dirs_exist_ok=True)
    if code:
        index = destination / 'index.html'
        tracker = (f'<script async src="https://gc.zgo.at/count.js" '
                   f'data-goatcounter="https://{code}.goatcounter.com/count"></script>')
        index.write_text(index.read_text(encoding='utf-8').replace('</head>', tracker + '\n</head>', 1),
                         encoding='utf-8')
    else:
        print('GOATCOUNTER_CODE 未設定のため、PV計測は無効です。')
    (destination / '.nojekyll').touch()
    print('Public site: dist/')

if __name__ == '__main__': package()
