import struct,json,copy,pathlib,hashlib
base=pathlib.Path('source-assets');out=pathlib.Path('public/warriors')
common={'Idle','Walking_A','Hit_A','Block','Death_A'}
roleclips={'Knight':{'Running_A','1H_Melee_Attack_Slice_Diagonal'},'Mage':{'Spellcast_Shoot'},'Barbarian':{'2H_Melee_Attack_Chop'},'Rogue_Hooded':{'1H_Melee_Attack_Stab'}}
for src in base.glob('*.glb'):
 raw=src.read_bytes();magic,version,length=struct.unpack_from('<4sII',raw);assert magic==b'glTF' and version==2 and length==len(raw)
 n,t=struct.unpack_from('<II',raw,12);assert t==0x4e4f534a;g=json.loads(raw[20:20+n]);n2,t2=struct.unpack_from('<II',raw,20+n);assert t2==0x004e4942;buf=raw[28+n:28+n+n2]
 assert len(g['buffers'])==1 and 'uri' not in g['buffers'][0];assert not any('sparse' in a for a in g['accessors'])
 keep=common|roleclips[src.stem]
 g['animations']=[a for a in g['animations'] if a['name'] in keep]
 assert len(g['animations'])==len(keep),(src,len(g['animations']))
 acc=set()
 for mesh in g['meshes']:
  for p in mesh['primitives']:
   acc.update(p['attributes'].values())
   if 'indices' in p:acc.add(p['indices'])
   for target in p.get('targets',[]):acc.update(target.values())
 for skin in g['skins']:
  if 'inverseBindMatrices' in skin:acc.add(skin['inverseBindMatrices'])
 for a in g['animations']:
  for s in a['samplers']:acc.update((s['input'],s['output']))
 ids={old:new for new,old in enumerate(sorted(acc))}
 oldacc=g['accessors'];g['accessors']=[oldacc[i] for i in sorted(acc)]
 views=set(a['bufferView'] for a in g['accessors'] if 'bufferView' in a);views.update(i['bufferView'] for i in g.get('images',[]) if 'bufferView' in i)
 oldviews=g['bufferViews'];vid={old:new for new,old in enumerate(sorted(views))};g['bufferViews']=[];newbuf=bytearray()
 for i in sorted(views):
  v=copy.deepcopy(oldviews[i]);start=v.get('byteOffset',0);length=v['byteLength'];assert v['buffer']==0
  while len(newbuf)%4:newbuf.append(0)
  v['byteOffset']=len(newbuf);newbuf.extend(buf[start:start+length]);g['bufferViews'].append(v)
 for a in g['accessors']:
  if 'bufferView' in a:a['bufferView']=vid[a['bufferView']]
 for img in g.get('images',[]):
  if 'bufferView' in img:img['bufferView']=vid[img['bufferView']]
 for mesh in g['meshes']:
  for p in mesh['primitives']:
   p['attributes']={k:ids[v] for k,v in p['attributes'].items()}
   if 'indices' in p:p['indices']=ids[p['indices']]
   p['targets']=[{k:ids[v] for k,v in target.items()} for target in p.get('targets',[])] if 'targets' in p else p.pop('targets',[])
   if not p['targets']:p.pop('targets',None)
 for skin in g['skins']:
  if 'inverseBindMatrices' in skin:skin['inverseBindMatrices']=ids[skin['inverseBindMatrices']]
 for a in g['animations']:
  for s in a['samplers']:s['input']=ids[s['input']];s['output']=ids[s['output']]
 while len(newbuf)%4:newbuf.append(0)
 g['buffers'][0]['byteLength']=len(newbuf);j=json.dumps(g,separators=(',',':')).encode()
 while len(j)%4:j+=b' '
 result=struct.pack('<4sII',b'glTF',2,12+8+len(j)+8+len(newbuf))+struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',len(newbuf),0x004e4942)+newbuf
 dest=out/src.name;dest.write_bytes(result)
 print(src.name,len(raw),len(result),len(g['animations']),len(g['skins']),hashlib.sha256(result).hexdigest())
 print('  accessories',[n['name'] for n in g['nodes'] if 'mesh'in n and (n['name'].startswith(('1H','2H','Badge','Rectangle','Round','Spike')) or 'Staff' in n['name'])])
