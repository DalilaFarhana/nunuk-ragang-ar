"""Build GitHub Pages from editable GLBs without modifying the checkout."""
import argparse
import gzip
import hashlib
import json
import re
import shutil
import struct
import subprocess
import tempfile
from pathlib import Path

SOURCE = Path(__file__).resolve().parent.parent
MODEL = re.compile(r'(?<=model: ")assets/models/(page-\d{2}-r\d+\.glb)(?=")')
CACHE = re.compile(r'scripts/config\.js(?:\?v=[a-zA-Z0-9_.-]+)?')
HTML = ('index.html', 'ar.html', 'viewer.html')


def document(data):
    magic, version, length, json_size, marker = struct.unpack_from('<4sIII4s', data)
    if (magic, version, marker, length) != (b'glTF', 2, b'JSON', len(data)):
        raise ValueError('Expected a complete GLB 2.0 file')
    return json.loads(data[20:20 + json_size]), memoryview(data)[28 + json_size:]


def protected_content(data):
    meta, binary = document(data)
    def digest(image):
        if 'bufferView' not in image:
            raise ValueError('Model images must be embedded')
        view = meta['bufferViews'][image['bufferView']]
        start = view.get('byteOffset', 0)
        return hashlib.sha256(binary[start:start + view['byteLength']]).hexdigest()
    clips = []
    for a in meta.get('animations', []):
        times = [meta['accessors'][s['input']]['max'][0] for s in a['samplers']]
        clips.append((a.get('name', ''), len(a['channels']), round(max(times), 4)))
    triangles = 0
    for mesh in meta.get('meshes', []):
        for primitive in mesh['primitives']:
            if primitive.get('mode', 4) == 4:
                accessor = primitive.get('indices', primitive['attributes']['POSITION'])
                triangles += meta['accessors'][accessor]['count'] // 3
    return sorted(clips), set(map(digest, meta.get('images', []))), triangles, len(meta.get('nodes', []))


def build(output, tool, candidates):
    config = (SOURCE / 'scripts/config.js').read_text(encoding='utf-8')
    models = sorted(set(MODEL.findall(config)))
    if len(models) != 12 or [int(name[5:7]) for name in models] != list(range(1, 13)):
        raise ValueError('Expected one editable GLB for each of the 12 pages')
    output.mkdir(parents=True, exist_ok=False)
    for folder in ('styles', 'libs', 'scripts', 'assets/pages', 'assets/audio', 'assets/targets'):
        shutil.copytree(SOURCE / folder, output / folder,
                        ignore=shutil.ignore_patterns('build-pages.py', '__pycache__', 'Thumbs.db', '.DS_Store'))
    (output / '.nojekyll').touch()
    (output / 'assets/models').mkdir()
    renamed = {}
    raw_total = web_total = plain_gzip_total = 0
    with tempfile.TemporaryDirectory(prefix='nunuk-meshopt-') if candidates is None else nullcontext(candidates) as temp:
        temp = Path(temp)
        for name in models:
            source = SOURCE / 'assets/models' / name
            plain = source.read_bytes()
            new_path = temp / name
            if candidates is None:
                subprocess.run([tool, 'meshopt', str(source), str(new_path), '--level', 'high',
                                '--quantize-position', '16', '--quantize-normal', '12',
                                '--quantize-texcoord', '15', '--quantize-weight', '12'], check=True)
            candidate = new_path.read_bytes()
            baseline = gzip.compress(plain, compresslevel=6, mtime=0)
            optimized = gzip.compress(candidate, compresslevel=6, mtime=0)
            compatible = protected_content(plain) == protected_content(candidate)
            payload, label = (optimized, 'Meshopt + GZIP') if compatible and len(optimized) < len(baseline) else (baseline, 'exact GLB + GZIP')
            if not compatible:
                print(f'  Keeping {name} unchanged: optimization changed protected content.', flush=True)
            key = hashlib.sha256(payload).hexdigest()[:16]
            dst = f'{Path(name).stem}.{key}.glb.gz'
            (output / 'assets/models' / dst).write_bytes(payload)
            renamed[name] = dst
            raw_total += len(plain)
            plain_gzip_total += len(baseline)
            web_total += len(payload)
            print(f'{name}: {len(plain):,} raw / {len(baseline):,} HTTP gzip / {len(payload):,} web ({label})', flush=True)
    config = MODEL.sub(lambda match: 'assets/models/' + renamed[match[1]], config)
    version = hashlib.sha256(config.encode()).hexdigest()[:16]
    (output / 'scripts/config.js').write_text(config, encoding='utf-8')
    for name in HTML:
        text = (SOURCE / name).read_text(encoding='utf-8')
        updated, count = CACHE.subn('scripts/config.js?v=web-' + version, text)
        if count != 1:
            raise ValueError(f'Expected one model configuration in {name}, found {count}')
        (output / name).write_text(updated, encoding='utf-8')
    print(f'12 models: {raw_total:,} raw / {plain_gzip_total:,} HTTP gzip / {web_total:,} deployed bytes', flush=True)


if __name__ == '__main__':
    from contextlib import nullcontext
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--gltf-transform', default='gltf-transform')
    parser.add_argument('--optimized-dir', type=Path, help='Use prebuilt Meshopt candidates for local verification')
    args = parser.parse_args()
    build(args.output.resolve(), args.gltf_transform, args.optimized_dir)
