"""Read user-supplied XLSX files; emit only institutional/aggregate data, never contacts."""
import argparse,hashlib,json,re,unicodedata
from collections import Counter,defaultdict
from pathlib import Path
import openpyxl

def clean(value):return re.sub(r'\s+',' ',str(value or '')).strip()
def norm(value):return ''.join(c for c in unicodedata.normalize('NFKD',clean(value).casefold()) if not unicodedata.combining(c))
COUNTRIES={'argentina':('AR','Argentina'),'bolivia':('BO','Bolivia'),'brazil':('BR','Brasil'),'brasil':('BR','Brasil'),'chile':('CL','Chile'),'colombia':('CO','Colombia'),'costa rica':('CR','Costa Rica'),'ecuador':('EC','Ecuador'),'guatemala':('GT','Guatemala'),'mexico':('MX','México'),'panama':('PA','Panamá'),'paraguay':('PY','Paraguay'),'peru':('PE','Perú'),'venezuela':('VE','Venezuela'),'republica dominicana':('DO','República Dominicana')}
CHOICES={
'Access to more training and capacity building':('TRAINING','Capacitación y desarrollo de capacidades'),
'Improved access to technical equipment and resources':('RESOURCES','Equipamiento y recursos técnicos'),
'Opportunities to work at CTBTO':('CAREERS','Oportunidades profesionales'),
'Learning more about station operation and maintenance':('OPERATIONS','Operación y mantenimiento'),
'Understanding the CTBT Treaty and its verification system in depth':('FOUNDATIONS','Comprensión del TPCE y su verificación'),
'More opportunities for research and academic collaboration':('RESEARCH','Investigación y colaboración académica'),
'Cultural and professional exchange with peers from the region':('EXCHANGE','Intercambio profesional y cultural'),
'Networking with experts and institutions across LAC':('NETWORKING','Conexión con expertos e instituciones'),
'Access to mentoring opportunities (for students/young professionals)':('MENTORING','Mentoría para estudiantes y jóvenes profesionales'),
'Being informed about regional CTBT news and developments':('NEWS','Información y novedades regionales'),
'Joint projects and funding opportunities with other LAC countries':('PROJECTS','Proyectos conjuntos y financiamiento'),
'Sharing best practices from my institution/country with the region':('PRACTICES','Intercambio de buenas prácticas'),
'Having access to CTBT materials and resources in Spanish':('SPANISH','Materiales y recursos en español')}

def prepare(folder):
 folder=Path(folder)
 files={'institutions':next(folder.glob('Instituciones a cargo*.xlsx')),'request':next(folder.glob('Solicitud de informaci*.xlsx')),'survey':next(folder.glob('LAC-CTBT Network*respuestas*.xlsx'))}
 sources={key:{'file':f.name,'sha256':hashlib.sha256(f.read_bytes()).hexdigest()} for key,f in files.items()}
 profiles={}
 def profile(value):
  key=norm(value)
  if key not in COUNTRIES:raise ValueError('Unmapped country: '+clean(value))
  code,country=COUNTRIES[key]
  return profiles.setdefault(code,{'code':code,'country':country,'institutions':[],'facilities':[],'reportedNeeds':[],'ndcInstitution':None,'context':[],'sources':[]})
 def source(p,key,row,sheet):
  ref={**sources[key],'sheet':sheet,'row':row}
  if ref not in p['sources']:p['sources'].append(ref)
 w=openpyxl.load_workbook(files['institutions'],data_only=True);s=w.worksheets[0]
 if [clean(s.cell(1,c).value) for c in range(1,5)]!=['Treaty number','State','Location','Hosting Institution']:raise ValueError('Institution headers changed')
 original=0
 for row in range(2,s.max_row+1):
  code,country,location,institution=[clean(s.cell(row,c).value) for c in range(1,5)]
  if not country:continue
  original+=1;p=profile(country);source(p,'institutions',row,s.title)
  if institution and institution not in p['institutions']:p['institutions'].append(institution)
  facility=next((x for x in p['facilities'] if norm(x['code'])==norm(code) and norm(x['location'])==norm(location)),None)
  if not facility:facility={'code':code,'location':location,'hostingInstitutions':[]};p['facilities'].append(facility)
  if institution and institution not in facility['hostingInstitutions']:facility['hostingInstitutions'].append(institution)
 w=openpyxl.load_workbook(files['request'],data_only=True);s=w.worksheets[0]
 # Only named institutional authorities, never personal names in the NDC-contact column.
 ndc_rows={'GT':(6,'Instituto Nacional de Sismología, Vulcanología, Meteorología e Hidrología (INSIVUMEH)'),'PY':(7,'Facultad de Ciencias Exactas y Naturales de la Universidad Nacional de Asunción'),'BO':(8,'Observatorio San Calixto (OSC)')}
 for row in range(4,s.max_row+1):
  country=clean(s.cell(row,2).value)
  if not country:continue
  p=profile(country);source(p,'request',row,s.title)
  code=p['code']
  if code in ndc_rows:
   expected,institution=ndc_rows[code]
   if row!=expected:raise ValueError('Request source layout changed; review NDC mapping')
   p['ndcInstitution']=institution
  # Paraphrased reported needs: retain provenance, exclude personnel names and operational fault details.
  contexts={'DO':'La respuesta solicita mayor inclusión de países sin estaciones y tareas de análisis e investigación claramente definidas. La fuente indica que no posee estaciones; requiere actualización.','AR':'La respuesta reporta dificultades de importación y contratación, logística de mantenimiento y continuidad del conocimiento ante cambios de personal.','GT':'La respuesta reporta necesidades de mantenimiento correctivo y continuidad de infraestructura; estado actual pendiente de confirmar.'}
  if code in contexts:p['context'].append({'text':contexts[code],'source':{**sources['request'],'sheet':s.title,'row':row,'column':'I'}})
  if code=='DO':p['institutions'].append('National Seismological Centre (CNS-UASD), Autonomous University Santo Domingo')
 w=openpyxl.load_workbook(files['survey'],data_only=True);s=w.worksheets[0];latest={};raw=0
 for row in range(2,s.max_row+1):
  values=[s.cell(row,c).value for c in range(1,10)]
  if not clean(values[3]):continue
  raw+=1;p=profile(values[3]);identity=(norm(values[1])+'|'+p['code']) if clean(values[1]) else norm(values[4])
  date=values[0].isoformat() if hasattr(values[0],'isoformat') else clean(values[0])
  record={'code':p['code'],'row':row,'date':date,'needs':clean(values[7])}
  if identity not in latest or record['date']>=latest[identity]['date']:latest[identity]=record
 total=Counter();by_country=defaultdict(Counter);respondents=Counter()
 for record in latest.values():
  p=profiles[record['code']];source(p,'survey',record['row'],s.title);respondents[p['code']]+=1
  selections=[clean(x) for x in record['needs'].split(',') if clean(x)]
  for selection in set(selections):
   if selection not in CHOICES:raise ValueError('Unmapped survey choice: '+selection)
   key,label=CHOICES[selection];total[key]+=1;by_country[p['code']][key]+=1
 labels={v[0]:v[1] for v in CHOICES.values()}
 for p in profiles.values():p['reportedNeeds']=[{'key':k,'label':labels[k],'mentions':n} for k,n in sorted(by_country[p['code']].items(),key=lambda item:(-item[1],item[0]))]
 # Trusted project-owner clarification, explicitly distinguished from the workbooks.
 profiles['CL']['ndcInstitution']='Comisión Chilena de Energía Nuclear (CCHEN)'
 profiles['CL']['context'].append({'text':'El promotor del proyecto identifica a CCHEN como institución responsable del NDC chileno. Esto no valida automáticamente los demás datos ni concede autoridad sobre otros países.','source':{'file':'Aclaración del promotor del proyecto, 16-11-2026','kind':'USER_CONTEXT'}})
 priorities=[{'key':key,'label':labels[key],'mentions':count} for key,count in sorted(total.items(),key=lambda item:(-item[1],item[0]))]
 return {'schemaVersion':1,'sources':list(sources.values()),'methodology':'Respuestas múltiples. Una respuesta por nombre declarado normalizado y país (correo si falta nombre); se conserva la más reciente. Las coincidencias de nombre se consideran posibles duplicados, no identidades verificadas. No representa todos los países ni es una encuesta estadísticamente representativa. Instituciones anfitrionas de estaciones no equivalen a autoridades NDC. Ningún perfil está validado inicialmente.','rawResponses':raw,'uniqueRespondents':len(latest),'responsePeriod':{'from':min(r['date'] for r in latest.values()),'to':max(r['date'] for r in latest.values())},'institutionRows':original,'uniqueFacilityRecords':sum(len(p['facilities']) for p in profiles.values()),'priorities':priorities,'profiles':sorted(profiles.values(),key=lambda p:p['country'])}
if __name__=='__main__':
 parser=argparse.ArgumentParser();parser.add_argument('--source-dir',required=True);parser.add_argument('--output',required=True);args=parser.parse_args();data=prepare(args.source_dir);out=Path(args.output);out.parent.mkdir(parents=True,exist_ok=True);out.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8');print(json.dumps({k:data[k] for k in ['rawResponses','uniqueRespondents','institutionRows','uniqueFacilityRecords','priorities','responsePeriod']},ensure_ascii=False));print('Countries:',', '.join(p['country'] for p in data['profiles']))