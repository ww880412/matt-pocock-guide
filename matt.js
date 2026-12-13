(()=>{
'use strict';
const all=(q,el=document)=>[...el.querySelectorAll(q)];
const $=(q,el=document)=>el.querySelector(q);
const t=(cn,en)=>document.documentElement.lang==='en'?en:cn;
const burger=$('#hamburger'),nav=$('#primary');
function toggleMenu(show){
 nav.classList.toggle('expanded',show);
 burger.setAttribute('aria-expanded',String(show));
 $('.ic',burger).style.setProperty('--symbol','url("assets/'+(show?'x':'menu')+'.svg")');
}
burger.addEventListener('click',()=>toggleMenu(!nav.classList.contains('expanded')));
document.addEventListener('click',e=>{if(!burger.contains(e.target))toggleMenu(false)});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&nav.classList.contains('expanded')){toggleMenu(false);burger.focus()}
});
document.addEventListener('focusin',e=>{if(!nav.contains(e.target)&&e.target!==burger)toggleMenu(false)});
// The full diagram and scene examples moved from the homepage to Workflows.
function reveal(){
 if(steps.length&&/^#(scene-|route-command-|atlas-|workflow-title$|everyday-title$|bdd-title$)/.test(location.hash)){
  const name=t('workflows.html','workflows.en.html');
  const target=new URL(name,location.href);
  target.search=location.search;
  target.hash=location.hash==='#atlas-source'?'#atlas-frame':location.hash;
  location.replace(target.href);
  return;
 }
 if(steps.length){
  const route=location.hash==='#workflows'||location.hash.startsWith('#route-');
  all('a',nav).slice(0,2).forEach((a,i)=>{if(i===Number(route))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 }
 const anchors=new Map([['layers','sources'],['layers-title','sources'],['sources-title','sources'],['comparison-title','comparison'],['hosts-title','hosts'],['reading-title','get-started']]);
 const id=location.hash.slice(1);
 const el=document.getElementById(anchors.get(id)||id);
 if(anchors.has(id)&&el&&!el.matches('details'))el.scrollIntoView();
 if(el?.matches('details')) {
  el.open=true;
  const target=el.closest('#get-started')||el;
  requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
 }
}
addEventListener('hashchange',reveal);
const steps=all('[data-demo]'),next=$('[data-next]');
reveal();
const prev=$('[data-prev]');
function refreshSwitch(current=location){
 const alt=$('[data-language]');
 const url=new URL(alt.href);
 url.search=current.search;
 url.searchParams.set('lang',alt.dataset.language);
 url.hash=current.hash;
 alt.href=url;
}
const answers=all('#demo [data-answer]');
const sample=$('.sample-export');
const starts=$('#get-started');
const current=()=>steps.findIndex(el=>el.getAttribute('aria-pressed')==='true');
const selected=()=>answers.find(el=>el.getAttribute('aria-pressed')==='true')?.dataset.answer;
function refreshExamples(){
 // The visible example is authoritative even where file URLs cannot use replaceState.
 const open=$('details[open]',starts);
 const answer=selected();
 for(const a of [...all('[data-example-host]',starts),$('[data-language]')]){
  const url=new URL(a.href);
  if(a.dataset.exampleHost)url.hash=open?.id||starts.id;
  url.searchParams.set('step',String(current()+1));
  if(answer)url.searchParams.set('filter',answer);
  else url.searchParams.delete('filter');
  a.href=url;
 }
}
function show(idx,answer,update=true){
 if(idx===2&&!answer)idx=1;
 if(update){
  const url=new URL(location.href);
  url.searchParams.set('step',String(idx+1));
  if(answer)url.searchParams.set('filter',answer);
  else url.searchParams.delete('filter');
  url.hash='demo';
  if(url.protocol!=='file:')history.replaceState(history.state,'',url);
  refreshSwitch(url);
 }
 sample.hidden=idx===0||!answer;
 next.disabled=idx===1&&!answer;
 steps[2].disabled=!answer;
 resetRecord(sample);
 prev.disabled=idx===0;
 steps.forEach((step,n)=>step.setAttribute('aria-pressed',String(n===idx)));
 answers.forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.answer===answer)));
 all('[data-result]').forEach(el=>el.hidden=el.dataset.result!==(answer||'none'));
 all('[data-screen]').forEach((el,i)=>el.hidden=i!==idx);
 refreshExamples();
 $('[data-number]').textContent='0'+(idx+1);
 next.lastChild.textContent=idx===2?t('重新演示','Replay'):t('下一步','Next step');
 next.firstChild.style.setProperty('--symbol','url("assets/'+(idx===2?'rotate-ccw':'arrow-right')+'.svg")');
}
if(steps.length){
 steps.forEach((el,id)=>el.addEventListener('click',()=>show(id,selected())));
 answers.forEach(el=>el.addEventListener('click',()=>show(current(),el.dataset.answer)));
 starts.addEventListener('toggle',refreshExamples,true);
 // language.js rebuilds the language link from the address bar on anchor jumps.
 addEventListener('hashchange',refreshExamples);
 $('[data-sample]').addEventListener('click',()=>copyRecord(sample,{
  simulation:true,route:'idea-to-ship',defaultFilter:selected(),
  expectedTasks:selected()==='open'?['fix-login']:['write-docs','fix-login'],
  ...(current()===2?{exampleResult:['fix-login'],matchesExample:selected()==='open'}:{})
 }));
 const restore=()=>{
  const params=new URL(location.href).searchParams;
  const step=Math.max(0,steps.findIndex((_,i)=>String(i+1)===params.get('step')));
  const answer=answers.find(el=>el.dataset.answer===params.get('filter'));
  show(step,answer?.dataset.answer,false);
 };
 restore();
 if(location.protocol!=='file:')addEventListener('popstate',restore);
 function move(idx){
  show(idx,current()===2&&idx===0?undefined:selected());
  if(idx===1)(answers.find(a=>a.getAttribute('aria-pressed')==='true')||answers[0]).focus({preventScroll:true});
  if(idx===0)next.focus({preventScroll:true});
 }
 next.addEventListener('click',()=>move((current()+1)%steps.length));
 prev.addEventListener('click',()=>move(current()-1));
}
const input=$('.search input');
if(input){
 const simplify=str=>str.toLowerCase().replace(/[\s_-]+/g,'');
 const aliases={'code-review':'代码评审 评审 代码审查 审查代码 review code','grilling':'梳理需求 澄清需求 requirements','diagnosing-bugs':'排查 调试 debug'};
 const results=all('[data-skill],[data-intent]').map(el=>{
  const id=$('code',el).textContent;
  return {el,text:simplify([id,el.textContent,el.dataset.intent,aliases[id]].join(' '))};
 });
 function filter(){
  const q=simplify(input.value);
  let seen=0;
  results.forEach(({el,text},i)=>{
   el.hidden=q?!text.includes(q):i>=6;
   if(!el.hidden)seen++;
  });
  $('.noresults').hidden=seen>0;
 }
 input.addEventListener('input',filter);
 addEventListener('pageshow',()=>requestAnimationFrame(filter));
 filter();
}
const clipState=new WeakMap();
all('[data-clip]').forEach(b=>b.addEventListener('click',async()=>{
 const src=$('code',b.parentNode);
 if(!clipState.has(b))clipState.set(b,{html:b.innerHTML,label:b.getAttribute('aria-label')});
 const state=clipState.get(b);
 clearTimeout(state.timeout);
 let msg;
 try{await navigator.clipboard.writeText(src.textContent);msg=t('已复制','Copied')}
 catch{
  const range=document.createRange();range.selectNodeContents(src);
  const sel=getSelection();sel.removeAllRanges();sel.addRange(range);
  msg=t('请手动复制','Copy selection');
 }
 b.textContent=msg;b.setAttribute('aria-label',msg);
 b.setAttribute('role','button');b.setAttribute('aria-live','polite');
 state.timeout=setTimeout(()=>{b.innerHTML=state.html;if(state.label)b.setAttribute('aria-label',state.label);else b.removeAttribute('aria-label')},1900);
}));
const choices=all('[data-choice]');
const hosts={codex:'Codex',claude:'Claude Code',devin:'Devin CLI'};
const links=all('a[href]').filter(a=>!a.matches('[data-language],[data-choice],[data-pick]')&&/^(index|guide|workflows|architecture|releases|harness-map)(\.en)?\.html([?#]|$)/.test(a.getAttribute('href')));
function choose(){
 const requested=new URL(location.href).searchParams.get('host');
 const host=Object.hasOwn(hosts,requested)?requested:'codex';
 choices.forEach(el=>el.setAttribute('aria-current',String(el.dataset.choice===host)));
 all('[data-host]').forEach(el=>el.hidden=el.dataset.host!==host);
 all('[data-current],[data-tool]').forEach(el=>el.textContent=hosts[host]);
 all('[data-example-host]').forEach(a=>a.setAttribute('aria-current',String(a.dataset.exampleHost===host)));
 for(const a of links){
  const url=new URL(a.href);
  if(host==='codex'&&!requested)url.searchParams.delete('host');
  else url.searchParams.set('host',host);
  a.href=url;
 }
 refreshSwitch();
}
choose();
const host=new URL(location.href).searchParams.get('host');
if(!choices.length&&['claude','devin'].includes(host)){
 // Adapt copyable workflow examples, leaving host-specific installation instructions intact.
 const badge=$('[data-release-label]');
 if(badge)badge.textContent=badge.dataset[host];
 const examples=all('.product .code code,[data-command],#completion code');
 for(const button of all('[data-copy]')){
  const code=document.getElementById(button.dataset.copy);
  if(code&&code.textContent.startsWith('$matt-pocock'))examples.push(code);
 }
 for(const code of examples){
  if(!code.textContent.startsWith('$matt-pocock'))continue;
  code.textContent=code.textContent.replace(/^\$matt-pocock/,'/matt-pocock:matt-pocock');
  const title=code.closest('.code,.code-block')?.querySelector('small,.code-top span');
  if(title)title.textContent=title.textContent.replace('Codex',hosts[host]);
 }
 const intro=$('#first-task > p');
 if(intro)intro.textContent=t('在测试项目中选一份安装文档，使用没有活动工作流的会话。以下示例已适配 ','Use a test project with an installation guide and no active workflow. Commands for ')+hosts[host]+t('。','.');
}
choices.forEach(el=>el.addEventListener('click',e=>{
 if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0||location.protocol==='file:')return;
 e.preventDefault();
 const url=new URL(location.href);
 if(url.searchParams.get('host')===el.dataset.choice)return;
 url.searchParams.set('host',el.dataset.choice);url.hash='';
 history.pushState(null,'',url);choose();
}));
addEventListener('popstate',choose);
function resetRecord(panel){
 $('textarea',panel)?.remove();
 $('.record',panel).textContent=t('复制为 JSON','Copy as JSON');
}
async function copyRecord(panel,snapshot){
 const copy=$('.record',panel);
 const json=JSON.stringify(snapshot,null,2);
 try{
  await navigator.clipboard.writeText(json);
  copy.textContent=t('已复制 JSON','JSON copied');
 }catch{
  const output=$('textarea',panel)||panel.appendChild(document.createElement('textarea'));
  output.readOnly=true;output.value=json;output.select();
  copy.textContent=t('请手动复制','Copy selection');
 }
}
all('[data-version]').forEach(panel=>{
 const response=$('[data-answer]',panel),field=$('input[type=text]',panel);
 const status=$('[role=status]',panel);
 const compare=()=>{
  const version=field.value.trim();
  if(!response.checked)status.textContent=t('尚未确认响应，先检查插件和 hooks。','No confirmed response. Check the plugin and hooks.');
  else if(!version)status.textContent=t('插件有响应，实际版本尚未确认。','Responsive. Running version unconfirmed.');
  else if(version!==panel.dataset.version)status.textContent=t('版本不匹配。检查旧进程、重复安装和加载路径。','Version mismatch. Check old processes, duplicate installations and the active path.');
  else status.textContent=t('你核实的版本与本次发布一致。','The version you verified matches this release.');
 };
 $('[data-record]',panel).addEventListener('click',()=>copyRecord(panel,{
  host:panel.closest('[data-host]').dataset.host,expected:panel.dataset.version,
  responded:response.checked,reportedVersion:field.value.trim(),result:status.textContent
 }));
 panel.addEventListener('input',()=>{compare();resetRecord(panel)});
 addEventListener('pageshow',compare);
});
all('[data-check]').forEach(btn=>{
 const input=$('input',btn.parentNode),status=$('[role=status]',btn.parentNode);
 const expected=$('.digest code',btn.closest('.checkarea')).textContent.trim();
 btn.addEventListener('click',()=>{input.value='';input.click()});
 input.addEventListener('change',async()=>{
  const file=input.files[0];if(!file)return;
  const output=(text,cls)=>{status.textContent=text;status.className=cls};
  btn.disabled=true;output(t('正在校验…','Verifying…'),'');
  try{
   let ok=false;
   if(file.size===Number(btn.dataset.bytes)){
    const hash=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());
    const actual=[...new Uint8Array(hash)].map(n=>n.toString(16).padStart(2,'0')).join('');
    ok=expected===actual;
   }
   output(file.name+' · '+(ok?t('校验通过，文件与当前版本一致。','Verified against this release.'):t('不匹配。请核对宿主和版本，重新选包，暂勿安装。','Mismatch. Check the host and version before installing.')),ok?'ok':'err');
  }catch{output(t('无法读取或计算摘要，请下载校验文件手动核对。','Unable to check this file. Use the checksum file instead.'),'err')}
  finally{btn.disabled=false}
 });
});
})();
