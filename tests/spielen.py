"""Spielt UkuZoo im echten Browser durch. Ein künstliches Mikrofon zupft die verlangten Töne.
   python3 tests/spielen.py [Level-IDs]"""
import sys, os, pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent; shots = pathlib.Path(os.environ.get('SHOTS', '/tmp/shots')); shots.mkdir(exist_ok=True)
BOT = r"""
const LAUT=%s;const AC=window.AudioContext; let main=null; window.AudioContext=class extends AC{constructor(o){super(o);main=this;window.__c=this}};
let dst; navigator.mediaDevices.getUserMedia=async()=>{dst=main.createMediaStreamDestination();const n=main.createBufferSource(),b=main.createBuffer(1,main.sampleRate,main.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()-.5)*.008*LAUT;n.buffer=b;n.loop=true;n.connect(dst);n.start();return dst.stream};
addEventListener("load",()=>{const f=UkuAudio.chordOk;UkuAudio.chordOk=(e,w,k)=>{const r=f(e,w,k);if(!r)console.log("daneben",w,e.chord,e.strum,JSON.stringify(e.sims),e.t.toFixed(2));return r}});
const U=()=>window.UkuAudio; window.__pl=(m,at,g=LAUT)=>{const d=U().pluck(main.sampleRate,m,1.6,{t60:.9,cents:(Math.random()-.5)*20}),b=main.createBuffer(1,d.length,main.sampleRate);b.copyToChannel(d,0);const s=main.createBufferSource(),q=main.createGain();q.gain.value=g;s.buffer=b;s.connect(q).connect(dst);s.start(at||main.currentTime)};
const tun=x=>/^\d+$/.test(x)?__pl(U().OPEN[+x]):U().chordMidis(x).forEach((m,i)=>__pl(m,main.currentTime+i*.03));
let last='',lt=0;window.__auto=true;setInterval(()=>{const s=document.body.dataset.soll;if(!s||!window.__auto)return;
 if(s[0]==='['){if(s===last)return;const[t,x]=JSON.parse(s);if(t-main.currentTime<.12){last=s;const at=Math.max(main.currentTime,t);typeof x==='number'?__pl(x,at):U().chordMidis(x).forEach((m,i)=>__pl(m,at+i*.015))}return}
 if(s.startsWith('lern')){const o=document.querySelector('#ohr');if(o.classList.contains('an')&&performance.now()-lt>900){lt=performance.now();__pl(U().OPEN[+s[4]]-1.2,0,LAUT)}return}
 const o=document.querySelector('#ohr');if(o&&o.classList.contains('an')&&performance.now()-lt>700){lt=performance.now();tun(s)}},15);
"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); g = b.new_page(viewport={'width': 1366, 'height': 768}); err = []
    g.on('pageerror', lambda e: err.append(str(e))); g.on('console', lambda m: err.append(m.text) if m.type == 'error' else print('  ', m.text) if m.text.startswith('daneben') else None)
    g.add_init_script(BOT.replace('%s', os.environ.get('LAUT', '.25'))); url = (root / 'index.html').as_uri(); g.goto(url); g.wait_for_timeout(600); g.screenshot(path=shots / 'start.png')
    g.click('[aria-label^="Los"]', force=True); g.wait_for_selector('.stimme')
    g.evaluate("UkuAudio.OPEN.forEach((m,i)=>__pl(m-(i==1?.3:0),__c.currentTime+.2+i*1.3))"); g.wait_for_timeout(5600); g.screenshot(path=shots / 'stimmen.png')
    g.click('[aria-label="Fertig"]', force=True); g.wait_for_timeout(1200); g.screenshot(path=shots / 'karte.png')
    g.click('[aria-label="Ukulele stimmen"]', force=True); g.click('text=An meine Ukulele', force=True); g.wait_for_timeout(5000); g.screenshot(path=shots / 'anpassen.png')
    g.wait_for_selector('text=Normale Stimmung', timeout=60000); print('Verschiebung (soll -1.2):', g.evaluate("JSON.parse(localStorage['ukuzoo-v1']).shift")); g.wait_for_timeout(500); g.screenshot(path=shots / 'stimmen2.png'); g.click('text=Normale Stimmung', force=True); g.wait_for_timeout(300); g.click('[aria-label="Fertig"]', force=True); g.wait_for_selector('.ort')
    ids = g.evaluate("WORLDS.flatMap(w=>w.levels.map(l=>l.id))"); want = sys.argv[1:] or ids
    g.evaluate("()=>{const s=JSON.parse(localStorage['ukuzoo-v1']);s.alle=true;s.sterne={w1:3,w2:2,w3:3,e1:1};localStorage['ukuzoo-v1']=JSON.stringify(s)}")
    g.goto(url); g.click('[aria-label^="Los"]', force=True); g.wait_for_selector('.ort'); g.wait_for_timeout(500); g.screenshot(path=shots / 'karte2.png')
    for i in want:
        k = ids.index(i); g.click(f'.ort[data-i="{k}"]', force=True)
        if i[0] == 't': g.wait_for_selector('.tempo'); g.wait_for_timeout(300); i[0] == 't' and g.screenshot(path=shots / 'tempo.png'); g.locator('.tempo').nth(2 if i in ('t4', 't5') else 1).click(force=True)
        for n in range(3): g.wait_for_timeout(4500 if i[0] != 't' else 6500); g.screenshot(path=shots / f'{i}-{n}.png') if not g.query_selector('#gross') else None
        g.wait_for_selector('#gross', timeout=150000); g.wait_for_timeout(1300); g.screenshot(path=shots / f'{i}-ende.png')
        print(i, 'Sterne:', g.locator('#gross svg.an').count(), 'Quote:', g.evaluate("document.body.dataset.quote||''"), flush=True); g.click('#over [aria-label="Zur Karte"]', force=True); g.wait_for_selector('.ort')
    print('Fehler:', err); b.close()
