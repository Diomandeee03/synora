"""Build the standalone PWA directory with the exact offline manifest."""
import json
import re
import shutil
import sys
from pathlib import Path
src=Path(__file__).resolve().parent
dst=Path(sys.argv[1]) if len(sys.argv)>1 else src/'build'/'web'
worker=(src/'sw.js').read_text()
files=json.loads(re.search(r'const files\s*=\s*(\[.*?\])',worker,re.DOTALL).group(1).replace(',\n]', '\n]'))
files.append('sw.js')
assert not (dst.resolve()==src)
for name in files:
    assert not Path(name).is_absolute() and '..' not in Path(name).parts
    (dst/name).parent.mkdir(parents=True,exist_ok=True)
    shutil.copyfile(src/name,dst/name)
    assert (src/name).read_bytes()==(dst/name).read_bytes()
expected={str(Path(f)) for f in files}
actual={str(f.relative_to(dst)) for f in dst.rglob('*') if f.is_file()}
assert actual==expected,actual^expected
print('Static game',len(actual),'files,',sum((dst/f).stat().st_size for f in actual),'bytes')
