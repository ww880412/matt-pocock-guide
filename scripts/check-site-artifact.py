"""Independent CI gate: website commits cannot redefine the approved release."""
import argparse, hashlib, json, pathlib, re, shutil, stat, sys, zipfile

def check(site, source, stage=None):
    site, source = pathlib.Path(site), pathlib.Path(source)
    target = json.loads((source / 'packaging/release-target.json').read_text())
    release = json.loads((source / 'packaging/release-artifact.json').read_text())
    version = json.loads((source / 'packaging/codex-native.json').read_text())['version']
    assert release['version'] == version, 'release lock version differs from source'
    targets, locks = target.get('artifacts', {}), release.get('artifacts', {})
    assert isinstance(targets, dict) and isinstance(locks, dict), 'artifact approvals must be objects'
    assert set(targets) == set(locks), 'artifact target and lock hosts differ'
    assert set(targets) <= {'claude', 'devin'}, 'unknown additional host'
    artifacts = {'codex': {'downloadPath': target['downloadPath'], 'version': version, 'sha256': release['sha256']}}
    for host, location in targets.items():
        assert set(location) == {'downloadPath'}, 'invalid artifact target'
        assert set(locks[host]) == {'version', 'sha256'}, 'invalid artifact lock'
        source_manifest = json.loads((source / f'packaging/{host}/matt-pocock/.{host}-plugin/plugin.json').read_text())
        assert locks[host]['version'] == source_manifest['version'], f'{host} lock version differs from source'
        artifacts[host] = {**location, **locks[host]}
    paths = [a['downloadPath'] for a in artifacts.values()]
    assert len(paths) == len(set(paths)), 'duplicate artifact paths'
    for host, artifact in artifacts.items():
        path = artifact['downloadPath']
        assert isinstance(artifact['version'], str) and artifact['version'], 'invalid artifact version'
        assert re.fullmatch(r'downloads/[a-z0-9][a-z0-9._-]*\.zip', path), 'unsafe artifact path'
        assert re.fullmatch(r'[a-f0-9]{64}', artifact['sha256']), 'invalid artifact hash'
        archive = site / path
        assert hashlib.sha256(archive.read_bytes()).hexdigest() == artifact['sha256'], f'{host} ZIP is not the approved release'
        assert pathlib.Path(str(archive) + '.sha256').read_text().strip() == artifact['sha256'] + '  ' + archive.name, f'{host} checksum differs'
        prefix = f'matt-pocock-{host}'
        with zipfile.ZipFile(archive) as z:
            names = z.namelist()
            assert len(names) == len(set(names)), 'duplicate ZIP entries'
            assert all(not n.startswith('/') and '..' not in pathlib.PurePosixPath(n).parts and '\\' not in n for n in names), 'unsafe ZIP'
            assert all(not stat.S_ISLNK(i.external_attr >> 16) for i in z.infolist()), 'ZIP symlink'
            lib = f'{prefix}/plugins/matt-pocock/lib/'
            for legal in ('LICENSE', 'NOTICE.md', 'resources/LICENSE', 'resources/NOTICE.md', 'resources/matt/LICENSE', 'docs/open-source/Archify-LICENSE.txt'):
                assert z.read(lib + legal).strip(), f'{host} empty license or notice: {legal}'
            if host == 'codex':
                license_text = z.read(lib + 'docs/open-source/Archify-LICENSE.txt').strip()
                assert b'tt-a1i' in license_text and b'Cocoon AI' in license_text
                for page in ('harness-map.html', 'harness-map.en.html'):
                    assert license_text in z.read(lib + 'docs/site/' + page), f'{page} missing Archify license'
                    assert license_text in (site / page).read_bytes(), f'site {page} missing Archify license'
            manifest = json.loads(z.read(f'{prefix}/plugins/matt-pocock/.{host}-plugin/plugin.json'))
            assert manifest['name'] == 'matt-pocock', f'{host} manifest name differs'
            assert manifest['version'] == artifact['version'], f'{host} manifest version differs'
            build = json.loads(z.read(f'{prefix}/plugins/matt-pocock/lib/BUILD.json'))
            assert build.get('package') == manifest['name'] and build.get('host') == host and build.get('version') == artifact['version'], f'{host} build identity differs'
            assert (build.get('variant') == 'codex-native' if host == 'codex' else 'variant' not in build), f'{host} build identity differs'
            if host == 'codex':
                assert manifest['interface']['websiteURL'].rstrip('/') == target['siteURL'].rstrip('/'), 'wrong website'
            assert (target['siteURL'] + 'guide.html') in z.read(f'{prefix}/README.md').decode(), 'wrong install guide'
    policy = json.loads((source / 'packaging/web-files.json').read_text())
    public_files = policy['files']
    assert isinstance(public_files, dict) and {'index.html', 'guide.html', 'releases.html', 'releases.en.html'} <= set(public_files), 'missing public pages'
    assert set(policy['sizes']) == set(artifacts), 'website and approved download hosts differ'
    expected = set(public_files) | {name for a in artifacts.values() for name in (a['downloadPath'], a['downloadPath'] + '.sha256')}
    for name in expected:
        path = pathlib.PurePosixPath(name)
        assert str(path) == name and len(path.parts) in (1, 2), 'invalid public path'
        assert not path.is_absolute() and '..' not in path.parts, 'unsafe public path'
        for parent in (path, *path.parents):
            assert not (site / parent).is_symlink(), f'public symlink: {name}'
    observed = {p.name for p in site.iterdir() if p.suffix in ('.html', '.css', '.js')}
    for directory in ('assets', 'downloads'):
        assert not any(p.is_symlink() for p in (site / directory).rglob('*')), f'public symlink in {directory}'
        observed.update(p.relative_to(site).as_posix() for p in (site / directory).rglob('*') if p.is_file())
    assert observed == expected, f'public file set differs: {sorted(observed ^ expected)}'
    for name in public_files:
        assert hashlib.sha256((site / name).read_bytes()).hexdigest() == public_files[name], f'{name} differs from approved source'
    for host, artifact in artifacts.items():
        assert f'href="{target["siteURL"]}{artifact["downloadPath"]}"' in (site / 'index.html').read_text(), f'{host} download link differs'
        size = (site / artifact['downloadPath']).stat().st_size
        assert size == policy['sizes'][host], f'{host} download size differs'
        for page in ('releases.html', 'releases.en.html'):
            html = (site / page).read_text()
            for marker in (f'href="{artifact["downloadPath"]}"', f'href="{artifact["downloadPath"]}.sha256"',
                           f'data-version="{artifact["version"]}"', artifact['sha256'], f'data-check="{host}" data-bytes="{size}"'):
                assert marker in html, f'{page} {host} release metadata differs: {marker}'
    for name in ('README.md','README.en.md'):
        for host, artifact in artifacts.items():
            assert artifact['version'] in (site / name).read_text(), f'{host} {name} version differs'
    assert (site / '.github/workflows/release.yml').read_bytes() == (source / 'packaging/github-pages/release.yml').read_bytes(), 'deployment workflow differs from approved source'
    if stage is not None:
        output = pathlib.Path(stage)
        output.mkdir(parents=True, exist_ok=False)
        for name in sorted(expected):
            destination = output / name
            destination.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(site / name, destination)
        (output / '.nojekyll').touch()
    print(json.dumps({'verdict':'PASS','version':version,'sha256':release['sha256'],'artifacts':artifacts}))

if __name__ == '__main__':
    try:
        parser = argparse.ArgumentParser()
        parser.add_argument('site')
        parser.add_argument('source')
        parser.add_argument('--stage')
        args = parser.parse_args()
        check(args.site, args.source, args.stage)
    except Exception as e:
        sys.exit(f'Release gate FAIL: {e}')
