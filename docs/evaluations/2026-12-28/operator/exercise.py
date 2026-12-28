"""Black box CLI exercise using only the published binary and synthetic files."""
import hashlib, json, os, pathlib, subprocess, sys, time
P=pathlib.Path
BASE=P(__file__).resolve().parent
SPEC=json.loads((BASE/'expectations.json').read_text())
assert hashlib.sha256((BASE/'expectations.json').read_bytes()).hexdigest()=='4003e3b0ac5e004a157af924384e6131a707bf3485ac02da322a94ada836523e'
NAME=sys.argv[1]
assert NAME.isidentifier()
ROOT=BASE/NAME
BIN=ROOT/'npm-prefix/bin/capability-intelligence'
assert BIN.is_file()
OUT=ROOT/'records'
extra_only=sys.argv[2:]==['control']
OUT.mkdir(exist_ok=extra_only)
runs=json.loads((OUT/'times.json').read_text()) if extra_only else []
def put(path,data):
    path.parent.mkdir(exist_ok=True,parents=True)
    path.write_text(data if isinstance(data,str) else json.dumps(data,indent=2)+'\n')
def profile(name):
    home=ROOT/'profiles'/name
    cache=home/'.codex/plugins/cache/fixture'
    for index,(slug,desc) in enumerate(SPEC['inventory']):
        if name=='partial' and slug=='warehouse-connection': continue
        if name in ['skills','partial']:
            put(home/'.codex/skills'/slug/'SKILL.md',f'---\nname: {slug}\ndescription: {desc}\n---\n\nBodyMarker92Test\n')
        else:
            side='.codex-plugin' if name=='control' else ['.codex-plugin','','.claude-plugin'][index%3]
            put(cache/slug/'1.0.0'/side/'plugin.json',dict(name=slug,description=desc,version='1.0.0'))
    if name=='partial':
        (cache/'incomplete'/'1.0.0').mkdir(parents=True)
        put(cache/'valid'/'1.0.0'/'.codex-plugin'/'plugin.json',dict(name='valid',description='ReferenceMarker92Test',version='1.0.0'))
    if name in ('mixed','control'):
        put(home/'.codex/auth.json',dict(token='CredentialMarker92Test'))
        put(home/'.codex/sessions/synthetic.log','SessionMarker92Test')
        put(home/'.codex/skills/private-demo/SKILL.md','---\nname: private-demo\ndescription: DescriptionMarker92Test\n---\n\nBodyMarker92Test\n')
    return home
def cli(home,label,*args):
    start=time.monotonic_ns()
    process=subprocess.run([BIN,*args,'--home',home],cwd=home,text=True,capture_output=True,timeout=20,env=dict(PATH=os.environ['PATH'],LANG='C.UTF-8',SYNTHETIC_VALUE='EnvMarker92Test'))
    duration=round((time.monotonic_ns()-start)/1e6,1)
    put(OUT/(home.name+'-'+label+'.txt'),process.stdout)
    if process.stderr: put(OUT/(home.name+'-'+label+'.err'),process.stderr)
    runs.append(dict(profile=home.name,step=label,exit=process.returncode,ms=duration))
for label in (['control'] if extra_only else ['mixed','skills','partial','control']):
    home=profile(label)
    cli(home,'coverage','coverage','--json')
    cli(home,'strict','scan','--strict','--summary')
    cli(home,'scan','scan','--json')
    for i,(task,expected,reason) in enumerate(SPEC['choices']):
        if label!='partial' or i==2:
            cli(home,'q'+str(i),'recommend',task,'--json')
    if label in ('mixed','control'):
        redacted=OUT/('redacted.json' if label=='mixed' else 'control-redacted.json')
        cli(home,'export','export','--output',redacted,'--redacted')
    if label=='control':
        cli(home,'human','recommend',SPEC['choices'][0][0])
        scan=json.loads((OUT/'control-scan.txt').read_text())
        item=next(a for a in scan['artifacts'] if a['name']=='stock-report')
        cli(home,'inspect','inspect',item['id'],'--json')
put(OUT/'times.json',runs)
print(runs)
