"""Gera o catálogo a partir do CSV anual *_Colunas.csv do ZIP de banda larga da Anatel."""
import csv, gzip, json, re, sys, unicodedata
from collections import defaultdict
from pathlib import Path
def norm(s):
    return ''.join(c for c in unicodedata.normalize('NFKD',s.casefold()) if not unicodedata.combining(c))
targets=defaultdict(dict)
with open(sys.argv[1],encoding='utf-8-sig',newline='') as f:
    rows=csv.DictReader(f,delimiter=';')
    month=max(c for c in rows.fieldnames if re.fullmatch(r'\d{4}-\d{2}',c))
    for r in rows:
        qty=int(r[month] or 0)
        if qty<=0 or r['Tipo de Produto']!='INTERNET':continue
        uf,city,cnpj=r['UF'],r['Município'],r['CNPJ'].zfill(14)
        if not re.fullmatch(r'[A-Z]{2}',uf) or not re.fullmatch(r'\d{14}',cnpj):continue
        key=(city,cnpj);rec=targets[uf].setdefault(key,[city,cnpj,r['Empresa'],0]);rec[3]+=qty
out=Path('data/isp');out.mkdir(exist_ok=True,parents=True)
for uf,records in targets.items():
    data=json.dumps(sorted(records.values()),ensure_ascii=False,separators=(',',':')).encode()
    (out/f'{uf}.gz').write_bytes(gzip.compress(data,mtime=0))
(out/'manifest.json').write_text(json.dumps({'month':month,'states':sorted(targets),'records':sum(map(len,targets.values()))}))
