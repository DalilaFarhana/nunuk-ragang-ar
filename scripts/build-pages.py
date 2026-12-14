"""Build GitHub Pages from editable GLBs with no geometry or rig conversions."""
import argparse
import gzip
import hashlib
import json
import re
import shutil
import struct
import subprocess
import wave
from pathlib import Path

SOURCE = Path(__file__).resolve().parent.parent
MODEL = re.compile(r'(?<=model: ")assets/models/(page-\d{2}-r\d+\.glb)(?=")')
CACHE = re.compile(r'scripts/config\.js(?:\?v=[a-zA-Z0-9_.-]+)?')
HTML = ('index.html', 'ar.html', 'viewer.html')


def sha(data):
    return hashlib.sha256(data).hexdigest()


def copy_translation(payload, plain, patch):
    def split(data):
        magic, version, total, size, marker = struct.unpack_from('<4sIII4s', data)
        if (magic, version, total, marker) != (b'glTF', 2, len(data), b'JSON'):
            raise ValueError('Invalid GLB')
        return json.loads(data[20:20 + size]), data[20 + size:]
    current, _ = split(plain)
    cached, binary = split(gzip.decompress(payload))
    idx = patch['index']
    node, older = current['nodes'][idx], cached['nodes'][idx]
    if node['name'] != patch['name'] or older['name'] != patch['name']:
        raise ValueError('Cached target node does not match')
    older['translation'] = node['translation']
    js = json.dumps(cached, ensure_ascii=False, separators=(',', ':')).encode()
    js += b' ' * (-len(js) % 4)
    return gzip.compress(struct.pack('<4sIII4s', b'glTF', 2, 20 + len(js) + len(binary),
                                      len(js), b'JSON') + js + binary, compresslevel=6, mtime=0)


def cached_payload(name, plain, manifest, reuse_dir):
    """Reuse a proven exact version only if both files match their fingerprints."""
    entry = manifest['models'].get(name)
    if not entry or sha(plain) != entry['editable_sha256']:
        return None
    artifact = entry.get('historical_artifact', name + '.gz')
    if not re.fullmatch(r'page-\d{2}-r\d+\.glb\.gz', artifact):
        return None
    try:
        if reuse_dir is not None:
            data = (reuse_dir / artifact).read_bytes()
        else:
            ref = f"{manifest['commit']}:assets/models/{artifact}"
            result = subprocess.run(['git', 'show', ref], cwd=SOURCE, capture_output=True,
                                    timeout=45, check=False)
            if result.returncode != 0:
                return None
            data = result.stdout
    except (OSError, subprocess.TimeoutExpired):
        return None
    if sha(data) != entry['web_gzip_sha256']:
        return None
    patch = entry.get('copy_node_translation')
    if patch:
        try:
            return copy_translation(data, plain, patch)
        except (ValueError, KeyError, IndexError, OSError, struct.error):
            return None
    return data


def build(output, reuse_dir):
    config = (SOURCE / 'scripts/config.js').read_text(encoding='utf-8')
    manifest = json.loads((SOURCE / 'scripts/web-model-cache.json').read_text(encoding='utf-8'))
    models = sorted(set(MODEL.findall(config)))
    if len(models) != 12 or [int(name[5:7]) for name in models] != list(range(1, 13)):
        raise ValueError('Expected one editable GLB for each of the 12 pages')
    output.mkdir(parents=True, exist_ok=False)
    for folder in ('styles', 'libs', 'scripts', 'assets/pages', 'assets/audio', 'assets/targets'):
        shutil.copytree(SOURCE / folder, output / folder, ignore=shutil.ignore_patterns(
            'build-pages.py', 'web-model-cache.json', '__pycache__', 'Thumbs.db', '.DS_Store'))
    (output / '.nojekyll').touch()
    (output / 'assets/models').mkdir()
    renamed = {}
    size = hits = 0
    for name in models:
        plain = (SOURCE / 'assets/models' / name).read_bytes()
        if not plain.startswith(b'glTF'):
            raise ValueError(f'Expected a GLB: {name}')
        payload = cached_payload(name, plain, manifest, reuse_dir)
        if payload is not None:
            hits += 1
            label = 'verified original lightweight model'
        else:
            # Never re-quantize an editable GLB. New edits always publish their
            # exact bytes rather than a version that may deform a skin.
            payload = gzip.compress(plain, compresslevel=6, mtime=0)
            label = 'lossless GZIP from current Blender GLB'
        dst = f'{Path(name).stem}.{sha(payload)[:16]}.glb.gz'
        (output / 'assets/models' / dst).write_bytes(payload)
        renamed[name] = dst
        size += len(payload)
        print(f'{name}: {len(payload):,} bytes ({label})', flush=True)
    config = MODEL.sub(lambda match: 'assets/models/' + renamed[match[1]], config)
    version = hashlib.sha256(config.encode()).hexdigest()[:16]
    (output / 'scripts/config.js').write_text(config, encoding='utf-8')
    for name in HTML:
        text = (SOURCE / name).read_text(encoding='utf-8')
        updated, count = CACHE.subn('scripts/config.js?v=web-' + version, text)
        if count != 1:
            raise ValueError(f'Expected one model configuration in {name}, found {count}')
        (output / name).write_text(updated, encoding='utf-8')
    build_h7_preview(output)
    print(f'{hits}/12 verified lightweight models reused; {size:,} bytes deployed', flush=True)


def build_h7_preview(output):
    """Optional, unlinked camera test; never change the live scanner config."""
    folder = SOURCE / 'assets/models'
    candidates = [(int(re.fullmatch(r'page-07-test-v(\d+)\.glb', p.name)[1]), p)
                  for p in folder.glob('page-07-test-v*.glb')
                  if re.fullmatch(r'page-07-test-v(\d+)\.glb', p.name)]
    if not candidates:
        return
    _, source_model = max(candidates)
    plain = source_model.read_bytes()
    magic, version, length, js_size, kind = struct.unpack_from('<4sIII4s', plain)
    if (magic, version, length, kind) != (b'glTF', 2, len(plain), b'JSON'):
        raise ValueError('Invalid Halaman 7 preview GLB')
    gltf = json.loads(plain[20:20 + js_size])
    track, = gltf['animations']
    seconds = max(gltf['accessors'][s['input']]['max'][0] for s in track['samplers'])
    if not 0 < seconds <= 60:
        raise ValueError('Halaman 7 preview must contain a single clip of up to 60 seconds')
    payload = gzip.compress(plain, compresslevel=6, mtime=0)
    model = f'assets/models/{source_model.stem}.{sha(payload)[:16]}.glb.gz'
    (output / model).write_bytes(payload)
    clock = f'assets/audio/ujian-halaman-7.{source_model.stem}.wav'
    with wave.open(str(output / clock), 'wb') as wav:
        wav.setparams((1, 1, 8000, 0, 'NONE', 'not compressed'))
        wav.writeframes(bytes([128]) * round(seconds * 8000))
    text = (output / 'ar.html').read_text(encoding='utf-8')

    def replace_once(old, new):
        nonlocal text
        if text.count(old) != 1:
            raise ValueError(f'Scan Buku preview hook not found: {old}')
        text = text.replace(old, new, 1)

    replace_once('</head>', '<meta name="robots" content="noindex, nofollow">\n'
                 '<style>#view3dLink, #errView3d {display:none !important}</style>\n</head>')
    replace_once('<title>Nunuk Ragang · AR</title>', '<title>Scan Buku · Ujian Halaman 7</title>')
    replace_once('$("startLabel").textContent = T.start;',
                 '$("startLabel").textContent = lang === "en" ? "Test scan · Page 7" : "Mula ujian · Halaman 7";')
    replace_once('<span>Nunuk Ragang AR</span>', '<span>Scan Buku · Ujian Halaman 7</span>')
    replace_once('const params = new URLSearchParams(location.search);',
                 'const params = new URLSearchParams(location.search);\n'
                 'const h7 = CONFIG.pages.find(page => page.page === 7);\n'
                 f'h7.arModel = {json.dumps(model)}; h7.arBaked = true;\n'
                 f'const previewClock = {json.dumps(clock)};\n'
                 'h7.audio = Object.fromEntries(CONFIG.languages.map(l => [l.code, previewClock]));')
    replace_once('async function onFound(ai) {\n  const pageNo = CONFIG.targetMap[ai];\n  if (!pageNo) return;',
                 'async function onFound(ai) {\n  const pageNo = CONFIG.targetMap[ai];\n  if (pageNo !== 7) return;')
    replace_once('const text = n == null ? "" : (getStoryCopy(n)?.text || "");',
                 'const text = n == null ? "" : "Ujian animasi Halaman 7 · tanpa narasi";')
    replace_once('"🔍 " + T.tipIdle', '"🔍 Halakan kamera ke Halaman 7 dan kekalkan seluruh halaman dalam bingkai."')
    (output / 'ujian-halaman-7.html').write_text(text, encoding='utf-8')
    print(f'Halaman 7 scan preview: {len(payload):,} bytes (lossless, normal site unchanged)', flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--reuse-dir', type=Path, help='Use the verified local backup instead of Git history')
    args = parser.parse_args()
    build(args.output.resolve(), args.reuse_dir)
