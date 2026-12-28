"""Check the candidate's separate offline installation and bundled example."""
import hashlib,json,os,pathlib,subprocess,sys,time
P=pathlib.Path
label=sys.argv[1]
assert label.isidentifier()
base=P(__file__).resolve().parent/label
tgz=P(sys.argv[2]).resolve()
sha=json.loads((base/'install.json').read_text())['sha256']
assert hashlib.sha256(tgz.read_bytes()).hexdigest()==sha
work=base/'offline'
work.mkdir()
env=dict(os.environ,npm_config_cache=str(work/'cache'),npm_config_userconfig='/dev/null',npm_config_update_notifier='false')
start=time.monotonic_ns()
subprocess.run(['npm','install','--prefix','./trial','--offline','--ignore-scripts','--no-audit','--no-fund',tgz],env=env,cwd=work,check=True)
elapsed=round((time.monotonic_ns()-start)/1e6,1)
skill=work/'.agents/skills/source-lens/SKILL.md'
skill.parent.mkdir(parents=True)
skill.write_text('---\nname: source-lens\ndescription: Inspect repository structure and explain source folders with read-only access.\n---\n')
cli=work/'trial/node_modules/.bin/capability'
def invoke(*args):
    return subprocess.run([cli,*args,'--home','.'],text=True,capture_output=True,cwd=work,env=dict(PATH=os.environ['PATH'],LANG='C.UTF-8'),check=True).stdout
scan=invoke('scan','--summary')
ask=invoke('ask','inspect a repository')
result=invoke('recommend','inspect repository structure')
(work/'report.txt').write_text(scan+ask+result)
print(result)
report=dict(offline_install_ms=elapsed,scan_passed='Coverage: PASSED' in scan,ask_lists_source_lens='source-lens' in ask,example_selected='\nsource-lens (' in result,unproven='Authority alignment: unproven' in result)
print(report)
(base/'first-use.json').write_text(json.dumps(report,indent=2)+'\n')
