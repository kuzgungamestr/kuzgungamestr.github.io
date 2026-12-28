import csv,io,json,collections,urllib.request,zstandard
URL="https://database.lichess.org/lichess_db_puzzle.csv.zst"
themes=['mateIn1','mateIn2','fork','pin','skewer','discoveredAttack','hangingPiece','endgame','defensiveMove','sacrifice']
groups={}
used=set()
# Read just enough beginning of official CC0 stream to fill 10 x 3 x 10.
req=urllib.request.Request(URL,headers={'User-Agent':'HrafelChessData/1.0 (CC0 puzzle subset)'})
with urllib.request.urlopen(req,timeout=40) as resp:
 with zstandard.ZstdDecompressor().stream_reader(resp) as reader:
  csvr=csv.DictReader(io.TextIOWrapper(reader,encoding='utf8'))
  for i,r in enumerate(csvr):
   try:
    rate=int(r['Rating']);pop=int(r['Popularity']);plays=int(r['NbPlays'])
    if pop<80 or plays<60 or not 700<=rate<2200:continue
    level=0 if rate<1200 else 1 if rate<1700 else 2
    ts=r['Themes'].split()
    moves=r['Moves'].split()
    if len(moves)>12 or len(moves)<2:continue
    applicable=[t for t in themes if t in ts and len(groups.get((t,level),[]))<10]
    if not applicable or r['PuzzleId'] in used:continue
    t=min(applicable,key=lambda t:len(groups.get((t,level),[])))
    row={'id':r['PuzzleId'],'fen':r['FEN'],'moves':moves,'rating':rate,'theme':t,'level':level,'source':r['GameUrl']}
    groups.setdefault((t,level),[]).append(row);used.add(row['id'])
    if len(used)==300:break
    if i>250000:break
   except (ValueError,KeyError):continue
print('Selected',len(used), 'groups', {f'{a}:{b}':len(v) for (a,b),v in groups.items()})
if len(used)!=300:raise RuntimeError('Incomplete puzzle subset')
rows=[r for k in sorted(groups) for r in groups[k]]
with open('public/puzzles.json','w') as f:json.dump(rows,f,separators=(',',':'))
