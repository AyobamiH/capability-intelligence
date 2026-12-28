"""python3 install.py LABEL [file.tgz SHA256] (new per-run npm cache and prefix)."""
import hashlib, json, os, pathlib, subprocess, sys, time
P=pathlib.Path
B=P(__file__).resolve().parent
label=sys.argv[1]
assert label.isidentifier()
target=B/label
target.mkdir(exist_ok=False)
env=dict(os.environ,npm_config_cache=str(target/'npm-cache'),npm_config_prefix=str(target/'npm-prefix'),npm_config_userconfig='/dev/null',npm_config_update_notifier='false',npm_config_fetch_retries='0')
if len(sys.argv)==4:
    spec=P(sys.argv[2]).resolve()
    sha=hashlib.sha256(spec.read_bytes()).hexdigest()
    if sha!=sys.argv[3]: raise ValueError('tarball digest mismatch')
    receipt={'source':'tarball','sha256':sha}
else:
    assert len(sys.argv)==2
    spec='capability-intelligence@0.2.0'
    receipt={'source':spec}
t0=time.monotonic_ns()
subprocess.run(['npm','install','--global','--ignore-scripts','--no-fund','--no-audit',spec],check=True,env=env,cwd=target)
receipt['install_ms']=round((time.monotonic_ns()-t0)/1e6,1)
if isinstance(spec,str): receipt['dist']=json.loads(subprocess.check_output(['npm','view',spec,'dist.integrity','dist.shasum','--json'],env=env,cwd=target))
print(receipt)
(target/'install.json').write_text(json.dumps(receipt,indent=2)+'\n')
