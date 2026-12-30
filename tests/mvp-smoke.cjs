// Run from repository root: node tests/mvp-smoke.cjs
// Requires Playwright installed locally and Microsoft Edge.
// Uses a fresh browser context and synthetic records only.
const fs=require('node:fs'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const allowed=['index.html','sw.js','manifest.webmanifest','icons/wheel-v2-192.png','icons/wheel-v2-512.png','icons/wheel-v2-180.png','icons/wheel-v2-48.png'];
const server=http.createServer((req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname;
  const file=pathname.startsWith('/feelpath/')?(pathname.slice(10)||'index.html'):'';
  if(!allowed.includes(file)){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript; charset=utf-8':file.endsWith('.png')?'image/png':file.endsWith('.webmanifest')?'application/manifest+json':'text/html; charset=utf-8');
  res.end(fs.readFileSync(file));
});
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  let browser;
  try {
    browser=await chromium.launch({channel:'msedge',headless:true});
    const ctx=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',acceptDownloads:true});
    const page=await ctx.newPage(),errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    page.on('dialog',d=>d.accept());
    const base='http://127.0.0.1:'+server.address().port+'/feelpath/';
    const btn=id=>page.locator('#'+id).click();
    const pick=async name=>{if(await page.locator('#listView').isVisible()){await page.locator('#choices button').filter({has:page.locator('strong',{hasText:new RegExp('^'+name+'$')})}).click();return}
      const sector=page.locator('#wheel path[role=button]').and(page.locator('#wheel').getByRole('button',{name,exact:true}));await sector.scrollIntoViewIfNeeded();const point=await sector.evaluate(el=>{const [x,y]=el.getAttribute('data-hit').split(',').map(Number);const p=new DOMPoint(x,y).matrixTransform(el.ownerSVGElement.getScreenCTM());return {x:p.x,y:p.y}});await page.mouse.click(point.x,point.y);};
    const text=id=>page.locator('#'+id).innerText();
    const rows=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('feelpath.entries.v1')||'[]'));
    const draft=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('alexithymia.draft.v1')||'null'));
    await page.goto(base);await page.waitForFunction(()=>navigator.serviceWorker.controller);
    assert.equal(await text('question'),'Como se sente?');assert(await page.locator('#wheelView').isVisible());assert(!(await page.locator('#listView').isVisible()));assert.equal(await text('viewToggle'),'Ver lista');await btn('viewToggle');assert(await page.locator('#listView').isVisible());assert(!(await page.locator('#wheelView').isVisible()));await btn('viewToggle');
    const coverage=await page.evaluate(()=>{
      let nodes=0;
      function scan(list){for(const n of list){nodes++;if(!EN[n.name]||!EN[n.desc]||!EXPRESSIONS[n.name]||!EXPLANATIONS[n.name])throw Error('Missing emotional content: '+n.name);for(const lang of ['pt','en'])if(EXPRESSIONS[n.name][lang].length!==3||!EXPLANATIONS[n.name][lang])throw Error('Incomplete localized content: '+n.name);if(n.children)scan(n.children)}}
      scan(emotions);return nodes;
    });
    assert.equal(coverage,73);assert.equal(await page.evaluate(()=>Object.keys(FEELING_ACTIONS).length),73);
    assert(await page.evaluate(()=>{let ok=true;function walk(ns){for(const n of ns){const a=FEELING_ACTIONS[n.name];ok&&=!!(a?.pt&&a?.en&&ACTION_SOURCES[a.source]?.[1]);if(n.children)walk(n.children)}}walk(emotions);return ok}));
    await pick('Raiva');assert(await page.evaluate(()=>svg.viewBox.baseVal.width<540));await pick('Frustração');assert(await page.evaluate(()=>svg.viewBox.baseVal.width<540));await pick('Decepção');
    const original=await draft();assert(original.recordDate);
    await btn('yesOther');await pick('Dor');await pick('Pontada');await pick('Olhos');
    await btn('yesOther');await pick('Tensão');
    await ctx.setOffline(true);await page.reload();
    assert(await page.locator('#recover').isVisible());
    await btn('resumeDraft');await pick('Pressão ou aperto');await pick('Mandíbula');await btn('save');
    assert(await page.locator('#done').isVisible());assert.equal(await draft(),null);
    assert.equal(await text('emotionExplanationTitle'),'Entendendo: Decepção');assert(await page.locator('#actionSuggestion').isVisible());assert.match(await text('actionText'),/pequeno passo/);assert.match(await page.locator('#actionSource').getAttribute('href'),/nhs.uk/);
    assert.equal(await page.locator('#expressionExamples .expression-card').count(),3);
    const first=(await rows())[0];
    assert.equal(first.id,original.id);assert.equal(first.date,original.recordDate);
    assert.equal(first.bodySensations.length,2);
    await btn('navSettings');await btn('langEN');await btn('settingsBack');
    assert.equal(await text('emotionExplanationTitle'),'Understanding: Disappointment');assert.match(await text('actionText'),/small step/);
    assert.deepEqual(await rows(),[first]);
    await btn('another');await btn('bodyTab');await pick('Pain');await pick('Sharp pain');await pick('Eyes');await btn('addEmotion');await pick('About me');await pick('Guilt');await pick('Remorse');await btn('save');
    assert.equal((await rows()).length,2);
    await btn('another');await btn('unsure');
    const chooseMoment=label=>page.locator('#momentChoices button').getByText(label,{exact:true}).click();
    assert.equal(await page.locator('#momentChoices button').count(),5);
    await chooseMoment('Neutral, nothing in particular');
    await page.reload();await btn('resumeDraft');
    assert.equal(await text('momentTitle'),'Does any fit?');
    assert(await page.locator('#momentChoices').getByRole('button',{name:/^Boredom\b/}).isVisible());
    await chooseMoment('Physical sensations');
    assert.equal(await text('momentTitle'),'Feel anything in your body?');
    await chooseMoment('No');
    assert.equal(await text('emotionExplanationTitle'),'Neutral, nothing in particular');
    const neutral=(await rows())[0];assert.equal(neutral.type,'moment');assert.equal(neutral.moment,'neutral');assert.equal(neutral.bodyStatus,'none');assert.equal(neutral.emotion,'');assert.equal(neutral.path.length,0);
    await btn('another');await btn('unsure');await chooseMoment('I can’t tell');await chooseMoment('Physical sensations');await chooseMoment('Yes');
    await pick('Pain');await pick('Sharp pain');await pick('Eyes');await btn('save');
    const unclear=(await rows())[0];assert.equal(unclear.type,'moment');assert.equal(unclear.moment,'unclear');assert.equal(unclear.bodySensations.length,1);
    await btn('another');await btn('unsure');await chooseMoment('I feel empty');await chooseMoment('Physical sensations');await chooseMoment('Not sure');
    assert.equal((await rows())[0].bodyStatus,'unclear');
    await btn('another');await btn('unsure');await chooseMoment('Neutral, nothing in particular');await chooseMoment('Boredom');
    assert.equal(await text('selected'),'Boredom');await btn('save');
    const bored=(await rows())[0];assert.equal(bored.type,'emotion');assert.equal(bored.emotion,'Tédio');assert.deepEqual(bored.path,['Tédio']);assert(!Object.hasOwn(bored,'moment'));assert.equal(await text('emotionExplanationTitle'),'Understanding: Boredom');
    await btn('another');await btn('unsure');await chooseMoment('Pleasant');await chooseMoment('Emotion wheel');await pick('Joy');await pick('Connection');await pick('Gratitude');await btn('save');
    assert.equal((await rows())[0].emotion,'Gratidão');
    await btn('another');await btn('unsure');await chooseMoment('Unpleasant');await chooseMoment('Save moment only');
    assert.equal((await rows())[0].type,'moment');assert.equal((await rows())[0].bodyStatus,'notChecked');
    await btn('another');await btn('navSettings');await btn('openRecords');
    assert.equal(await page.locator('#entries .entry').count(),8);
    assert.match(await text('entries'),/Disappointment/);
    await btn('recordsBack');await btn('toggleStats');await btn('openStats');
    assert.match(await text('statContent'),/4 emotion check-ins/);assert.match(await text('statContent'),/Moments without a named emotion/);await btn('statBody');
    assert.match(await text('statContent'),/4 recorded sensations/);
    await btn('statsBack');
    const pending=page.waitForEvent('download');await btn('exportBackup');
    const dl=await pending;const backup=JSON.parse(fs.readFileSync(await dl.path(),'utf8'));
    assert.equal(backup.records.length,8);assert.deepEqual(backup.records,await rows());
    const choose=page.waitForEvent('filechooser');await btn('importBackup');const chooser=await choose;
    await chooser.setFiles({name:'synthetic-backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))});
    await page.waitForFunction(()=>document.getElementById('backupStatus').textContent.includes('No new records'));
    assert.equal((await rows()).length,8);
    // Adaptive physical location: 3 breathing patterns skip location; named sites are prefilled.
    await btn('settingsBack');await btn('bodyTab');
    const startBody=async()=>{await btn('another');await btn('bodyTab')};
    const saveBody=async()=>{await btn('save');assert(await page.locator('#done').isVisible());return (await rows())[0].bodySensations[0]};
    const breathing=await page.evaluate(()=>bodies.find(n=>n.name==='Respiração').children.map(n=>({pt:n.name,en:EN[n.name]})));
    for(let i=0;i<breathing.length;i++){
      if(i)await startBody();
      await pick('Breathing');await pick(breathing[i].en);
      assert(await page.locator('#confirm').isVisible());assert(!(await page.locator('#explore').isVisible()));
      if(i===0){await btn('edit');assert(await page.locator('#explore').isVisible());assert.equal(await text('crumb'),'Breathing');await pick(breathing[i].en);await page.reload();await btn('resumeDraft');assert(await page.locator('#confirm').isVisible())}
      const b=await saveBody();assert.deepEqual(b.path,['Respiração',breathing[i].pt]);
    }
    const fixed=await page.evaluate(()=>[['Tensão','Mandíbula tensa','Mandíbula'],['Outras','Estômago embrulhado','Abdômen']].map(p=>({pt:p,en:p.map(n=>EN[n])})));
    for(const t of fixed){await startBody();await pick(t.en[0]);await pick(t.en[1]);assert(await page.locator('#confirm').isVisible());assert.match(await text('summaryPath'),new RegExp(t.en[2]));assert.deepEqual((await saveBody()).path,t.pt)}
    await startBody();await btn('navSettings');await btn('langPT');await btn('settingsBack');await pick('Dor');await pick('Pontada');assert.equal(await text('question'),'Onde?');await pick('Olhos');assert.deepEqual((await saveBody()).path,['Dor','Pontada','Olhos']);
    await startBody();await pick('Energia');await pick('Cansaço');assert(await page.locator('#confirm').isVisible());assert.deepEqual((await saveBody()).path,['Energia','Cansaço']);
    await startBody();await pick('Movimento');await pick('Formigamento');assert.equal(await text('question'),'Onde?');await btn('stop');assert.deepEqual((await rows())[0].bodySensations[0].path,['Movimento','Formigamento']);
    await startBody();await pick('Energia');await pick('Leveza');assert(await page.locator('#confirm').isVisible());assert.match(await text('summaryPath'),/Leveza/);
    await btn('yesOther');await pick('Energia');await pick('Cansaço');assert(await page.locator('#confirm').isVisible());await btn('save');
    assert.deepEqual((await rows())[0].bodySensations.map(b=>b.path),[['Energia','Leveza'],['Energia','Cansaço']]);
    await startBody();await btn('navSettings');await btn('langEN');await btn('settingsBack');await btn('careShortcut');await page.locator('#careChoices button').getByText('Sleep',{exact:true}).click();assert.equal((await rows())[0].careNeed,'sleep');assert.match(await text('actionText'),/Do not drive while sleepy/);
    assert.equal((await rows()).length,18);
    const rules=await page.evaluate(()=>bodyWheel.flatMap(n=>n.children.map(c=>({root:n.name,name:c.name,rule:BODY_LOCATION[c.name]}))));
    assert.equal(rules.length,25);assert(rules.every(r=>r.rule));
    const expectedSkip=['Cansaço','Leveza','Peso no corpo','Inquietação','Respiração rápida','Respiração lenta','Respiração habitual','Coração acelerado','Tontura'];
    assert.deepEqual(rules.filter(r=>r.rule==='skip').map(r=>r.name),expectedSkip);
    // Exercise every body leaf in the actual UI, without saving additional entries.
    await startBody();await btn('navSettings');await btn('langPT');await btn('settingsBack');
    for(const r of rules){await page.evaluate(()=>start('body'));await pick(r.root);await pick(r.name);if(r.rule==='ask'){assert.equal(await text('question'),'Onde?');assert(await page.locator('#explore').isVisible())}else{assert(await page.locator('#confirm').isVisible());if(r.rule!=='skip')assert((await text('summaryPath')).includes(r.rule));}}
    await page.evaluate(()=>start('emotion'));await btn('unsure');await chooseMoment('Neutro, nada em especial');assert((await page.locator('#momentChoices .moment-suggestion').first().innerText()).includes('Calma'));assert(await page.locator('#momentChoices .moment-suggestion small').count()>=3);
    await page.evaluate(()=>start('body'));await btn('unsure');assert.equal(await text('selected'),'Sensação indefinida');await btn('save');
    const uncertain=(await rows())[0];assert.equal(uncertain.bodySensations[0].path.length,0);assert(uncertain.bodySensations[0].uncertain);
    await btn('another');await btn('navSettings');await btn('openStats');await btn('statBody');assert((await text('statContent')).includes('Momentos com sensações não identificadas:'));
    assert.equal(await page.evaluate(()=>recordPaths(records()[0]).bodies.filter(namedBody).length),0);
    assert.equal((await rows()).length,19);
    assert.deepEqual((await rows()).slice(-8),backup.records);
    // A saved partial emotion requires no further questions.
    await page.evaluate(()=>start('emotion'));await pick('Calma');await btn('stop');assert(await page.locator('#done').isVisible());assert.deepEqual((await rows())[0].path,['Calma']);
    // Recovery migrates old category indices without changing the selected feeling.
    await page.evaluate(()=>{const time=new Date().toISOString();localStorage.setItem('alexithymia.draft.v1',JSON.stringify({version:1,id:'legacy-draft-guilt',mode:'emotion',picked:[6,1,0],unknown:false,draftEmotion:null,draftMoment:null,draftBodies:[],reviewStage:'current',recordDate:time,screen:'confirm',savedAt:time}))});await page.reload();await btn('resumeDraft');assert.equal(await text('selected'),'Remorso');await btn('save');assert.deepEqual((await rows())[0].path,['Sobre mim','Culpa','Remorso']);
    assert.equal(await page.evaluate(()=>modernEmotionPath(['Outros sentimentos','Tédio']).join('/')),'Tédio');
    // Test the common short paths, count actual click actions; no timer is imposed on the person.
    await page.evaluate(()=>start('emotion'));let t=Date.now();await btn('unsure');await chooseMoment('Neutro, nada em especial');await chooseMoment('Salvar só o momento');console.log('Neutral: 3 taps, automated '+(Date.now()-t)+'ms');
    await btn('another');t=Date.now();await btn('bodyTab');await pick('Energia');await pick('Cansaço');await btn('save');console.log('Fatigue: 4 taps, automated '+(Date.now()-t)+'ms');
    await btn('another');t=Date.now();await pick('Raiva');await pick('Frustração');await pick('Decepção');await btn('save');console.log('Disappointment: 4 taps, automated '+(Date.now()-t)+'ms');
    await btn('another');await btn('unsure');await chooseMoment('Não consigo perceber');await chooseMoment('Mais pistas');assert.equal(await text('momentTitle'),'O que dá vontade?');await chooseMoment('Descansar');
    assert.equal(await text('momentHint'),'Pode ser só cansaço.');assert(await page.locator('#momentChoices .moment-suggestion').count()===2);
    await page.reload();await btn('resumeDraft');assert.equal(await text('momentHint'),'Pode ser só cansaço.');await chooseMoment('Salvar só o momento');
    assert.equal((await rows())[0].type,'moment');assert.equal((await rows())[0].moment,'unclear');assert.equal((await rows())[0].bodyStatus,'notChecked');
    // List mode remains a fully functional alternative with descriptions.
    await btn('another');await btn('viewToggle');assert(await page.locator('#choices .choice small').first().isVisible());await pick('Calma');assert(await page.locator('#listView').isVisible());await pick('Alívio');await btn('stop');assert.deepEqual((await rows())[0].path,['Calma','Alívio']);await btn('another');await btn('viewToggle');assert(await page.locator('#wheelView').isVisible());
    // Every active emotion has a concise bilingual preview.
    const meanings=await page.evaluate(()=>{const labels=[];function walk(nodes){for(const n of nodes){labels.push(n.name);if(n.children)walk(n.children)}}walk(emotions);return labels.map(n=>({name:n,...SHORT_MEANINGS[n]}))});
    assert.equal(meanings.length,73);assert(meanings.every(m=>m.pt&&m.en&&m.pt.split(/\s+/).length>=7&&m.pt.split(/\s+/).length<=12&&m.en.split(/\s+/).length>=7&&m.en.split(/\s+/).length<=13));
    await page.evaluate(()=>start('emotion'));
    const radii=await page.evaluate(()=>[...svg.querySelectorAll('path[role=button]')].map(p=>Math.hypot(...p.getAttribute('data-hit').split(',').map(Number))));
    assert.equal(radii.length,9);assert(Math.max(...radii)-Math.min(...radii)<0.001,'terminal roots must have the same geometry');
    const hit=async label=>{const sector=page.locator('#wheel').getByRole('button',{name:label,exact:true});await sector.scrollIntoViewIfNeeded();return sector.evaluate(el=>{const [x,y]=el.getAttribute('data-hit').split(',').map(Number),p=new DOMPoint(x,y).matrixTransform(el.ownerSVGElement.getScreenCTM());if(document.elementFromPoint(p.x,p.y)!==el)throw Error('Hit outside '+el.getAttribute('aria-label'));return {x:p.x,y:p.y}})};
    let pos=await hit('Tédio');const countBeforeHold=(await rows()).length;
    await page.evaluate(()=>window.scrollTo(0,0));pos=await hit('Tédio');
    await page.evaluate(()=>{window.holdDebug=[];for(const k of ['pointerdown','pointerleave','pointermove','pointerup','pointercancel','contextmenu','focus'])document.addEventListener(k,e=>{if(e.target?.matches?.('#wheel path[role=button]'))window.holdDebug.push([k,e.isPrimary,e.button,e.clientX,e.clientY,e.target.getAttribute('aria-label'),scrollY,screen])},true)});
    await page.mouse.move(pos.x,pos.y);await page.mouse.down();await page.waitForTimeout(900);
    assert(await page.locator('#meaningPreview').isVisible(),JSON.stringify(await page.evaluate(()=>({events:window.holdDebug,screen,scrollY,hidden:$('meaningPreview').hidden,errors:0}))));assert.equal(await text('meaningName'),'Tédio');assert.equal(await text('meaningText'),'Pouco interesse no momento, com vontade de algo diferente.');
    await page.mouse.up();assert(await page.locator('#explore').isVisible());assert.equal((await rows()).length,countBeforeHold);assert.deepEqual(await page.evaluate(()=>picked),[]);
    await pick('Tédio');assert(await page.locator('#confirm').isVisible());assert(!(await page.locator('#meaningPreview').isVisible()));await btn('save');
    await btn('another');await pick('Medo');await pick('Preocupação');pos=await hit('Ansiedade');await page.mouse.move(pos.x,pos.y);await page.mouse.down();await page.waitForTimeout(600);assert.equal(await text('meaningName'),'Ansiedade');await page.mouse.up();assert.equal(await text('crumb'),'Medo › Preocupação');
    await pick('Ansiedade');await btn('save');
    await btn('another');await btn('navSettings');await btn('langEN');await btn('settingsBack');await btn('viewToggle');
    const joy=page.locator('#choices button').filter({has:page.locator('strong',{hasText:/^Joy$/})});await joy.scrollIntoViewIfNeeded();const rect=await joy.boundingBox();await page.mouse.move(rect.x+rect.width/2,rect.y+rect.height/2);await page.mouse.down();await page.waitForTimeout(600);assert.match(await text('meaningText'),/pleasant feeling/);await page.mouse.up();assert.deepEqual(await page.evaluate(()=>picked),[]);await joy.click();assert.equal(await text('crumb'),'Joy');
    await btn('viewToggle');await page.evaluate(()=>start('emotion'));
    // Test touch input via Chromium touch emulation, not just mouse.
    const cdp=await ctx.newCDPSession(page);await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
    pos=await hit('Boredom');await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pos]});await page.waitForTimeout(650);assert(await page.locator('#meaningPreview').isVisible());await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(150);assert.deepEqual(await page.evaluate(()=>picked),[]);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pos]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(150);assert(await page.locator('#confirm').isVisible());await btn('save');
    await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:false});await cdp.detach();await btn('another');
    console.log('PASS: uniform terminal sectors, 73 bilingual short meanings, mouse and emulated touch hold, no accidental selection, list hold and normal taps.');
    // Ebook-inspired optional care: direct save, no emotion required.
    await page.evaluate(()=>{start('emotion')});await btn('navSettings');await btn('langPT');await btn('settingsBack');await btn('careShortcut');
    await page.locator('#careChoices button').getByText('Água',{exact:true}).click();
    const care=(await rows())[0];assert.equal(care.type,'moment');assert.equal(care.moment,'care');assert.equal(care.careNeed,'water');assert.equal(care.path.length,0);assert.match(await text('actionText'),/Beba água/);
    await btn('another');await btn('careShortcut');await btn('loadShortcut');await page.locator('#loadChoices button').getByText('4 · No limite',{exact:true}).click();
    const load=(await rows())[0];assert.equal(load.loadLevel,4);assert.equal(load.moment,'load');assert.match(await text('actionText'),/espaço tranquilo/);
    await btn('another');await btn('bodyTab');await btn('careShortcut');await page.locator('#careChoices button').getByText('Água',{exact:true}).click();const thirst=(await rows())[0];assert.equal(thirst.careNeed,'water');assert.match(await text('actionText'),/Beba água/);
    await btn('another');await btn('unsure');await chooseMoment('Não consigo perceber');await chooseMoment('O que ajudaria?');await page.locator('#careChoices button').getByText('Silêncio',{exact:true}).click();assert.equal((await rows())[0].careNeed,'quiet');assert.equal((await rows())[0].moment,'unclear');
    await btn('navSettings');await btn('openRecords');
    const careRow=page.locator('#entries .entry').filter({hasText:'Preciso de cuidado'}).filter({hasText:'Água'}).last();await careRow.getByRole('button',{name:'Identificar emoção depois'}).click();
    await page.locator('#laterChoices button').getByText('Calma',{exact:true}).click();await btn('laterSave');
    const enriched=(await rows()).find(r=>r.id===care.id);assert.equal(enriched.date,care.date);assert.equal(enriched.careNeed,'water');assert.equal(enriched.moment,'care');assert.deepEqual(enriched.laterEmotion.path,['Calma']);assert.equal((await rows()).filter(r=>r.id===care.id).length,1);assert(await page.locator('#entries .entry').filter({hasText:'Identificada depois:'}).count()>0);
    const roundtrip=await page.evaluate(()=>validateBackup({format:BACKUP_FORMAT,version:1,records:records()}));assert.deepEqual(roundtrip.find(r=>r.id===care.id),enriched);assert.equal(roundtrip.find(r=>r.id===load.id).loadLevel,4);
    await btn('recordsBack');await btn('langEN');await btn('settingsBack');await page.evaluate(()=>start('emotion'));await btn('careShortcut');await page.locator('#careChoices button').getByText('Rest',{exact:true}).click();assert.match(await text('actionText'),/Rest a little/);await btn('another');
    console.log('PASS: direct care, body needs, optional overload scale, late identification preserving original, bilingual actions and backup.');
    // Physical root: precisely eight equal full-radius sectors, same font, no decorative subdivisions.
    for(const language of ['pt-BR','en']){
      await btn('navSettings');await btn(language==='en'?'langEN':'langPT');await btn('settingsBack');
      await page.evaluate(()=>start('body'));
      const root=await page.evaluate(()=>{const ps=[...svg.querySelectorAll('path[role=button]')],ts=[...svg.querySelectorAll('.physical-root-label')];return {count:ps.length,all:svg.querySelectorAll('path.sector').length,fonts:ts.map(t=>t.getAttribute('font-size')),radii:ps.map(p=>Math.hypot(...p.getAttribute('data-hit').split(',').map(Number))),fits:ts.map((t,i)=>{const m=t.transform.baseVal.consolidate().matrix,angle=-90+i*360/7;return [...t.children].every(span=>{const b=span.getBBox();return [[b.x,b.y],[b.x+b.width,b.y],[b.x,b.y+b.height],[b.x+b.width,b.y+b.height]].map(([x,y])=>new DOMPoint(x,y).matrixTransform(m)).every(q=>{const r=Math.hypot(q.x,q.y),d=((Math.atan2(q.y,q.x)*180/Math.PI-angle+540)%360)-180;return r>=59&&r<=254&&Math.abs(d)<=180/7-1})})})}});
      assert.equal(root.count,7);assert.equal(root.all,7);assert.equal(root.fonts.length,7);assert(root.fonts.every(x=>x==='25'));assert(root.radii.every(r=>Math.abs(r-156.5)<.001));assert(root.fits.every(Boolean),JSON.stringify(root));
      assert.equal(await page.locator('#wheel').getByRole('button',{name:language==='en'?'Needs':'Necessidades',exact:true}).count(),0);await pick(language==='en'?'Energy':'Energia');assert(await page.evaluate(()=>svg.viewBox.baseVal.width<540));assert.equal(await page.locator('#wheel path[role=button]').count(),3);
      await pick(language==='en'?'Fatigue':'Cansaço');assert(await page.locator('#confirm').isVisible());await btn('save');await btn('another');
    }
    console.log('PASS: balanced seven-sector physical wheel, uniform labels inside sectors, selected-group zoom and separated needs.');
    // Illustrated learning is optional and does not add steps to check-ins.
    await page.evaluate(()=>start('emotion'));await btn('navSettings');await btn('langPT');await btn('settingsBack');
    await pick('Medo');await pick('Preocupação');await pick('Ansiedade');await btn('yesOther');await pick('Energia');await pick('Cansaço');await btn('save');
    assert.equal(await page.locator('#learningAfter .learn-card').count(),2);
    assert.match(await text('learningAfter'),/Exemplo do cotidiano/);assert.match(await text('learningAfter'),/Possíveis pistas no corpo/);assert.match(await text('learningAfter'),/Possível contexto emocional/);
    const savedBeforeGuide=await rows();
    await page.locator('#learningAfter button').click();assert(await page.locator('#library').isVisible());await btn('libraryBack');assert(await page.locator('#done').isVisible());assert.deepEqual(await rows(),savedBeforeGuide);
    await btn('navSettings');await btn('openLibrary');
    for(const language of ['pt-BR','en']){
      if(language==='en'){await btn('libraryBack');await btn('langEN');await btn('openLibrary')}
      for(const kind of ['emotion','body']){
        await btn(kind==='emotion'?'libraryEmotion':'libraryBody');
        const expected=kind==='emotion'?73:37;
        assert.equal(await page.locator('#libraryContent .learn-group').count(),kind==='emotion'?9:8);
        await page.evaluate(()=>document.querySelectorAll('#libraryContent .learn-group').forEach(d=>d.open=true));
        await page.waitForFunction(n=>document.querySelectorAll('#libraryContent .learn-card').length===n,expected);
        const report=await page.evaluate(kind=>{
          const cards=[...document.querySelectorAll('#libraryContent .learn-card')];
          const items=learnItems(kind);
          return {cards:cards.length,illustrations:cards.filter(c=>c.querySelector('svg.learn-art')).length,complete:items.every(e=>kind==='emotion'?!!(LEARN_EXAMPLES[e.name]?.pt&&LEARN_EXAMPLES[e.name]?.en&&LEARN_PROFILES[e.path[0]]):!!(LEARN_BODY[e.name]?.pt&&LEARN_BODY[e.name]?.en)),overflow:document.documentElement.scrollWidth>innerWidth};
        },kind);
        assert.equal(report.cards,expected);assert.equal(report.illustrations,expected);assert(report.complete);assert(!report.overflow);
        await page.setViewportSize({width:320,height:700});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.setViewportSize({width:390,height:844});
      }
    }
    await ctx.setOffline(true);
    await btn('libraryEmotion');
    const offlineGroup=page.locator('#libraryContent .learn-group').first();
    await offlineGroup.locator('summary').click();
    await offlineGroup.locator('.learn-card').first().waitFor({state:'visible'});
    await ctx.setOffline(false);
    await btn('libraryBack');await btn('settingsBack');await btn('another');
    console.log('PASS: 73 emotion and 37 physical-guide entries, bilingual examples, original SVG illustrations, optional post-save learning, offline guide and unchanged saved records.');
    // Body-to-emotion prompts must be optional and never infer or auto-save an emotion.
    await page.evaluate(()=>start('body'));await btn('navSettings');await btn('langPT');await btn('settingsBack');
    await pick('Outras');await pick('Coração acelerado');assert(await page.locator('#bodyBridge').isVisible());assert.equal(await page.locator('#bodyBridgeChoices button').count(),4);assert(await page.locator('#bodyBridgeSafety').isVisible());
    const beforeBridge=await rows();await page.locator('#bodyBridgeChoices button').filter({has:page.locator('strong',{hasText:/^Ansiedade$/})}).click();assert.equal(await text('selected'),'Ansiedade');assert(!(await page.locator('#bodyBridge').isVisible()));assert.deepEqual(await rows(),beforeBridge);await btn('save');
    const linked=(await rows())[0];assert.equal(linked.emotion,'Ansiedade');assert.deepEqual(linked.bodySensations[0].path,['Outras','Coração acelerado']);
    await page.evaluate(()=>start('body'));await pick('Outras');await pick('Coração acelerado');await btn('save');assert.equal((await rows())[0].emotion,'');
    await page.evaluate(()=>start('body'));await pick('Dor');await pick('Pontada');await pick('Peito');assert.equal(await page.locator('#bodyBridgeChoices button').count(),0);assert(await page.locator('#bodyBridgeSafety').isVisible());await btn('save');
    await page.evaluate(()=>start('body'));await btn('careShortcut');await page.locator('#careChoices button').getByText('Comida',{exact:true}).click();assert.equal((await rows())[0].careNeed,'food');assert.equal((await rows())[0].emotion,'');
    await page.evaluate(()=>{start('body');const time=new Date().toISOString();localStorage.setItem('alexithymia.draft.v1',JSON.stringify({version:1,wheelVersion:'quick-v1',id:'legacy-thirst-draft',mode:'body',picked:[7,1],unknown:false,draftEmotion:null,draftMoment:null,draftBodies:[],reviewStage:'current',recordDate:time,screen:'confirm',savedAt:time}))});await page.reload();await btn('resumeDraft');assert(await page.locator('#confirm').isVisible());await btn('save');assert.deepEqual((await rows())[0].bodySensations[0].path,['Necessidades','Sede']);assert.equal((await rows())[0].id,'legacy-thirst-draft');assert.match(await text('actionText'),/Beba água/);
    console.log('PASS: optional body-to-emotion clues, separate needs, safety, no inferred emotion, legacy draft recovery.');
    // All categories, leaves, locations and partial choices get a conservative context.
    const audit=await page.evaluate(()=>{
      const all=learnItems('body'),paths=[];
      for(const n of bodyWheel){
        paths.push([n.name]);
        for(const c of n.children){
          const p=[n.name,c.name],rule=BODY_LOCATION[c.name];paths.push(p);
          if(rule==='ask')for(const region of regions)paths.push([...p,region]);
          else if(rule!=='skip')paths.push([...p,rule]);
        }
      }
      const results=paths.map(p=>({p,a:assessBody(p)}));
      return {entries:all.length,paths:paths.length,uncovered:all.filter(x=>!BODY_CONTEXT[x.name]).map(x=>x.name),bad:results.filter(x=>!x.a.pt||!x.a.en||!x.a.sources.every(k=>BODY_CUE_SOURCES[k])||x.a.words.some(w=>!emotionIndices(w))).map(x=>x.p),uncertain:paths.every(p=>assessBody(p,true).words.length===0),eye:results.filter(x=>x.p[2]==='Olhos').every(x=>x.a.words.length===0),chest:results.filter(x=>x.p[2]==='Peito'&&(x.p[0]==='Dor'||x.p[1]==='Pressão ou aperto'||x.p[1]==='Desconforto')).every(x=>x.a.words.length===0&&x.a.safety),unknown:assessBody(['future unknown']).words.length===0}
    });
    assert.equal(audit.entries,37);assert.deepEqual(audit.uncovered,[]);assert.deepEqual(audit.bad,[]);assert(audit.uncertain&&audit.eye&&audit.chest&&audit.unknown);
    for(const language of ['pt-BR','en']){
      await btn('navSettings');await btn(language==='en'?'langEN':'langPT');await btn('settingsBack');
      await page.evaluate(()=>start('body'));
      const labels=await page.evaluate(()=>['Dor','Ardência','Olhos'].map(tr));
      for(const label of labels)await pick(label);
      assert(await page.locator('#bodyBridge').isVisible());assert.equal(await page.locator('#bodyBridgeChoices button').count(),0);assert.match(await text('bodyBridgeHint'),language==='en'?/dryness or irritation/:/ressecamento ou irritação/);assert(await page.locator('#bodyBridgeSafety').isVisible());assert(await page.locator('#bodyBridgeSources a[href*="dry-eyes"]').count());
      await btn('save');assert.equal((await rows())[0].emotion,'');assert.match(await text('learningAfter'),language==='en'?/dryness or irritation/:/ressecamento ou irritação/);assert.match(await text('actionText'),language==='en'?/break from screens/:/pausa das telas/);
      await btn('another');await page.evaluate(()=>start('body'));await btn('unsure');assert(await page.locator('#bodyBridge').isVisible());assert.equal(await page.locator('#bodyBridgeChoices button').count(),0);await btn('save');assert(await page.locator('#learningAfter .learn-card').count());await btn('another');
    }
    console.log('PASS: '+audit.entries+' body entries and '+audit.paths+' active paths with explicit non-diagnostic context; eye-specific guidance, chest safety, uncertainty, post-save learning and bilingual UI.');
    // Audit every communication example in both languages without touching stored records.
    const beforeExpressions=await rows();
    const expressionAudit=await page.evaluate(()=>{
      let count=0;const unique=new Set(),problems=[];const originalLanguage=language;
      const terms=learnItems('emotion');
      for(const item of terms){
        for(const lang of ['pt-BR','en']){
          language=lang;draftEmotion={mode:'emotion',path:item.path,title:item.name,uncertain:false};draftMoment=null;draftBodies=[];renderExpression();
          const cards=[...document.querySelectorAll('#expressionExamples .expression-card')];
          const expected=EXPRESSIONS[item.name][lang==='en'?'en':'pt'];
          if(cards.length!==3||!document.querySelector('#expressionExamples details a[href*="cci.health"]'))problems.push(item.name+' '+lang+' UI');
          cards.forEach((c,i)=>{const phrase=expected[i];if(!phrase||phrase.length<35||!c.textContent.includes(phrase)||unique.has(phrase))problems.push(item.name+' '+lang+' '+i);unique.add(phrase);count++});
        }
      }
      for(const lang of ['pt','en']){if(uncertainExpression[lang].length!==3)problems.push('uncertain '+lang)}
      language=originalLanguage;start('emotion');return {count,unique:unique.size,problems};
    });
    assert.equal(expressionAudit.count,438);assert.equal(expressionAudit.unique,438);assert.deepEqual(expressionAudit.problems,[]);assert.deepEqual(await rows(),beforeExpressions);
    console.log('PASS: 438 distinct concrete communication examples across 73 active emotional terms and two languages, plus uncertainty, with references and no record changes.');
    // Optional interoception practice and personal observations, never inferred labels.
    await page.evaluate(()=>start('emotion'));await btn('navSettings');await btn('langPT');await btn('settingsBack');
    await pick('Medo');await pick('Preocupação');await pick('Ansiedade');await btn('yesOther');await pick('Outras');await pick('Coração acelerado');await btn('save');
    const originalIntero=(await rows())[0];assert(await page.locator('#careFeedbackBox').isVisible());
    await page.locator('#careFeedbackBox summary').click();
    await page.locator('#careFeedbackBox button').getByText('Reduzir estímulos',{exact:true}).click();
    assert.deepEqual((await rows())[0],originalIntero);
    await page.locator('#careFeedbackBox button').getByText('Ajudou',{exact:true}).click();
    const updatedIntero=(await rows())[0];assert.equal(updatedIntero.id,originalIntero.id);assert.equal(updatedIntero.date,originalIntero.date);assert.equal(updatedIntero.careFeedback.action,'quiet');assert.equal(updatedIntero.careFeedback.result,'better');
    assert.deepEqual(await page.evaluate(r=>validateBackup({format:BACKUP_FORMAT,version:1,records:[r]})[0],updatedIntero),updatedIntero);
    assert(await page.evaluate(r=>{try{validateBackup({format:BACKUP_FORMAT,version:1,records:[{...r,careFeedback:{action:'quiet',result:'invalid',at:r.date}}]});return false}catch{return true}},updatedIntero));
    const savedPracticeRows=await rows();
    await btn('navSettings');await btn('openInteroception');assert(await page.locator('#interoception').isVisible());assert.match(await text('interoContent'),/Coração acelerado.*Ansiedade/);assert.match(await text('interoContent'),/Reduzir estímulos · Ajudou: 1/);
    await page.locator('#interoContent button').getByText('Mãos',{exact:true}).click();await page.locator('#interoContent button').getByText('Não percebo / não sei',{exact:true}).click();await page.locator('#interoContent button').getByText('Continua igual',{exact:true}).click();assert.match(await text('interoContent'),/não são salvas/);await page.locator('#interoContent button').getByText('Voltar aos exercícios',{exact:true}).click();assert.deepEqual(await rows(),savedPracticeRows);
    await btn('interoBack');await btn('langEN');await btn('openInteroception');assert.match(await text('interoContent'),/Reduce stimulation · Helped: 1/);
    await ctx.setOffline(true);await page.locator('#interoContent button').getByText('Breathing',{exact:true}).click();assert.match(await text('interoContent'),/Do not hold, speed up or force/);await page.locator('#interoContent button').getByText('Stop practice',{exact:true}).click();await ctx.setOffline(false);
    await btn('interoBack');await btn('settingsBack');await btn('another');assert.deepEqual(await rows(),savedPracticeRows);
    console.log('PASS: optional body practice, user-confirmed personal pairs, self-reported care feedback, offline access, bilingual UI and backup validation.');
    // Starting without a named feeling and comparing words from a situation are optional.
    for(const lang of ['pt-BR','en']){
      const en=lang==='en';
      await page.setViewportSize({width:320,height:700});
      await btn('navSettings');await btn(en?'langEN':'langPT');await btn('settingsBack');
      assert.equal(await text('unsure'),en?'I’m not sure what I feel':'Não sei o que sinto');
      assert.equal(await page.locator('#startOptions button:visible').count(),2);
      const firstScreen=await page.evaluate(()=>({
        shortcutsBeforeWheel:$('startOptions').getBoundingClientRect().bottom<=$('wheel').getBoundingClientRect().top,
        fits:document.documentElement.scrollWidth<=innerWidth
      }));
      assert(firstScreen.shortcutsBeforeWheel&&firstScreen.fits);
      const beforeContext=await rows();
      await btn('careShortcut');await btn('careBack');
      assert(await page.locator('#careShortcut').evaluate(el=>document.activeElement===el));
      await btn('unsure');await chooseMoment(en?'I can’t tell':'Não consigo perceber');
      await chooseMoment(en?'What happened?':'O que aconteceu?');
      assert.equal(await text('momentTitle'),en?'What happened?':'O que aconteceu?');
      await btn('momentBack');
      assert(await page.locator('#momentChoices .primary').isVisible());
      await chooseMoment(en?'What happened?':'O que aconteceu?');
      if(!en){
        await chooseMoment('Algo bom aconteceu');
        assert.match(await text('momentChoices'),/Alegria.*Gratidão.*Orgulho/s);
        await btn('momentBack');
        assert.equal(await text('momentTitle'),'O que aconteceu?');
      }
      const contextDraft=await draft();
      await ctx.setOffline(true);await page.reload();await btn('resumeDraft');
      assert.equal(await text('momentTitle'),en?'What happened?':'O que aconteceu?');
      await chooseMoment(en?'It went differently than expected':'Algo difícil passou');
      const suggestions=page.locator('#momentChoices .moment-suggestion');
      assert.equal(await suggestions.count(),en?3:2);
      assert.equal(await suggestions.locator('small').count(),en?3:2);
      assert.deepEqual(await rows(),beforeContext);
      if(en){
        await chooseMoment('Disappointment');
        assert.equal(await text('selected'),'Disappointment');
        assert.deepEqual(await rows(),beforeContext);
        await btn('save');
      }else{
        await page.reload();await btn('resumeDraft');
        assert.match(await text('momentChoices'),/Alívio.*Calma/s);
        await chooseMoment('Salvar só o momento');
      }
      const afterContext=await rows(),saved=afterContext[0];
      assert.equal(saved.id,contextDraft.id);
      assert.equal(saved.date,contextDraft.recordDate);
      assert.equal(saved.emotion,en?'Decepção':'');
      assert.equal(saved.type,en?'emotion':'moment');
      assert(!Object.hasOwn(saved,'cue'));
      assert.deepEqual(afterContext.slice(1),beforeContext);
      await ctx.setOffline(false);await btn('another');
    }
    console.log('PASS: visible entry points and optional contextual vocabulary in both languages, offline recovery, explicit confirmation and saving without a named emotion.');
    // Every reachable wheel view at representative mobile and tablet widths.
    for(const language of ['pt-BR','en']){
      await btn('navSettings');await btn(language==='en'?'langEN':'langPT');await btn('settingsBack');
      for(const width of [320,390,768]){
        await page.setViewportSize({width,height:844});
        const report=await page.evaluate(()=>{
          let views=0,minFont=Infinity,overflow=false,controlsBelow=0;
          function visit(kind,indices){mode=kind;picked=indices;draftEmotion=null;draftBodies=[];draftMoment=null;committed=false;render();if(screen!=='explore')return;
            views++;overflow||=document.documentElement.scrollWidth>innerWidth;const last=document.getElementById('wheelActions').hidden?document.getElementById('wheelTools'):document.getElementById('wheelActions');if(last.getBoundingClientRect().bottom>innerHeight)controlsBelow++;
            const scale=svg.getScreenCTM().a;for(const n of svg.querySelectorAll('text[aria-hidden=true]'))minFont=Math.min(minFont,Number(n.getAttribute('font-size'))*Math.abs(scale));
            const count=document.querySelectorAll('#choices button').length;if(indices.length<2)for(let i=0;i<count;i++)visit(kind,[...indices,i])
          }visit('emotion',[]);visit('body',[]);start('emotion');return {views,minFont,overflow,controlsBelow};
        });
        assert(!report.overflow);assert(report.views>40);assert.equal(report.controlsBelow,0);console.log(language+' '+width+'px '+report.views+' wheel views, minimum label '+report.minFont.toFixed(1)+'px; controls fit');
      }
    }
    assert.equal(errors.length,0,errors.join('; '));
    console.log('PASS: '+coverage+' emotion nodes; bilingual content, offline draft recovery, multi-sensation record, date/id preservation, both wheel orders, colored guided moments, boredom, direct suggestions, full emotion wheel, body perception, separate stats, history, backup, duplicate-safe restore, adaptive body location, edit/recovery, localized sensations and preserved records.');
    await ctx.close();
  } finally {if(browser)await browser.close();server.close()}
})().catch(err=>{console.error(err.stack);process.exitCode=1});
