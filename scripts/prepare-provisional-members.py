"""Prepare a PRIVATE, git-ignored import of people requested by the project owner."""
import argparse,hashlib,json,re
from pathlib import Path
import openpyxl
import importlib.util
spec=importlib.util.spec_from_file_location('regional_sources',Path(__file__).with_name('prepare-regional-data.py'))
regional=importlib.util.module_from_spec(spec);spec.loader.exec_module(regional)
clean,norm,COUNTRIES,CHOICES=regional.clean,regional.norm,regional.COUNTRIES,regional.CHOICES

def prepare(folder):
 folder=Path(folder);survey=next(folder.glob('LAC-CTBT Network*respuestas*.xlsx'));request=next(folder.glob('Solicitud de informaci*.xlsx'));people={};aliases={};candidates=0
 def reference(file,sheet,row,column):return {'file':file.name,'sha256':hashlib.sha256(file.read_bytes()).hexdigest(),'sheet':sheet,'row':row,'column':column}
 def tokens(name):return re.findall(r'[a-z]+',norm(name))
 def add(name,country,institution,email,role,ref,interests=None):
  nonlocal candidates
  name=clean(name).strip('. ,;');code,label=COUNTRIES[norm(country)];identity=norm(name)+'|'+code
  if len(tokens(name))<1:raise ValueError('Missing name at source row '+str(ref['row']))
  if identity in aliases:identity=aliases[identity]
  elif identity not in people and any(len(t)==1 for t in tokens(name)):
   parts=tokens(name);matches=[k for k,p in people.items() if p['code']==code and tokens(p['fullName'])[0]==parts[0] and set(t for t in parts[1:] if len(t)>1)&set(tokens(p['fullName'])[1:])]
   if len(matches)==1:aliases[identity]=matches[0];identity=matches[0];candidates+=1
  p=people.setdefault(identity,{'importKey':'person-v1:'+hashlib.sha256(identity.encode()).hexdigest(),'code':code,'country':label,'fullName':name,'institution':clean(institution),'email':None,'declaredRoles':[],'interests':[],'sources':[],'nameVariants':[]})
  if email:
   email=clean(email).lower()
   if not re.fullmatch(r'[^\s@]+@[^\s@]+\.[^\s@]+',email):raise ValueError('Invalid email at source row '+str(ref['row']))
   p['email']=email
  if institution:p['institution']=clean(institution)
  if role and role not in p['declaredRoles']:p['declaredRoles'].append(role)
  if ref not in p['sources']:p['sources'].append(ref)
  if name not in p['nameVariants']:p['nameVariants'].append(name)
  for interest in interests or []:
   if interest not in p['interests']:p['interests'].append(interest)
 s=openpyxl.load_workbook(survey,data_only=True).worksheets[0]
 if clean(s.cell(1,2).value)!='Full Name' or clean(s.cell(1,4).value)!='Country':raise ValueError('Survey layout changed')
 for row in sorted(range(2,s.max_row+1),key=lambda row:str(s.cell(row,1).value)):
  name,institution,country,email,role=[clean(s.cell(row,c).value) for c in [2,3,4,5,7]]
  if not name:continue
  choices=[CHOICES[clean(v)][1] for v in clean(s.cell(row,8).value).split(',') if clean(v) in CHOICES]
  add(name,country,institution,email,role,reference(survey,s.title,row,'B:H'),choices)
 s=openpyxl.load_workbook(request,data_only=True).worksheets[0]
 if norm(s.cell(3,2).value)!='pais':raise ValueError('Request layout changed')
 for row in range(4,s.max_row+1):
  country=clean(s.cell(row,2).value)
  if not country:continue
  inst=clean(s.cell(row,3).value);inst=inst if len(inst)<=180 and 'Estaciones' not in inst else ''
  for col in [5,6,7,8]:
   text=clean(s.cell(row,col).value)
   if not text or text=='-' or re.search(r'instituto|facultad|universidad|observatorio|INSIVUMEH',text,re.I):continue
   unspecified='no se especifican cargos' in text.lower();text=re.sub(r'\([^)]*\)','',text)
   if re.search(r'[A-Z]{2}\d+\s*:',text):names=re.findall(r'[A-Z]{2}\d+\s*:\s*(.*?)(?=\s+[A-Z]{2}\d+\s*:|$)',text)
   else:names=re.split(r',\s*|\s+[yY]\s+',text)
   role='Cargo sin especificar en la fuente' if unspecified else {5:'Station Manager (declarado)',6:'Station Operator (declarado)',7:'Local Operator (declarado)',8:'Contacto NDC (declarado)'}[col]
   for name in names:
    if clean(name):add(name,country,inst,'',role,reference(request,s.title,row,openpyxl.utils.get_column_letter(col)))
 emails=[p['email'] for p in people.values() if p['email']]
 if len(emails)!=len(set(emails)):raise ValueError('Email collision across distinct names; review privately')
 return {'schemaVersion':1,'possibleAliasMatches':candidates,'people':list(people.values())}
if __name__=='__main__':
 parser=argparse.ArgumentParser();parser.add_argument('--source-dir',required=True);parser.add_argument('--output',default='.local/provisional-members.json');a=parser.parse_args();out=Path(a.output).resolve();private=Path(__file__).resolve().parents[1]/'.local'
 if not out.is_relative_to(private):raise ValueError('Private data must remain inside the ignored .local directory')
 data=prepare(a.source_dir);out.parent.mkdir(parents=True,exist_ok=True);out.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8');print(json.dumps({'profiles':len(data['people']),'countries':len(set(p['code'] for p in data['people'])),'possibleAliasMatches':data['possibleAliasMatches'],'withPrivateEmail':sum(bool(p['email']) for p in data['people'])}))