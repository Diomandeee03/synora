"""Verify byte-for-byte identity of the packaged web runtime with this checkout."""
from pathlib import Path
import tempfile,subprocess,zipfile,hashlib
root=Path(__file__).resolve().parent.parent
apk=root/'build'/'Synora.apk'
with zipfile.ZipFile(apk) as z, tempfile.TemporaryDirectory() as d:
    assert z.testzip() is None
    assert {'classes.dex','resources.arsc','AndroidManifest.xml'}.issubset(z.namelist())
    subprocess.run(['python3','web-build.py',d],cwd=root,check=True)
    js=sorted((root/'src').glob('*.js'))
    subprocess.run([root/'node_modules/.bin/esbuild',*js,'--target=chrome65','--outdir='+d+'/src','--log-level=error'],cwd=root,check=True)
    local={'assets/'+str(f.relative_to(d)):f for f in Path(d).rglob('*') if f.is_file() and f.name!='sw.js'}
    assert set(local)=={n for n in z.namelist() if n.startswith('assets/')}
    for n,f in local.items():
        assert z.read(n)==f.read_bytes(),n
    assert b'window.errorLog' not in z.read('assets/index.html')
    print(len(local),'runtime files verified',apk.stat().st_size,'bytes',hashlib.sha256(apk.read_bytes()).hexdigest())
