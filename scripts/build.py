"""Rebuild the standalone prototype using only Python's standard library."""
from hashlib import sha256
from pathlib import Path
import argparse

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'src'
OUTPUT = ROOT / '手机端高保真交互原型.html'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Check the committed HTML without writing it.')
    args = parser.parse_args()
    template = (SOURCE / 'template.html').read_text(encoding='utf-8')
    for marker, filename in [
        ('/*CSS*/', 'mobile.css'), ('/*ASSETS*/', 'assets.json'),
        ('/*PAGES*/', 'pages.json'), ('/*JS*/', 'mobile.js'),
    ]:
        if template.count(marker) != 1:
            raise SystemExit(f'Expected exactly one template marker: {marker}')
        template = template.replace(marker, (SOURCE / filename).read_text(encoding='utf-8'))
    result = template.encode('utf-8')
    if args.check:
        if not OUTPUT.exists() or OUTPUT.read_bytes() != result:
            raise SystemExit('The standalone HTML is out of date. Run python scripts/build.py.')
        print('Build check passed.')
    else:
        OUTPUT.write_bytes(result)
        print(f'Built: {OUTPUT.name}')
    print(f'Bytes: {len(result)}\nSHA-256: {sha256(result).hexdigest()}')


if __name__ == '__main__':
    main()
