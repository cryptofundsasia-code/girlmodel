"""python prepare.py splat_model_source.zip"""
from pathlib import Path
import json, sys, zipfile
out = Path(__file__).parent / 'dist'
out.mkdir(exist_ok=True)
with zipfile.ZipFile(sys.argv[1]) as archive:
    def read(name):
        return archive.read('splat_model_source/' + name)
    looks = json.loads(read('catalog.json'))['looks']
    for look in looks:
        for key in ['modelUrl','posterUrl']:
            path = look[key].split('?')[0].lstrip('/')
            if path != ('models/'+look['id']+'.spz' if key=='modelUrl' else 'posters/'+look['id']+'.jpg') or '..' in path:
                raise ValueError(path)
            try:
                data = read(path)
            except KeyError:
                if key == 'modelUrl': raise
                look[key] = None
                continue
            (out/path).parent.mkdir(exist_ok=True)
            (out/path).write_bytes(data)
            look[key] = path
    (out/'looks.js').write_text('window.looks='+json.dumps(looks)+';',encoding='utf8')
    # Preserve the bundled viewer, replacing only the original React entry point.
    engine = read('assets/index-DdZJ3UET.js').decode()
    marker = 'TU.createRoot(document.getElementById("root"))'
    assert engine.count(marker)==1
    engine = engine.split(marker)[0].replace('模型加载失败','Không thể tải mô hình').replace('RENDERING 3D','Đang dựng hình')
    engine += """
export const decode = buffer => $ne(buffer,{decompress:(bytes,size)=>uoe(bytes,new Uint8Array(size))})
const rootVI=TU.createRoot(document.getElementById('stage'));
export function draw(props){
  rootVI.render(props ? _e.jsx(poe,{theme:'obsidian',controls:Q2,...props}) : null)
}
"""
    (out/'viewer.js').write_text(engine,encoding='utf8')
