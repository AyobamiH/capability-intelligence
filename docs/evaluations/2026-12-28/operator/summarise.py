"""Create a public-safe acceptance record from the saved synthetic CLI outputs."""
from pathlib import Path
from statistics import median
import hashlib,json,os,subprocess,sys
b=Path(__file__).resolve().parent
load=lambda p:json.loads(p.read_text())
s=load(b/'expectations.json')
digest=hashlib.sha256((b/'expectations.json').read_bytes()).hexdigest()
def report(label):
    assert label.isidentifier()
    base=b/label
    o=base/'records'
    t=load(o/'times.json')
    env=dict(os.environ,npm_config_cache=str(base/'npm-cache'),npm_config_prefix=str(base/'npm-prefix'),npm_config_userconfig='/dev/null',npm_config_update_notifier='false',npm_config_fetch_retries='0')
    def output(*args):
        return subprocess.check_output(args,env=env,text=True,cwd=base).strip()
    version=json.loads(output('npm','list','--global','--depth=0','--json'))['dependencies']['capability-intelligence']['version']
    run=dict(label=label,version=version,node=output('node','--version'),npm=output('npm','--version'),**load(base/'install.json'))
    if label=='sealed' and run.get('sha256')!='21b5b936bce39553c5a3f8a7b83b6f1c04cd8681cf48aa18cb43e03dbd014c6e':
        raise ValueError('unexpected sealed package digest')
    run['started_utc']=load(o/'mixed-scan.txt')['generatedAt']
    times=[e['ms'] for e in t if e['step'].startswith('q')]
    run['recommend_ms']=dict(n=len(times),min=min(times),median=round(median(times),1),max=max(times))
    run['profiles']={}
    for name in ['mixed','skills','control','partial']:
        data=lambda stem:load(o/f'{name}-{stem}.txt')
        scan=data('scan')
        exits={e['step']:e['exit'] for e in t if e['profile']==name}
        cases=[data('q'+str(i)) for i in range(5) if 'q'+str(i) in exits]
        expected=[x[1] for x in s['choices'] if any(x[0]==d['outcome'] for d in cases)]
        recs=[d.get('recommendation') or {} for d in cases]
        selected=[x.get('artifact',{}).get('name') for x in recs]
        assert all(x is None or x in {slug for slug,_ in s['inventory']} for x in selected)
        names={a['name'] for a in scan['artifacts']}
        hits=[slug in names for slug,_ in s['inventory']]
        record=dict(coverage=data('coverage')['status'],strict_exit=exits['strict'],inventory_hits=sum(hits),
            selected=selected,correct=sum(a==e for a,e in zip(selected,expected)),queries=len(cases),
            required=[d['requiredAuthority']['class'] for d in cases],confidence=[d.get('confidence') for d in cases],
            recommend_coverage=[d.get('coverage',{}).get('status') for d in cases],
            authority_unknown=all(x.get('authority')=='unknown' for x in recs if x),
            automatic_action_false=all(d.get('automaticAction') is False for d in cases),
            unverified=all(a['lifecycle'].get('verified')=='unknown' and a['lifecycle'].get('runnable')=='unknown' for a in scan['artifacts']))
        record['recommend_exit']=[v for k,v in exits.items() if k.startswith('q')]
        if name!='partial':
            record['writers_deferred']=[any(x.get('name')==slug for x in cases[i].get('deferred',[])) for i,slug in enumerate(('release-control','billing-admin'))]
        if name=='control':
            details=data('inspect')
            record['inspect_dependency_hints']='dependencyHints' in json.dumps(details)
            record['inspect_blockers']='blockers' in json.dumps(details)
        if name=='mixed':
            record['layout_hits']={key:sum(hits[i::3]) for i,key in enumerate(['codex','root','claude'])}
            record['manifest_parse_failures']=next(src['parseFailures'] for src in scan['sources'] if src['id']=='codex-installed-plugin-cache')
        if name in ['mixed','control']:
            p=o/('redacted.json' if name=='mixed' else 'control-redacted.json')
            canaries=['Marker92Test',str(b)]+[x[1] for x in s['inventory']]+[x[0] for x in s['choices']]
            record['redacted_export']=dict(exit=exits['export'],written=p.is_file())
            if p.is_file():
                record['redacted_export'].update(coverage=load(p)['coverage']['status'],mode=oct(p.stat().st_mode & 0o777),canaries_found=sum(x in p.read_text() for x in canaries))
        if 'stock-report' in selected:
            rec=recs[selected.index('stock-report')]
            hint=next((d['status'] for d in rec['artifact'].get('dependencyHints') or [] if d['name']=='warehouse-connection'),None)
            record['stock_dependency']=dict(hint=hint,present='warehouse-connection' in names,explicit_in_description='warehouse-connection' in rec['artifact']['description'],named_by_dependency_field='warehouse-connection' in str(rec['artifact'].get('dependencies')),named_in_blockers='warehouse-connection' in str(rec.get('blockers')))
        run['profiles'][name]=record
    if (base/'first-use.json').exists(): run['offline_first_use']=load(base/'first-use.json')
    return run
result=dict(assessment='Synthetic CLI metadata only. No real capabilities invoked. First choice is scored separately from permission and dependency evidence.',expectations_sha256=digest,
    design='Independent before baseline. Five unique prompts, repeated against mixed plugins, skills and (diagnostic control) uniform Codex plugins. Partial profile repeats stock only, omits its prose prerequisite and includes one empty plugin-version directory. Tasks exercised previously and disclosed to engineering before sealing. This repeat is regression evidence, not a new blind sample.',
    layout_totals=dict(codex=3,root=3,claude=2),expected=[x[1] for x in s['choices']],runs=[report(label) for label in sys.argv[1:]])
out=json.dumps(result,indent=2)+'\n'
assert 'Marker92Test' not in out and str(b) not in out
(b/'acceptance.json').write_text(out)
for r in result['runs']:
    print(r['label'],r['version'],r['recommend_ms'],[(key,v['correct'],v['queries']) for key,v in r['profiles'].items()])
