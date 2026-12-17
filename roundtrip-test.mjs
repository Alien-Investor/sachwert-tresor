// Roundtrip-Test: bildet die exakte App-Krypto + Merge-Logik nach (Node WebCrypto).
// Beweist: Export -> .vault-Datei -> Import auf anderem Gerät ist verlustfrei,
// und der Import-Sanitizer weist präparierte Einträge ab.
// Sample-Einträge nutzen das ECHTE App-Schema (btc/source/fineness/grams …).
const subtle = globalThis.crypto.subtle;
const enc = new TextEncoder(), dec = new TextDecoder();
const ITER = 600000;

// Versionsanzeige (Einstellungen) muss zur Datei VERSION passen — sonst zeigt die App eine alte Nummer
{ const {readFileSync}=await import('node:fs');
  const vn=(readFileSync('VERSION','utf8').match(/^VERSION_NAME=(.+)$/m)||[])[1]?.trim();
  const av=(readFileSync('app.js','utf8').match(/^const APP_VERSION = '([^']*)';/m)||[])[1];
  if(!vn||av!==vn) throw new Error(`APP_VERSION (${av}) != VERSION_NAME (${vn})`);
  console.log('  ✓ APP_VERSION', av, '= VERSION_NAME'); }
// CHANGELOG-Abschnitt der aktuellen Version ohne Platzhalter (v3.11, Release-Audit run-11 b-3/e-3): früh, schon in der Batterie vor Commit
// und Tag — make-release.sh prüft dasselbe noch einmal am Tag, bevor der Text öffentlich wird.
{ const {readFileSync}=await import('node:fs');
  const vn=(readFileSync('VERSION','utf8').match(/^VERSION_NAME=(.+)$/m)||[])[1]?.trim(), cl=readFileSync('CHANGELOG.md','utf8');
  // Abschnitt wie make-release.sh (awk: Start = erste Zeile mit $1=="##" und $2=="v<Version>", Ende = nächste Zeile mit $1=="##"; v3.12 wie Alien Notes v1.15, Audit run-13 c H-4):
  // ein Kopf in anderer Form („## v3.12—…“, eingerückt) oder ein Ende, das keine Versionsüberschrift in Spalte 0 ist, stoppt schon hier, nicht erst beim Release
  const L=cl.split('\n'), f1=l=>l.trim().split(/\s+/), esc=vn.replace(/\./g,'\\.');
  const st=L.findIndex(l=>{ const f=f1(l); return f[0]==='##'&&f[1]==='v'+vn; });
  const kopf=L.filter(l=>l.includes('##')&&new RegExp('v'+esc+'(?![0-9.])').test(l));
  if(st<0&&kopf.length) throw new Error(`CHANGELOG: Kopf v${vn} in anderer Form als „## v${vn} …“ (${kopf[0].slice(0,40)})`);
  if(st>=0&&!new RegExp('^## v'+esc+'( |$)').test(L[st])) throw new Error(`CHANGELOG: Kopf v${vn} nicht in Spalte 0 (${L[st].slice(0,40)})`);
  const en=st<0?-1:L.findIndex((l,k)=>k>st&&f1(l)[0]==='##');
  if(en>=0&&!/^## v[0-9]+(\.[0-9]+)+( |$)/.test(L[en])) throw new Error(`CHANGELOG-Abschnitt v${vn} endet nicht an einer Versionsüberschrift (${L[en].slice(0,60)})`);
  const i=st, sec=st<0?'':L.slice(st+1,en<0?undefined:en).join('\n');
  // Seit v3.12 dieselbe Regel wie make-release.sh (Querfund Alien Pass v1.23 run-13 c-3/r2c-3): OHNE Ausnahme für Links und Kästchen, dazu {…}, ???, XX,
  // vX.Y, YYYY/JJJJ, TT.MM, <Wort> (GitHub verschluckt unbekannte Tags still) und jede ``` / ~~~ (Codeblock)
  // run-12 c-9: auch „<!--“ und ein „@“ außerhalb von `…` (zeilenweise wie sed in make-release.sh). Seit v3.13 (wie Alien Pass v1.25): jede Form <! / <? / </,
  // &# und &commat; (würden zu @), \` , jede Folge aus zwei Backticks und jeder übrige Backtick; Flag u, damit {0,300} Zeichen zählt wie grep -P unter C.UTF-8
  const ph=sec.match(/\[[^\]]{0,300}\]|\{[^}]{1,80}\}|\?\?\?|\bX{2,}\b|\bvX\.Y\b|\b(?:YYYY|JJJJ)\b|\bTT\.MM\b|<[A-Za-zÄÖÜäöü][^<>\n]{0,40}>|<[!?\/]|&#|\\`|`{2}|~{3}/u)||sec.match(/\b(TODO|TBD|FIXME)\b|&commat/iu)
    ||sec.replace(/`[^`\n]*`/g,'').match(/[@`]/);
  if(ph) throw new Error(`Platzhalter oder Codeblock im CHANGELOG-Abschnitt v${vn}: ${ph[0]}`);
  console.log('  ✓ CHANGELOG v'+vn+(i<0?' (noch kein Abschnitt)':'')+' ohne Platzhalter und Codeblock, Kopf und Ende wie make-release.sh'); }
// Git-Prüfblock wortgleich (v3.13, wie Alien Pass v1.25 run-14 nc-1): die Hülle git() und die Prüfungen git_konfig_ok (Erlaubtliste) und git_objekte_ok (git fsck,
// alternates/grafts/shallow) stehen in make-release.sh, build-apk.sh und desktop/build-desktop.sh byte-gleich (ohne ganze Kommentarzeilen) und werden in jedem
// Skript außerhalb ihrer Definition aufgerufen. Sonst ginge z. B. ein Desktop-Bau ohne fsck unbemerkt durch, und make-release prüft nur sich selbst.
// Ohne git-crypt-Schlüssel (öffentlicher Klon) sind die Skripte verschlüsselt — dann übersprungen.
{ const {readFileSync}=await import('node:fs'); const fs=['make-release.sh','build-apk.sh','desktop/build-desktop.sh'], teile={}; let enc=0;
  for(const f of fs){ const t=readFileSync(f,'latin1'); if(t.startsWith('\0GITCRYPT')){ enc++; continue; }
    const L=t.split('\n'), keinK=l=>!/^\s*#/.test(l), fn=n=>{ const s=L.findIndex(l=>l.startsWith(n+'() {')); if(s<0) throw new Error(`${n}() fehlt in ${f}`);
      if(n==='git') return [s,s,L[s]]; const e=L.findIndex((l,i)=>i>s&&l==='}'); if(e<0) throw new Error(`${n}() ohne Ende in ${f}`); return [s,e,L.slice(s,e+1).filter(keinK).join('\n')]; };
    const r={}, weg=new Set(); for(const n of ['git','git_konfig_ok','git_objekte_ok']){ const [s,e,b]=fn(n); r[n]=b; for(let i=s;i<=e;i++) weg.add(i); }
    const rest=L.filter((l,i)=>!weg.has(i)&&keinK(l)).join('\n');
    for(const n of ['git_konfig_ok','git_objekte_ok']) if(!new RegExp('^\\s*'+n+'\\s+\\S','m').test(rest)) throw new Error(`${n} wird in ${f} nicht aufgerufen`);
    teile[f]=r; }
  const ff=Object.keys(teile); for(const n of ['git','git_konfig_ok','git_objekte_ok']) for(const f of ff.slice(1)) if(teile[f][n]!==teile[ff[0]][n]) throw new Error(`${n}() in ${f} weicht von ${ff[0]} ab`);
  // Desktop-Quellen sind im Commit Klartext (v3.13, Audit run-13 c-1): das Abbild wird ohne git-crypt-Schlüssel ausgecheckt — eine verschlüsselte Quelle ließ den Bau
  // scheitern. Maßgeblich ist das letzte passende Muster in .gitattributes.
  { const db=readFileSync('desktop/build-desktop.sh','utf8'), q=(db.match(/^DESK_SRC="([^"]+)"/m)||[])[1]?.split(/\s+/).filter(Boolean)||[]; if(q.length<8) throw new Error('DESK_SRC nicht lesbar');
    const reg=readFileSync('.gitattributes','utf8').split('\n').filter(l=>l.trim()&&!l.startsWith('#')).map(l=>l.trim().split(/\s+/));
    const passt=(m,p)=>m==='*'||(m.endsWith('/**')?p.startsWith(m.slice(0,-2).replace(/^\//,'')):m.startsWith('/')?m.slice(1)===p:m.includes('/')?m===p:p.split('/').pop()===m);
    for(const p of [...q,'vendor/hash-wasm/argon2.umd.min.js']){ const r=reg.filter(([m])=>passt(m,p)).pop(); if(!r||!r.includes('!filter')) throw new Error(p+' ist git-crypt-verschlüsselt, der Desktop-Build braucht Klartext (.gitattributes)'); }
    console.log('  ✓ Alle '+q.length+' Desktop-Quellen und vendor/ sind von git-crypt ausgenommen'); }
  console.log('  ✓ Git-Prüfblock (git, git_konfig_ok, git_objekte_ok) in '+(enc?ff.length+' von 3 Skripten (Rest verschlüsselt)':'allen drei Skripten')+' wortgleich und aufgerufen'); }

const bufToB64 = buf => Buffer.from(new Uint8Array(buf)).toString('base64');
const b64ToBuf = b64 => Uint8Array.from(Buffer.from(b64, 'base64')).buffer;

async function deriveKey(pass, salt){
  const base = await subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']);
  return subtle.deriveKey({name:'PBKDF2',salt,iterations:ITER,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
async function encryptObj(obj, key){
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await subtle.encrypt({name:'AES-GCM',iv}, key, enc.encode(JSON.stringify(obj)));
  return {iv:bufToB64(iv), ct:bufToB64(ct)};
}
async function decryptBlob(blob, key){
  const pt = await subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(b64ToBuf(blob.iv))}, key, b64ToBuf(blob.ct));
  return JSON.parse(dec.decode(pt));
}
// persist(): wie in index.html – blob + magic/kdf/iter/salt
async function persistBlob(vault, key, salt){
  const blob = await encryptObj(vault, key);
  blob.magic='AISV1'; blob.kdf='PBKDF2-SHA256'; blob.iter=ITER; blob.salt=bufToB64(salt);
  return JSON.stringify(blob); // == Inhalt der .vault-Datei
}
// sanitizeEntry + mergeEntries: 1:1 wie in app.js (Import-Härtung); [11] prüft den Gleichlauf mit der Sentinel-Region
function csvDay(d){ if(!/^\d{4}-\d{2}-\d{2}$/.test(d)) return false; const t=Date.parse(d+'T12:00:00Z'); return isFinite(t)&&new Date(t).toISOString().slice(0,10)===d; }
function sanitizeEntry(e){
  if(!e || typeof e!=='object') return null;
  if(typeof e.id!=='string' || !/^[0-9a-f]{1,64}$/i.test(e.id)) return null;
  if(['btc','gold','silver'].indexOf(e.type)<0) return null;
  const dir = e.dir==null ? 'buy' : e.dir;
  if(['buy','sell','withdraw'].indexOf(dir)<0) return null;
  if(typeof e.date!=='string' || !csvDay(e.date)) return null;
  const num=v=>{const n=typeof v==='number'?v:parseFloat(v);return isFinite(n)?n:0;};
  const str=(v,max)=>typeof v==='string'?v.slice(0,max):'';
  const out={id:e.id.toLowerCase(), type:e.type, dir, date:e.date, eur:Math.max(0,num(e.eur)),
    cur:(e.cur==='USD'||e.cur==='CHF')?e.cur:'EUR', note:str(e.note,500), source:str(e.source,200)};
  if(out.cur!=='EUR' && num(e.eurRef)>0) out.eurRef=num(e.eurRef);
  if(e.type==='btc'){
    out.btc=num(e.btc); if(!(out.btc>0)) return null;
    if(dir==='buy') out.kyc=!!e.kyc;
    if(dir==='sell') out.noKyc=!!e.noKyc;
  }else{
    out.grams=num(e.grams); if(!(out.grams>0)) return null;
    out.qty=num(e.qty)||out.grams;
    out.unit=['g','oz','kg'].indexOf(e.unit)>=0?e.unit:'g';
    if(e.count!=null && num(e.count)>=1) out.count=Math.floor(num(e.count));
    out.form=str(e.form,50);
    out.fineness=(e.fineness!=null && num(e.fineness)>0 && num(e.fineness)<=1000)?num(e.fineness):null;
  }
  return out;
}
function mergeEntries(local, incoming){
  const byId=new Map(local.map(e=>[e.id,e]));
  let added=0;
  for(const raw of (incoming||[])){ const e=sanitizeEntry(raw); if(e&&!byId.has(e.id)){ byId.set(e.id,e); added++; } }
  return {entries:Array.from(byId.values()), added};
}
// sanitizeSnaps + mergeSnaps: 1:1 wie in app.js (Preisstände aus fremden .vault-Dateien, v2.12)
const PRICE_HIST_MAX=2000;
const todayStr=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const dayT = d => Date.parse(d+'T12:00:00Z');
const isoOf = ts => new Date(ts).toISOString().slice(0,10);
function validDay(d){
  if(typeof d!=='string' || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
  const t=dayT(d);
  return isFinite(t) && isoOf(t)===d;
}
const notFuture = d => validDay(d) && d<=todayStr();
function sanitizeSnaps(arr){
  if(!Array.isArray(arr)) return [];
  const num=v=>{const n=typeof v==='number'?v:parseFloat(v);return isFinite(n)&&n>0?String(n):'';};
  const out=[];
  for(const r of arr){
    if(!r||typeof r!=='object') continue;
    if(!notFuture(r.d)) continue;
    const sn={d:r.d, btc:num(r.btc), gold:num(r.gold), silver:num(r.silver)};
    if(!sn.btc&&!sn.gold&&!sn.silver) continue;
    out.push(sn);
  }
  return out;
}
function mergeSnaps(local, incoming){
  const byDay=new Map(sanitizeSnaps(local).map(sn=>[sn.d,sn]));
  for(const sn of sanitizeSnaps(incoming)) if(!byDay.has(sn.d)) byDay.set(sn.d,sn);
  return Array.from(byDay.values()).sort((a,b)=>a.d.localeCompare(b.d)).slice(-PRICE_HIST_MAX);
}

let pass=0, fail=0;
const ok=(c,m)=>{ if(c){pass++;console.log('  ✓',m);} else {fail++;console.log('  ✗ FEHLER:',m);} };

// Realistische Beispiel-Einträge im ECHTEN App-Schema (wie App.addEntry sie erzeugt)
const sampleEntries = [
  {id:'a1', type:'btc',    dir:'buy',      date:'2025-01-15', eur:2500, note:'', btc:0.04210000, source:'Bisq',        kyc:false},
  {id:'a2', type:'btc',    dir:'sell',     date:'2025-06-01', eur:900,  note:'', btc:0.01000000, source:'Kraken',      noKyc:false},
  {id:'a3', type:'btc',    dir:'withdraw', date:'2025-07-02', eur:0,    note:'', btc:0.00500000, source:'Cold Wallet'},
  {id:'a4', type:'gold',   dir:'buy',      date:'2025-02-10', eur:3800, note:'', count:2, qty:1, unit:'oz', grams:62.206954, form:'Münze', fineness:999.9, source:'Degussa'},
  {id:'a5', type:'silver', dir:'buy',      date:'2025-03-05', eur:950,  note:'', count:1, qty:1, unit:'kg', grams:1000,      form:'Barren', fineness:999,   source:'ESG'},
];

async function main(){
  console.log('=== Test 1: Crypto-Roundtrip (Export -> Datei -> Import, gleiche Passphrase) ===');
  const passA='korrekt-pferd-batterie-klammer';
  const saltA=crypto.getRandomValues(new Uint8Array(16));
  const keyA=await deriveKey(passA, saltA);
  const vaultA={version:1, entries:sampleEntries, totp:{enabled:true,secret:'JBSWY3DPEHPK3PXP'}, prices:{btc:'90000',gold:'',silver:''}, unit:'oz', autolock:5};
  const file=await persistBlob(vaultA, keyA, saltA);
  // anderes Gerät: gleiche Passphrase, Salt kommt aus der Datei
  const blob=JSON.parse(file);
  const keyImport=await deriveKey(passA, new Uint8Array(b64ToBuf(blob.salt)));
  const decrypted=await decryptBlob(blob, keyImport);
  ok(JSON.stringify(decrypted.entries)===JSON.stringify(sampleEntries), 'alle 5 Einträge bit-genau wiederhergestellt');
  ok(decrypted.entries[0].btc===0.0421, 'BTC-Nachkommastellen erhalten (0.0421)');
  ok(decrypted.entries[3].fineness===999.9 && decrypted.entries[3].count===2 && decrypted.entries[3].grams===62.206954, 'Metall-Feinheit, Stückzahl & Gramm erhalten');
  ok(decrypted.totp.secret==='JBSWY3DPEHPK3PXP', 'TOTP-Secret erhalten');
  ok(blob.magic==='AISV1'&&blob.iter===ITER, 'Datei-Header korrekt (magic/iter)');

  console.log('\n=== Test 2: Falsche Passphrase wird abgewiesen ===');
  try{ const kBad=await deriveKey('falsch', new Uint8Array(b64ToBuf(blob.salt))); await decryptBlob(blob,kBad); ok(false,'falsche Passphrase hätte fehlschlagen müssen'); }
  catch(e){ ok(true,'falsche Passphrase -> Entschlüsselung schlägt fehl (GCM-Auth)'); }

  console.log('\n=== Test 3: Merge auf Zweitgerät (additiv per id, sanitisiert) ===');
  // Gerät B hat eigene, abweichende Passphrase + teils eigene Einträge
  const local=[ sampleEntries[0], {id:'b9', type:'btc', dir:'buy', date:'2025-08-01', eur:700, note:'', btc:0.01, source:'Geschenk', kyc:false} ];
  const {entries, added}=mergeEntries(local, decrypted.entries);
  ok(added===4, `4 neue Einträge übernommen (a2..a5), a1 als Dublette übersprungen — added=${added}`);
  ok(entries.length===6, `Gesamt 6 Einträge (b9 lokal bleibt) — len=${entries.length}`);
  ok(entries.some(e=>e.id==='b9'), 'lokaler Eintrag b9 bleibt erhalten');
  const a4m=entries.find(e=>e.id==='a4');
  ok(a4m && a4m.grams===62.206954 && a4m.form==='Münze' && a4m.unit==='oz', 'Metall-Eintrag übersteht den Sanitizer unverändert');

  console.log('\n=== Test 4: Bekannte Grenze — Edit synct NICHT (additiver Merge) ===');
  const edited=sampleEntries.map(e=>e.id==='a1'?{...e, btc:0.99999999, eur:99999}:e);
  const localWithA1=[ sampleEntries[0] ]; // hat a1 mit Originalbetrag
  const m=mergeEntries(localWithA1, edited);
  const a1after=m.entries.find(e=>e.id==='a1');
  ok(a1after.btc===0.0421, 'a1 behält Originalbetrag — Edit wurde NICHT übernommen (dokumentierte Grenze)');

  console.log('\n=== Test 5: Idempotenz — zweiter Import derselben Datei ändert nichts ===');
  const again=mergeEntries(entries, decrypted.entries);
  ok(again.added===0 && again.entries.length===6, 'erneuter Import: 0 neu, Bestand stabil');

  console.log('\n=== Test 6: Import-Härtung — präparierte .vault-Einträge werden abgewiesen ===');
  const evil=[
    {id:"x') || App.wipeLocal() || ('", type:'btc', dir:'buy', date:'2025-01-01', eur:1, btc:0.1},   // id-Injection in onclick
    {id:'ee01', type:'btc', dir:'buy', date:'<img src=x onerror=alert(1)>', eur:1, btc:0.1},          // HTML im Datum
    {id:'ee02', type:'<script>', dir:'buy', date:'2025-01-01', eur:1, btc:0.1},                       // Typ außerhalb Whitelist
    {id:'ee03', type:'btc', dir:'exfil', date:'2025-01-01', eur:1, btc:0.1},                          // Richtung außerhalb Whitelist
    {id:'ee04', type:'btc', dir:'buy', date:'2025-01-01', eur:1, btc:-5},                             // negative Menge
    {id:'ee05', type:'gold', dir:'buy', date:'2025-01-01', eur:1, qty:1, unit:'oz'},                  // Metall ohne grams
  ];
  const rEvil=mergeEntries([], evil);
  ok(rEvil.added===0, `alle 6 präparierten Einträge abgewiesen — added=${rEvil.added}`);
  const badDates=['2025-02-30','2025-13-01','9999-99-99','0000-00-00','2025-02-29'].map((d,i)=>({id:'ed0'+i, type:'btc', dir:'buy', date:d, eur:1, btc:0.1}));
  ok(mergeEntries([], badDates).added===0, 'Daten mit passender Form, die es nicht gibt, werden abgewiesen (Querfund Fuzz [11])');
  ok(mergeEntries([], [{id:'ed10', type:'btc', dir:'buy', date:'2024-02-29', eur:1, btc:0.1}]).added===1, 'Schalttag 2024-02-29 bleibt gültig');
  const long={id:'ee10', type:'btc', dir:'buy', date:'2025-01-01', eur:1, btc:0.1, note:'N'.repeat(9999), source:'S'.repeat(9999), extra:'wird verworfen'};
  const rLong=mergeEntries([], [long]);
  ok(rLong.added===1 && rLong.entries[0].note.length===500 && rLong.entries[0].source.length===200, 'Überlange Strings werden gekappt (note 500, source 200)');
  ok(!('extra' in rLong.entries[0]), 'unbekannte Felder werden verworfen (Whitelist)');
  const legacy={id:'ee11', type:'btc', date:'2024-05-05', eur:100, btc:0.002, source:'Altbestand'};   // Altdaten ohne dir
  const rLeg=mergeEntries([], [legacy]);
  ok(rLeg.added===1 && rLeg.entries[0].dir==='buy', 'Altdaten ohne dir werden als Kauf übernommen');

  console.log('\n=== Test 7: Mehrwährung (cur/eurRef) — Whitelist + Normalisierung ===');
  const fx=[
    {id:'cc01', type:'btc', dir:'buy', date:'2026-07-01', eur:500, cur:'USD', eurRef:462.5, btc:0.005},   // sauberer USD-Kauf mit EUR-Gegenwert
    {id:'cc02', type:'gold', dir:'buy', date:'2026-07-02', eur:900, cur:'CHF', count:1, qty:1, unit:'oz', grams:31.1034768}, // CHF ohne eurRef
    {id:'cc03', type:'btc', dir:'buy', date:'2026-07-03', eur:100, cur:'JPY', btc:0.001},                 // Währung außerhalb Whitelist
    {id:'cc04', type:'btc', dir:'buy', date:'2026-07-04', eur:100, cur:'<script>', btc:0.001},            // Injection statt Währung
    {id:'cc05', type:'btc', dir:'buy', date:'2026-07-05', eur:100, cur:'EUR', eurRef:99, btc:0.001},      // eurRef bei EUR ist sinnlos
    {id:'cc06', type:'btc', dir:'buy', date:'2026-07-06', eur:100, cur:'USD', eurRef:'evil', btc:0.001},  // eurRef kein Betrag
  ];
  const rFx=mergeEntries([], fx);
  ok(rFx.added===6, `alle 6 Einträge übernommen (Währung wird normalisiert, nie abgewiesen) — added=${rFx.added}`);
  const g=id=>rFx.entries.find(e=>e.id===id);
  ok(g('cc01').cur==='USD' && g('cc01').eurRef===462.5, 'USD + EUR-Gegenwert bleiben erhalten');
  ok(g('cc02').cur==='CHF' && !('eurRef' in g('cc02')), 'CHF ohne eurRef bleibt ohne eurRef');
  ok(g('cc03').cur==='EUR' && g('cc04').cur==='EUR', 'unbekannte/böse Währung wird auf EUR normalisiert');
  ok(!('eurRef' in g('cc05')), 'eurRef bei EUR-Buchung wird verworfen');
  ok(!('eurRef' in g('cc06')), 'nicht-numerischer eurRef wird verworfen');
  const legacyCur={id:'cc07', type:'btc', dir:'buy', date:'2024-01-01', eur:100, btc:0.001};              // Altdaten ohne cur
  const rLC=mergeEntries([], [legacyCur]);
  ok(rLC.entries[0].cur==='EUR', 'Altdaten ohne cur werden als EUR übernommen');

  console.log('\n[8] Preisstände aus einer importierten .vault (sanitizeSnaps/mergeSnaps, v2.12)');
  const badDays=mergeSnaps([], [
    {d:'9999-99-99', btc:'1'},                                    // Form stimmt, Datum existiert nicht -> NaN im Chart
    {d:'2026-02-30', btc:'1'},                                    // 30. Februar
    {d:'9999-12-31', btc:'5000000'},                              // gültig, aber Zukunft -> bliebe fuer immer der letzte Punkt
    {d:'0000-00-00', btc:'1'},
  ]);
  ok(badDays.length===0, `unsinnige und zukuenftige Datumsangaben werden verworfen (sind ${badDays.length})`);
  const snaps=mergeSnaps([], [
    {d:'2026-01-02', btc:'58000', gold:'82.5', silver:'0.95'},   // gültig
    {d:'2026-01-03', btc:58000},                                  // Zahl statt String ist erlaubt
    {d:'02.01.2026', btc:'58000'},                                // falsches Datumsformat
    {d:'2026-01-04'},                                             // kein einziger Preis
    {d:'2026-01-05', btc:'-5', gold:'abc'},                       // unbrauchbare Zahlen
    {d:'2026-01-06', btc:'<script>alert(1)</script>'},            // Injection statt Zahl
    'kaputt', null, 42,                                           // gar keine Objekte
  ]);
  ok(snaps.length===2, `nur die zwei brauchbaren Stände übernommen (sind ${snaps.length})`);
  ok(snaps[0].d==='2026-01-02' && snaps[0].btc==='58000' && snaps[0].gold==='82.5', 'gültiger Stand bleibt vollständig');
  ok(snaps[1].btc==='58000' && typeof snaps[1].btc==='string', 'Zahl wird als String normalisiert');
  ok(!snaps.some(s=>/script/.test(s.btc+s.gold+s.silver)), 'kein Injection-String überlebt die Whitelist');
  const mine=[{d:'2026-01-02', btc:'60000', gold:'', silver:''}];
  const merged=mergeSnaps(mine, [{d:'2026-01-02', btc:'58000'}, {d:'2026-01-09', btc:'61000'}]);
  ok(merged.length===2 && merged[0].btc==='60000', 'bei gleichem Tag gewinnt der lokale Stand');
  ok(merged[1].d==='2026-01-09', 'neuer Tag aus der Fremddatei kommt dazu');
  ok(merged[0].d < merged[1].d, 'Ergebnis ist nach Datum sortiert');
  const many=Array.from({length:PRICE_HIST_MAX+50},(_,i)=>({d:'20'+String(10+Math.floor(i/365)).padStart(2,'0')+'-01-01', btc:String(1000+i)}));
  ok(mergeSnaps([], many).length<=PRICE_HIST_MAX, 'Deckel PRICE_HIST_MAX greift');

  console.log('\n[9] Argon2id + CSP-Zusicherungen (v3.0-Vorbereitung)');
  const { readFileSync } = await import('node:fs');
  // Known-Answer-Test gegen den offiziellen Vektor der Referenzimplementierung phc-winner-argon2
  // (argon2id v1.3, t=2, m=65536, p=1, password/somesalt). Beweist, dass der gebuendelte WASM-Build
  // spec-konform rechnet — nicht nur reproduzierbar mit sich selbst.
  const hashwasm = (await import('./vendor/hash-wasm/argon2.umd.min.js')).default
                 ?? (await import('./vendor/hash-wasm/argon2.umd.min.js'));
  globalThis.hashwasm = hashwasm;     // die Sentinel-Region greift wie im Browser auf globalThis zu
  const kat = await hashwasm.argon2id({password:'password', salt:enc.encode('somesalt'),
    parallelism:1, iterations:2, memorySize:65536, hashLength:32, outputType:'hex'});
  ok(kat==='09316115d5cf24ed5a15a31a3ba326e5cf32edc24702987c02b6566f61913cf7',
     'Argon2id trifft den Referenzvektor der phc-winner-argon2-Testsuite');

  // CSP wird STATISCH geprueft: page.evaluate laeuft ueber CDP und umgeht die Seiten-CSP
  // grundsaetzlich (auch ohne jedes eval-Token) — ein eval()-Test im Browser beweist NICHTS.
  // Aussagekraeftig sind nur diese Textpruefung und die DOM-Injektion in verify-v22.mjs.
  const html = readFileSync('index.html','utf8');
  const csp = (html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)||[])[1]||'';
  const scriptSrc = (csp.match(/script-src ([^;]+)/)||[])[1]||'';
  ok(/connect-src 'none'/.test(csp), "connect-src 'none' steht unveraendert in der CSP");
  ok(/'wasm-unsafe-eval'/.test(scriptSrc), "script-src erlaubt 'wasm-unsafe-eval' (Argon2-WASM)");
  ok(!/(^|[^-])'unsafe-eval'/.test(scriptSrc), "script-src erlaubt KEIN allgemeines 'unsafe-eval'");
  ok(!/'unsafe-inline'/.test(scriptSrc), "script-src erlaubt KEIN 'unsafe-inline'");
  ok(/object-src 'none'/.test(csp) && /base-uri 'none'/.test(csp), "object-src und base-uri bleiben 'none'");
  ok(html.indexOf('vendor/hash-wasm/argon2.umd.min.js') < html.indexOf('src="app.js"'),
     'Argon2 wird vor app.js geladen');
  // Web-Version eingestellt (24.09.2026), Web-Rest seit v3.6.3 aus dem Repo: kein Service Worker, kein Manifest
  const {existsSync} = await import('node:fs');
  ok(!existsSync('sw.js') && !existsSync('manifest.webmanifest'), 'kein sw.js und kein manifest.webmanifest mehr im Repo');
  ok(!/rel="manifest"/.test(html), 'index.html verweist auf kein Web-Manifest');
  ok(!/serviceWorker\.register/.test(readFileSync('app.js','utf8')), 'app.js registriert keinen Service Worker');

  console.log('\n[10] Dateiformat AISV2 — ausgewertet wird die Sentinel-Region aus app.js selbst');
  // Kein Nachbau: die Region zwischen den VAULT-FORMAT-Sentinels wird direkt ausgefuehrt.
  // Eine Kopie wuerde mit der Zeit auseinanderlaufen, diese Region kann es nicht.
  const appSrc = readFileSync('app.js','utf8');
  const region = appSrc.split('/* === VAULT-FORMAT BEGIN === */')[1].split('/* === VAULT-FORMAT END === */')[0];
  ok(!!region && region.length>1500, 'Sentinel-Region gefunden (Marker nicht umbenennen!)');
  const V = new Function('enc','dec','bufToB64','b64ToBuf',
    region + '\nreturn {MAGIC,FILE_VER,KDF_DEFAULT,KDF_BOUNDS,MAX_FILE_BYTES,rand,b64Bytes,passBytes,kdfOk,aad,'
           + 'deriveKek,newDek,wrapDek,unwrapDek,bioKey,parseBioBlob,serializeBioBlob,bioWrapOk,encryptBody,decryptBody,'
           + 'serializeFile,parseFile,looksLegacy,MAX_ENTRIES,MAX_CSV_ROWS,parseCsv,csvKind,csvRowToEntry,sanitizeEntry,'
           + 'RATE_LINE_MAX,RATE_LIMITS,parseRateLine};')(enc,dec,bufToB64,b64ToBuf);
  const KDF_TEST={m:8192,t:1,p:1};                       // klein, damit die Suite schnell bleibt
  const mkKdf=()=>({...KDF_TEST, salt:V.rand(16)});
  const FIXPASS='fixture-passphrase-nicht-geheim';

  // --- Roundtrip ueber die echte Schluesselhierarchie ---
  const kdfA=mkKdf();
  const kekA=await V.deriveKek(V.passBytes('meine passphrase'), kdfA);
  const dekA=await V.newDek();
  const wrapA=await V.wrapDek(dekA, kekA, kdfA, 'wrap');
  const sessA=await V.unwrapDek(wrapA, kekA, kdfA, false, 'wrap');
  const bodyA=await V.encryptBody({hallo:'welt', n:42}, sessA, kdfA);
  const fileA=V.serializeFile(kdfA, wrapA, bodyA);
  const parsedA=V.parseFile(fileA);
  const kekA2=await V.deriveKek(V.passBytes('meine passphrase'), parsedA.kdf);
  const sessA2=await V.unwrapDek(parsedA.wrap, kekA2, parsedA.kdf, false, 'wrap');
  const backA=await V.decryptBody(parsedA.body, sessA2, parsedA.kdf);
  ok(backA.hallo==='welt' && backA.n===42, 'AISV2: schreiben, parsen, entschluesseln ist verlustfrei');
  ok(JSON.parse(fileA).magic==='AISV2' && JSON.parse(fileA).ver===1, 'Datei traegt magic AISV2 und ver 1');
  ok(JSON.parse(fileA).kdf.name==='argon2id' && !('iter' in JSON.parse(fileA)), 'Header nennt argon2id, kein PBKDF2-iter mehr');
  const thrown=async f=>{ try{ await f(); return null; }catch(e){ return e.message; } };
  ok(await thrown(async()=>{ const kekX=await V.deriveKek(V.passBytes('falsch'), parsedA.kdf);
      await V.unwrapDek(parsedA.wrap, kekX, parsedA.kdf, false, 'wrap'); }), 'falsche Passphrase oeffnet den Wrap-Slot nicht');

  // --- parseFile: Struktur und Grenzen VOR jeder KDF-Arbeit ---
  const mut=(f,fn)=>{ const o=JSON.parse(f); fn(o); return JSON.stringify(o); };
  ok(V.parseFile.length===1 && (await thrown(()=>V.parseFile(mut(fileA,o=>o.magic='AIPV1'))))==='format', 'fremdes magic -> format');
  ok((await thrown(()=>V.parseFile(mut(fileA,o=>o.ver=2))))==='newer', 'neuere Huellenversion -> newer (nicht "falsche Passphrase")');
  ok((await thrown(()=>V.parseFile(mut(fileA,o=>o.ver=0))))==='format', 'unsinnige Huellenversion -> format');
  ok((await thrown(()=>V.parseFile(mut(fileA,o=>o.kdf.name='scrypt'))))==='format', 'fremde KDF -> format');
  ok((await thrown(()=>V.parseFile(mut(fileA,o=>o.kdf.m=1))))==='kdfbounds', 'zu kleines m -> kdfbounds');
  ok((await thrown(()=>V.parseFile(mut(fileA,o=>o.kdf.m=999999))))==='kdfbounds', 'zu grosses m -> kdfbounds (kein Speicher-DoS beim Import)');
  ok((await thrown(()=>V.parseFile(mut(fileA,o=>{o.kdf.m=262144;o.kdf.t=16;}))))==='kdfbounds', 'Budget m*t begrenzt die Arbeit');
  ok((await thrown(()=>V.parseFile(mut(fileA,o=>o.kdf.salt=bufToB64(new Uint8Array(8))))))==='format', 'zu kurzer Salt -> format');
  ok((await thrown(()=>V.parseFile(mut(fileA,o=>o.wrap.ct=bufToB64(new Uint8Array(32))))))==='format', 'falsche Wrap-Laenge -> format');
  ok((await thrown(()=>V.parseFile(mut(fileA,o=>o.body.iv='!!nicht base64!!'))))==='format', 'kaputtes base64 -> format');
  ok((await thrown(()=>V.parseFile('x'.repeat(V.MAX_FILE_BYTES+1))))==='toolarge', 'uebergrosse Datei wird abgewiesen, bevor sie geparst wird');
  ok((await thrown(()=>V.parseFile('kein json')))==='format', 'Klartext-Muell -> format');

  // --- AAD: der Header ist mitauthentifiziert ---
  ok(await thrown(async()=>{ const bad=JSON.parse(fileA); bad.kdf.salt=bufToB64(V.rand(16));
      const p2=V.parseFile(JSON.stringify(bad));
      const kek2=await V.deriveKek(V.passBytes('meine passphrase'), p2.kdf);
      await V.unwrapDek(p2.wrap, kek2, p2.kdf, false, 'wrap'); }), 'vertauschter Salt im Header macht den Wrap-Slot unbrauchbar');
  ok(await thrown(async()=>{ const kdfB={...parsedA.kdf, t:2};
      await V.decryptBody(parsedA.body, sessA2, kdfB); }), 'veraenderte KDF-Parameter machen den Body unlesbar (AAD bindet den Header)');

  // --- Rollentrennung wrap | bio ---
  ok(await thrown(()=>V.unwrapDek(parsedA.wrap, kekA2, parsedA.kdf, false, 'bio')),
     'ein wrap-Slot laesst sich nicht als bio-Slot oeffnen');
  const secret=V.rand(32);
  const bk=await V.bioKey(secret);
  const dekX=await V.unwrapDek(wrapA, kekA, kdfA, true, 'wrap');     // der einzige extrahierbare Handle
  const bioWrap=await V.wrapDek(dekX, bk, kdfA, 'bio');
  ok(await thrown(()=>V.unwrapDek(bioWrap, bk, kdfA, false, 'wrap')), 'ein bio-Slot laesst sich nicht als wrap-Slot oeffnen');
  const bioBack=await V.unwrapDek(bioWrap, bk, kdfA, false, 'bio');
  const bodyBio=await V.encryptBody({x:1}, bioBack, kdfA);
  ok((await V.decryptBody(bodyBio, sessA, kdfA)).x===1, 'bio-Slot liefert denselben Datenschluessel');
  ok(await thrown(()=>V.bioKey(V.rand(16))), 'bioKey verlangt genau 32 Byte');

  // --- Der Sitzungs-DEK ist nicht extrahierbar: deshalb braucht Aktivieren die Passphrase ---
  ok(await thrown(()=>V.wrapDek(sessA, bk, kdfA, 'bio')),
     'ein nicht extrahierbarer Sitzungsschluessel laesst sich nicht erneut verpacken');

  // --- Bio-Blob-Serialisierung ---
  const blobStr=V.serializeBioBlob(bioWrap, wrapA.ct);
  const blobBack=V.parseBioBlob(blobStr);
  ok(blobBack && blobBack.w===bufToB64(wrapA.ct), 'Bio-Blob bindet den Passphrase-Wrap ueber w');
  ok(V.parseBioBlob('{"iv":"AAAA","ct":"AAAA","w":"AAAA"}')===null, 'Bio-Blob mit falschen Laengen wird verworfen');
  ok(V.parseBioBlob('x'.repeat(600))===null, 'uebergrosser Bio-Blob wird verworfen');
  ok(V.parseBioBlob(null)===null && V.parseBioBlob('kein json')===null, 'Muell im Bio-Slot wird verworfen');
  // --- v3.2 (Alien-Pass-Audit run-8 #1): Wrap-IV-Bindung `wi`, alter Blob ohne wi laeuft weiter ---
  const blobStr2=V.serializeBioBlob(bioWrap, wrapA.ct, wrapA.iv); const blobBack2=V.parseBioBlob(blobStr2);
  ok(blobBack2&&blobBack2.wi===bufToB64(wrapA.iv)&&blobBack2.w===bufToB64(wrapA.ct),'Blob v3.2 traegt auch die Wrap-IV (wi)');
  ok(blobBack&&blobBack.wi===null&&V.bioWrapOk(blobBack,wrapA),'Blob ohne wi (<= v3.1.1) gilt weiter: bioWrapOk prueft nur den Ciphertext');
  ok(V.bioWrapOk(blobBack2,wrapA),'bioWrapOk: unveraenderter Wrap passt');
  { const iv2=new Uint8Array(wrapA.iv); iv2[0]^=1; ok(!V.bioWrapOk(blobBack2,{iv:iv2,ct:wrapA.ct}),'bioWrapOk: gekippte IV -> Mismatch (vorher unbemerkt)'); ok(V.bioWrapOk(blobBack,{iv:iv2,ct:wrapA.ct}),'alter Blob ohne wi kann die IV nicht pruefen (dokumentierter Uebergang)'); }
  { const ct2=new Uint8Array(wrapA.ct); ct2[5]^=1; ok(!V.bioWrapOk(blobBack2,{iv:wrapA.iv,ct:ct2})&&!V.bioWrapOk(blobBack,{iv:wrapA.iv,ct:ct2}),'bioWrapOk: gekippter Ciphertext -> Mismatch, alt und neu'); }
  ok(V.parseBioBlob(JSON.stringify({iv:bufToB64(bioWrap.iv),ct:bufToB64(bioWrap.ct),w:bufToB64(wrapA.ct),wi:'AAAA'}))===null,'parseBioBlob: wi mit falscher Laenge -> null');
  { let badWi=false; try{ V.serializeBioBlob(bioWrap, wrapA.ct, V.rand(11)); badWi=true; }catch(e){ ok(e.message==='bioblob','serializeBioBlob verlangt 12-Byte-IV'); } ok(!badWi,'falsche IV-Laenge wirft'); }
  ok(!V.bioWrapOk(null,wrapA)&&!V.bioWrapOk(blobBack2,null),'bioWrapOk: ohne Blob oder ohne Wrap nie true');

  // --- NFKC: gleich getippte Passphrase ergibt denselben Schluessel ---
  ok(bufToB64(V.passBytes('Käse'))===bufToB64(V.passBytes('Ka\u0308se')), 'Passphrasen werden NFKC-normalisiert');

  // --- Eingecheckte Fixtures: beide Lesepfade bleiben fuer alle Zukunft nachweisbar ---
  const fixV2=readFileSync('test-fixtures/aisv2-known.json','utf8');
  const pf=V.parseFile(fixV2);
  const kekF=await V.deriveKek(V.passBytes(FIXPASS), pf.kdf);
  const dekF=await V.unwrapDek(pf.wrap, kekF, pf.kdf, false, 'wrap');
  const vaultF=await V.decryptBody(pf.body, dekF, pf.kdf);
  ok(vaultF.entries.length===2 && vaultF.entries[0].id==='a1b2c3d4', 'eingecheckte AISV2-Fixture ist weiterhin lesbar');
  ok(vaultF.priceHistory[0].d==='2025-06-01', 'Preisstaende ueberleben den Fixture-Roundtrip');

  const fixV1raw=readFileSync('test-fixtures/legacy-aisv1.json','utf8');
  const fixV1=JSON.parse(fixV1raw);
  ok(V.looksLegacy(fixV1), 'Alt-Blob wird als Alt-Format erkannt');
  ok((await thrown(()=>V.parseFile(fixV1raw)))==='format', 'parseFile weist den Alt-Blob ab — die Legacy-Weiche muss ihn fangen');
  const kLeg=await deriveKey(FIXPASS, new Uint8Array(b64ToBuf(fixV1.salt)));
  const vaultLeg=await decryptBlob(fixV1, kLeg);
  ok(vaultLeg.entries.length===2 && vaultLeg.entries[1].type==='gold',
     'eingecheckte AISV1-Fixture ist mit dem Alt-Lesepfad weiterhin lesbar (NIE entfernen)');

  console.log('\n[11] CSV-Fuzz: zufällige Dateien durch parseCsv/csvKind/csvRowToEntry der Sentinel-Region — kein Wurf, jede Buchung sanitizer-stabil, Datum und Beträge gültig, Deckel greift');
  { // Deterministisch (LCG-Seed), damit ein Fehlschlag reproduzierbar bleibt (Vorlage Alien Pass roundtrip [26]). Alphabet: Anführungszeichen,
    // Trenner, Zeilenumbrüche im Feld, NUL, BOM, Nullbreite, Formel-Präfixe, kaputte Zahlen (1e309, NaN, Komma, Hex) und kaputte Daten.
    let seed=20260928; const rnd=()=>{ seed=(seed*1103515245+12345)&0x7fffffff; return seed/0x7fffffff; }; const pick=a=>a[Math.floor(rnd()*a.length)];
    const NUL=String.fromCharCode(0);
    const A=['a','Bisq','"',',',';','\n','\r','\r\n',NUL,'\uFEFF','\u200b','=','+','@','-','🙂','\\',' ','ja','nein','kyc','no_kyc','TRUE','1','0','x'.repeat(260)];
    const DATES=['2024-03-01','2025-02-28','2024-02-29','2025-02-29','2025-02-30','2024-13-40','0000-00-00','9999-99-99','2024-3-1',' 2024-03-01 ','2024-03-01T00:00','','"2024-03-01"'];
    const NUMS=['0.0421','2500','0','-1','1e309','-1e309','1e-400','5e-9','NaN','Infinity','1,5','0x10','.5','  7','12abc','','99999999999999999999'];
    const H=['date,btc_amount,eur_amount,note,kyc','date,btc_amount,eur_amount,note,no_kyc','Date , BTC_Amount,EUR_AMOUNT,note,KYC','\uFEFFdate,btc_amount,eur_amount,note,kyc',
      'date,btc_amount,eur_amount','date,eur_amount,btc_amount,note,kyc','btc_amount,date,eur_amount,note,no_kyc','name,url,username,password,note'];
    const fld=()=>{ let s=''; const n=Math.floor(rnd()*6); for(let i=0;i<n;i++) s+=pick(A); return s; };
    const q=v=>rnd()<0.25?'"'+String(v).replace(/"/g,'""')+'"':v;
    const validDay=d=>{ const t=Date.parse(d+'T12:00:00Z'); return /^\d{4}-\d{2}-\d{2}$/.test(d)&&isFinite(t)&&new Date(t).toISOString().slice(0,10)===d; };
    let files=0, rows=0, live=0, unknown=0, capped=0, err=null; const t0=Date.now();
    for(let r=0;r<20000&&!err;r++){
      let text=(rnd()<0.1?'\uFEFF':'')+(rnd()<0.5?H[Math.floor(rnd()*2)]:pick(H))+(rnd()<0.2?'\r\n':'\n'); const n=Math.floor(rnd()*12);
      for(let i=0;i<n;i++){ const f=[q(rnd()<0.8?pick(DATES):fld()),q(rnd()<0.8?pick(NUMS):fld()),q(rnd()<0.8?pick(NUMS):fld()),q(fld()),q(rnd()<0.7?pick(['ja','nein','kyc','no_kyc','TRUE','1','']):fld())];
        f.length=Math.max(0,5+Math.floor(rnd()*3)-2); text+=f.join(rnd()<0.1?';':',')+(rnd()<0.9?(rnd()<0.2?'\r\n':'\n'):''); }
      if(rnd()<0.05) text=text.slice(0,Math.floor(rnd()*text.length));             // abgeschnittene Datei
      const cap=rnd()<0.2?1+Math.floor(rnd()*4):V.MAX_CSV_ROWS; files++;
      try{ let p; try{ p=V.parseCsv(text,cap); }catch(x){ if(x.message==='toomany'&&cap<V.MAX_CSV_ROWS){ capped++; continue; } throw x; }
        if(p.length>cap+1) throw new Error('Zeilen-Deckel '+cap+' nicht gegriffen: '+p.length+' Zeilen');
        if(p.length<2) continue; const dir=V.csvKind(p[0]); if(!dir){ unknown++; continue; }
        for(const row of p.slice(1)){ const e=V.csvRowToEntry(dir,row,'0123456789abcdef'); rows++; if(!e) continue; live++;
          if(JSON.stringify(V.sanitizeEntry(e))!==JSON.stringify(e)) throw new Error('nicht sanitizer-stabil: '+JSON.stringify(e).slice(0,160));
          if(!validDay(e.date)) throw new Error('ungültiges Datum: '+JSON.stringify(e.date));
          if(!(Number.isFinite(e.btc)&&e.btc>0)) throw new Error('BTC-Menge: '+e.btc);
          if(!(Number.isFinite(e.eur)&&e.eur>=0)) throw new Error('EUR-Betrag: '+e.eur);
          if(e.type!=='btc'||e.dir!==dir||e.cur!=='EUR'||e.note!=='') throw new Error('Grundfelder: '+JSON.stringify(e).slice(0,160));
          if(dir==='buy'?(typeof e.kyc!=='boolean'||'noKyc' in e):(typeof e.noKyc!=='boolean'||'kyc' in e)) throw new Error('KYC-Flag: '+JSON.stringify(e).slice(0,160)); } }
      catch(x){ err=x.message+' | '+JSON.stringify(text).slice(0,200); }
    }
    ok(!err,files+' zufällige Dateien, '+rows+' Zeilen ('+live+' Buchungen, '+unknown+' fremde Kopfzeilen, '+capped+' am Deckel) ohne Wurf, jede Buchung sanitizer-stabil und gültig'+(err?' — '+err:''));
    ok(rows>60000&&live>2500&&capped>2000&&Date.now()-t0<10000,'Fuzz erreicht genug Zeilen, Buchungen und Deckel-Treffer in unter 10 s ('+(Date.now()-t0)+' ms)');
  }
  { const t1=Date.now(); const p=V.parseCsv('date,btc_amount\n"'+'x'.repeat(5*1024*1024),V.MAX_CSV_ROWS); ok(p.length===2&&p[1][0].length===5*1024*1024&&Date.now()-t1<3000,'offenes Anführungszeichen über 5 MB: eine Zeile, linear ('+(Date.now()-t1)+' ms)'); }
  { const big='a,b\n'.repeat(1000); let thrownCap=null; try{ V.parseCsv(big,10); }catch(x){ thrownCap=x.message; }
    ok(thrownCap==='toomany'&&V.parseCsv(big).length===1000&&V.parseCsv(big,1000).length===1000,'parseCsv: Deckel wirft bei maxRows+1 Zeilen, ohne/mit passendem Deckel unverändert'); }
  { const B=(d,b,e,s,f)=>V.csvRowToEntry('buy',[d,b,e,s||'',f||''],'00ff');
    ok(B('2025-02-30','0.1','100')===null&&B('2024-13-40','0.1','100')===null&&B('0000-00-00','0.1','100')===null,'CSV: Datum mit passender Form, das es nicht gibt → Zeile unbrauchbar');
    ok(B('2024-02-29','0.1','100').date==='2024-02-29','CSV: Schalttag bleibt gültig');
    ok(B('2024-03-01','1e309','100')===null&&B('2024-03-01','0.1','1e309')===null&&B('2024-03-01','Infinity','100')===null,'CSV: unendliche Menge oder unendlicher Betrag → Zeile unbrauchbar (JSON machte daraus null)');
    ok(B('2024-03-01','0.1','100','x'.repeat(300)).source.length===200,'CSV: Quelle wie im Sanitizer auf 200 Zeichen gekappt');
    { const norm=f=>f.toString().replace(/\/\/[^\n]*/g,'').replace(/\s+/g,'');
      ok(norm(sanitizeEntry)===norm(V.sanitizeEntry),'Kopie von sanitizeEntry oben im Test (für [6]/[7]) gleicht der Region — driftet sie, fällt dieser Check'); }
    ok(B('2024-03-01','0.1','100','Bisq','ja').kyc===true&&V.csvRowToEntry('sell',['2024-03-01','0.1','100','','no_kyc'],'00ff').noKyc===true,'CSV: KYC-Flags unverändert'); }

  console.log('\n[12] Kurszeile aus Mission Control (v3.9): parseRateLine der Sentinel-Region — streng, Grenzen, Fuzz');
  { const P=V.parseRateLine, H='ALIEN-KURSE/1 t=2026-10-08T12:32Z ';
    const KEY=i=>{ let k=''; i+=1; while(i>0){ k=String.fromCharCode(97+(i-1)%26)+k; i=Math.floor((i-1)/26); } return 'z'+k; };   // eindeutige unbekannte Schlüssel
    const FILL=n=>Array.from({length:n},(_,i)=>KEY(i)+'=1').join(' ');
    const r=P(H+'btc=58123.45 gold=2312.10 silver=27.85 usdeur=0.8554');
    ok(r.ok&&r.t===Date.UTC(2026,9,8,12,32)&&r.btc===58123.45&&r.gold===2312.1&&r.silver===27.85&&r.usdeur===0.8554,'volle Zeile: alle Werte, t in UTC');
    { const q=P(H+'btc=60000'); ok(q.ok&&q.btc===60000&&q.gold===null&&q.silver===null&&q.usdeur===null,'Teilzeile (nur BTC): fehlende Werte null'); }
    ok(P('  '+H.replace(' t=','\t t=')+'  gold=2000   silver=25 ').ok,'Leerraum/Tab vorn, hinten und dazwischen toleriert');
    ok(P(H+'btc=60000 chfeur=1.0712 src=mc').ok,'unbekannte Schlüssel werden übergangen (vorwärtskompatibel)');
    ok(P(H+'btc=60000 constructor=1 tostring=2').ok&&!P(H+'btc=60000 __proto__=1').ok,'Objekt-Schlüsselnamen harmlos, __proto__ kein gültiges Token');
    const inv=[['ohne t','ALIEN-KURSE/1 btc=60000'],['nur t',H.trim()],['nur Präfix','ALIEN-KURSE/1'],['nur usdeur',H+'usdeur=0.85'],
      ['Komma',H+'btc=58123,45'],['negativ',H+'btc=-60000'],['Exponent',H+'btc=6e4'],['.5',H+'silver=.5'],['5.',H+'silver=5.'],['+',H+'btc=+60000'],
      ['NaN',H+'btc=NaN'],['Infinity',H+'btc=Infinity'],['Hex',H+'btc=0x10'],['9 Nachkommastellen',H+'silver=25.123456789'],['10 Stellen',H+'btc=1000000000'],
      ['doppelt btc',H+'btc=60000 btc=61000'],['doppelt t',H+'t=2026-10-08T12:33Z btc=60000'],['Großbuchstaben-Schlüssel',H+'BTC=60000'],['ohne =',H+'btc 60000'],
      ['leerer Wert',H+'btc='],['30. Februar','ALIEN-KURSE/1 t=2026-02-30T12:00Z btc=60000'],['24:00','ALIEN-KURSE/1 t=2026-10-08T24:00Z btc=60000'],
      ['Minute 60','ALIEN-KURSE/1 t=2026-10-08T12:60Z btc=60000'],['t ohne Z','ALIEN-KURSE/1 t=2026-10-08T12:32 btc=60000'],['Sekunde 60','ALIEN-KURSE/1 t=2026-10-08T12:32:60Z btc=60000'],['Sekunden einstellig','ALIEN-KURSE/1 t=2026-10-08T12:32:5Z btc=60000'],
      ['Präfix klein','alien-kurse/1 t=2026-10-08T12:32Z btc=60000'],['Text davor','Kurse: '+H+'btc=60000'],['/1x','ALIEN-KURSE/1x t=2026-10-08T12:32Z btc=60000'],
      ['/0','ALIEN-KURSE/0 t=2026-10-08T12:32Z btc=60000'],['/01','ALIEN-KURSE/01 t=2026-10-08T12:32Z btc=60000'],['HTML',H+'btc=<img/src=x>'],
      ['NUL',H+'btc=60000'+String.fromCharCode(0)],['Zeilen ohne Umbruch verklebt',H+'btc=60000gold=2000'],['über 400 Zeichen',H+'btc=60000 '+FILL(100)],
      ['leer',''],['null',null],['Zahl',42],['Objekt',{}]];
    const badInv=inv.filter(([,l])=>{ const q=P(l); return q.ok||q.err!=='invalid'; }).map(([n])=>n);
    ok(!badInv.length,inv.length+' kaputte Zeilen → invalid'+(badInv.length?' — durchgerutscht: '+badInv.join(', '):''));
    const rng=[['BTC 0',H+'btc=0'],['BTC 99',H+'btc=99.99'],['BTC über 100 Mio.',H+'btc=100000001'],['Gold 49',H+'gold=49.99'],['Gold über 100.000',H+'gold=100000.01'],
      ['Silber 0,4',H+'silver=0.4'],['Silber über 10.000',H+'silver=10000.5'],['usdeur 20',H+'btc=60000 usdeur=20'],['usdeur 0,05',H+'btc=60000 usdeur=0.05'],['ein Ausreißer kippt alles',H+'btc=60000 gold=2000 silver=99999']];
    const badRng=rng.filter(([,l])=>P(l).err!=='range').map(([n])=>n);
    ok(!badRng.length,rng.length+' Werte außerhalb der Grenzen → range, nichts teilweise übernommen'+(badRng.length?' — '+badRng.join(', '):''));
    ok(P(H+'btc=100 gold=50 silver=0.5 usdeur=0.1').ok&&P(H+'btc=100000000 gold=100000 silver=10000 usdeur=10').ok,'Grenzwerte selbst sind gültig');
    { const q=P('ALIEN-KURSE/1 t=2026-10-08T12:32:59Z btc=60000'); ok(q.ok&&q.t===Date.UTC(2026,9,8,12,32),'t mit Sekunden (date -u +%FT%TZ) wird angenommen, gelesen bis zur Minute'); }
    ok(P(H+'btc=60000 silver=0.4').key==='silver'&&P(H+'usdeur=20 btc=60000').key==='usdeur','range nennt den Schlüssel (für die Meldung)');
    ok(P('ALIEN-KURSE/2 t=2026-10-08T12:32Z btc=60000').err==='newer'&&P('ALIEN-KURSE/10 x=1').err==='newer','neuere Formatversion → newer (eigene Meldung)');
    ok(P(H+'btc=12345678.12345678').btc===12345678.12345678,'8 Nachkommastellen werden gelesen');
    { let l=H+'btc=60000'; for(let i=0;;i++){ const nx=l+' '+KEY(i)+'=1'; if(nx.length>400) break; l=nx; }
      ok(V.RATE_LINE_MAX===400&&l.length>=395&&P(l).ok&&!P(l+' zzzzz=1').ok,'Längendeckel: '+l.length+' Zeichen gültig, darüber invalid'); }
    ok(!P(H+'btc=60000 foo=1 foo=2').ok,'auch ein doppelter unbekannter Schlüssel verwirft die Zeile');
    // Fuzz: deterministisch (LCG). Je Runde eine gültige Zeile aus Zufallszahlen (manchmal knapp außerhalb der Grenzen),
    // dann 0–3 Mutationen (Zeichen ersetzen/einfügen/löschen, Token doppeln/vertauschen, Fremdtoken, Umbruch, Füllung).
    // Zusicherung: kein Wurf, ok nur mit t und mindestens einem Preis, jeder Wert endlich und in den Grenzen, nie über 400 Zeichen.
    let seed=20261009; const rnd=()=>{ seed=(seed*1103515245+12345)&0x7fffffff; return seed/0x7fffffff; }; const pick=a=>a[Math.floor(rnd()*a.length)];
    const NUL=String.fromCharCode(0), JUNK=['=',' ','\t','\n',',','.','-','+','e','E','Z','T',':','/',NUL,' ','​','🙂','<','>','"','0','9'];
    const num=k=>{ const [lo,hi]=V.RATE_LIMITS[k]; const v=rnd()<0.15?(rnd()<0.5?lo*(0.5+rnd()*0.49):hi*(1.01+rnd())):lo+rnd()*(hi-lo); return v.toFixed(Math.floor(rnd()*9)); };
    const day=()=>{ const y=2000+Math.floor(rnd()*40), m=1+Math.floor(rnd()*12), d=1+Math.floor(rnd()*31), hh=Math.floor(rnd()*25), mm=Math.floor(rnd()*61);
      const z=n=>String(n).padStart(2,'0'); return y+'-'+z(m)+'-'+z(d)+'T'+z(hh)+':'+z(mm)+'Z'; };
    let n=0, oks=0, rngs=0, err=null; const t0=Date.now();
    for(let i=0;i<20000&&!err;i++){
      const toks=['t='+day()]; for(const k of ['btc','gold','silver','usdeur']) if(rnd()<0.6) toks.push(k+'='+num(k));
      if(rnd()<0.2) toks.push('chfeur='+(rnd()*2).toFixed(4));
      for(let j=toks.length-1;j>0;j--){ const r=Math.floor(rnd()*(j+1)); [toks[j],toks[r]]=[toks[r],toks[j]]; }
      let line='ALIEN-KURSE/1 '+toks.join(' ');
      const muts=Math.floor(rnd()*4);
      for(let m=0;m<muts;m++){ const a=Math.floor(rnd()*(line.length+1)), c=rnd();
        if(c<0.3) line=line.slice(0,a)+pick(JUNK)+line.slice(a+1);
        else if(c<0.5) line=line.slice(0,a)+pick(JUNK)+line.slice(a);
        else if(c<0.65) line=line.slice(0,a)+line.slice(a+1);
        else if(c<0.75) line+=' '+pick(toks);
        else if(c<0.85) line=line.replace('ALIEN-KURSE/1',pick(['ALIEN-KURSE/2','ALIEN-KURSE/','alien-kurse/1','ALIEN-KURSE/1 ALIEN-KURSE/1']));
        else if(c<0.95) line+=' '+FILL(Math.floor(rnd()*120));
        else line=pick([' ','\n','\t'])+line+pick([' ','\n','']); }
      n++;
      try{ const q=P(line);
        if(!q||typeof q!=='object') throw new Error('kein Objekt');
        if(!q.ok){ if(['invalid','newer','range'].indexOf(q.err)<0) throw new Error('err '+q.err); if(q.err==='range') rngs++; continue; }
        oks++;
        if(!Number.isFinite(q.t)) throw new Error('t');
        if(q.btc==null&&q.gold==null&&q.silver==null) throw new Error('ok ohne Preis');
        for(const kk of ['btc','gold','silver','usdeur']){ const v=q[kk]; if(v!==null&&!(Number.isFinite(v)&&v>=V.RATE_LIMITS[kk][0]&&v<=V.RATE_LIMITS[kk][1])) throw new Error(kk+'='+v); }
        if(line.trim().length>400) throw new Error('über 400 Zeichen akzeptiert');
        if(muts===0){ const t=line.match(/t=(\S+)/)[1]; if(q.t!==Date.parse(t.slice(0,16)+':00Z')) throw new Error('t falsch'); }
      }catch(x){ err=x.message+' | '+JSON.stringify(line).slice(0,200); }
    }
    ok(!err,n+' zufällige Zeilen ('+oks+' gültig, '+rngs+' außerhalb der Grenzen) ohne Wurf, jede gültige mit t, Preis und in den Grenzen'+(err?' — '+err:''));
    ok(oks>2000&&rngs>500&&Date.now()-t0<5000,'Fuzz trifft genug gültige und Grenz-Zeilen in unter 5 s ('+(Date.now()-t0)+' ms)');
    // Gleichlauf mit Mission Control: deren buildTresorLine-Ausgabe (gemockte Kurse, verify-mc) muss hier gültig sein
    ok(P('ALIEN-KURSE/1 t=2026-10-08T21:57Z btc=60000.50 gold=3421.60 silver=41.06 usdeur=0.8554').ok&&P('ALIEN-KURSE/1 t=2026-10-08T21:57Z btc=60000.50').ok,'Zeilen aus Mission Control (beide Formen) werden gelesen');
  }

  console.log(`\n=== Ergebnis: ${pass} OK, ${fail} Fehler ===`);
  process.exit(fail?1:0);
}
main().catch(e=>{console.error('CRASH',e);process.exit(2);});
