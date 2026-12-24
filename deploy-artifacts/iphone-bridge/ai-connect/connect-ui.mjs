import './native-port.mjs';
import {makeOutbound} from './outbound.mjs';
const APP_ORIGIN='https://do-tapp.it', SERVER='https://dotapp-ai-connect.iridea85.chatgpt.site';
const RELEASE='ai-connect-20261224-r19';
const storeKey='dotapp_ai_connect_r19';
const pairingKey='dotapp_ai_pairing_r19';
const isProduction=()=>location.origin===APP_ORIGIN;
const enc=bytes=>btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');
const random=()=>enc(crypto.getRandomValues(new Uint8Array(32)));
const hash=async s=>enc(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))));
const pairing=()=>{try{const p=JSON.parse(localStorage.getItem(pairingKey)||'null');return p?.expires>Date.now()?p:null}catch{return null}};
const clearPair=()=>localStorage.removeItem(pairingKey);
async function singlePwa(){
 const c=navigator.serviceWorker?.controller;if(!c)return false;
 return new Promise(resolve=>{const channel=new MessageChannel(),timeout=setTimeout(()=>{channel.port1.close();resolve(false)},2500);channel.port1.onmessage=e=>{clearTimeout(timeout);channel.port1.close();resolve(e.data?.release===RELEASE&&e.data?.count===1)};c.postMessage({type:'DOTAPP_STOCK_CLIENTS'},[channel.port2]);});
}
const createPair=async()=>{if(!isProduction()||!await singlePwa())throw Error('Chiudi le altre schede di dōtapp e riapri la versione aggiornata. Nessun dato viene cancellato.');const verifier=random(),request=random(),challenge=await hash(verifier);localStorage.setItem(pairingKey,JSON.stringify({verifier,request,challenge,expires:Date.now()+10*60*1000}));};
const privateRequest=async(path,body,signal,token)=>{
 const res=await fetch(SERVER+'/api/device/'+path,{method:body===undefined?'GET':'POST',credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal,headers:{...(token?{authorization:'Bearer '+token}:{}),...(body===undefined?{}:{'content-type':'application/json'})},...(body===undefined?{}:{body:JSON.stringify(body)})});
 const data=await res.json().catch(()=>({error:'Servizio non disponibile'}));if(!res.ok)throw Object.assign(Error(data.error??'Operazione non riuscita'),{status:res.status});return data;
};
const lockName='dotapp-ai-sync-v1';
const read=()=>{try{return JSON.parse(localStorage.getItem(storeKey)||'null')}catch{return null}};
const write=s=>s?localStorage.setItem(storeKey,JSON.stringify(s)):localStorage.removeItem(storeKey);
const same=()=>!!navigator.locks?.request;
let enabled=false,currentStatus=null,syncError='',panel=null,busy=false;
const api=async(path,body,signal)=>{
 if(!isProduction())throw Error('Collegamento disponibile solo su do-tapp.it');
 const local=read();if(!local?.token){if(path==='status')return {connected:false};throw Error('Collegamento non autorizzato');}
 return privateRequest(path,body,signal,local.token);
};
async function completePair(){
 if(!isProduction()||!await singlePwa())throw Error('Chiudi le altre schede di dōtapp e riapri la versione aggiornata.');
 const p=pairing();if(!p)throw Error('Collegamento scaduto. Avviane uno nuovo.');
 const result=await privateRequest('exchange',{request:p.request,verifier:p.verifier});
 if(result.status!=='connected'){throw Error('Autorizzazione ancora in attesa. Apri la pagina di collegamento e conferma.');}
 if(typeof result.token!=='string'||typeof result.binding!=='string')throw Error('Risposta non valida');
 write({id:result.binding,token:result.token,revision:0,serverRevision:result.revision,sent:null,pending:null});clearPair();enabled=true;
 await window.dotappStockNative.request({action:'sync'});await outbound.flush();await render();
}
const withLock=fn=>navigator.locks.request(lockName,{mode:'exclusive'},fn);
const outbound=makeOutbound({
 read,write,withLock,
 request:async(state,pending,signal)=>{
  const status=await api('status',undefined,signal);
  if(!status.connected||status.binding!==state.id){enabled=false;throw Error('Collegamento non valido')}
  // If the server already holds this exact snapshot it returns the same
  // revision; otherwise only the expected prior revision can advance it.
  const data=await api('snapshot',{expectedRevision:state.serverRevision,items:pending.items},signal);
  const latest=read();
  if(latest?.id===state.id&&!latest.revoking)write({...latest,serverRevision:data.accepted});
  syncError='';return {accepted:pending.revision};
 },
 revokeRemote:async state=>{
  let status;try{status=await api('status')}catch(e){if(e.status===401)return true;throw e}
  if(!status.connected||status.binding!==state.id)return true;
  await api('disconnect',{});return true;
 }
});
function updatePanel(){if(panel?.isConnected&&!busy)render().catch(()=>{});}
window.dotappStockLink=Object.freeze({
 get enabled(){return isProduction()&&enabled&&same()&&window.dotappStockNative?.supported===true},
 offer(raw){if(!this.enabled)return;try{
  const snapshot=JSON.parse(raw);
  outbound.offer(snapshot).then(ok=>{if(!ok)syncError='Aggiornamento in attesa. Riproverà quando sei online.';updatePanel()}).catch(()=>{syncError='Sincronizzazione in attesa.'});
 }catch{syncError='Scorta non sincronizzata.'}}
});
async function refresh(){
 if(!isProduction()||!same()||!window.dotappStockNative?.supported){enabled=false;return null}
 if(!read()?.token){enabled=false;return {connected:false}}
 try{
  currentStatus=await api('status');
  const local=read();
  if(local?.revoking){enabled=false;await outbound.flush();currentStatus=await api('status');}
  enabled=!!(currentStatus.connected&&local&&!local.disabled&&!local.revoking&&local.id===currentStatus.binding);
  if(enabled){
   await outbound.flush();
   await window.dotappStockNative.request({action:'sync'});
  }
  return currentStatus;
 }catch(e){if(e.status===401)enabled=false;syncError='Collegamento temporaneamente non disponibile.';return null}
}
function elem(tag,text,cls){const node=document.createElement(tag);if(text!=null)node.textContent=text;if(cls)node.className=cls;return node}
function button(label,fn,secondary=false){
 const b=elem('button',label,secondary?'ai-secondary':'ai-primary');b.type='button';
 b.addEventListener('click',async()=>{if(busy)return;busy=true;b.disabled=true;const error=panel?.querySelector('[data-ai-error]');
  if(error)error.textContent='';
  try{await fn()}catch(e){if(error)error.textContent=e.message??'Operazione non riuscita'}finally{busy=false;b.disabled=false}
 });return b;
}
const fmt=x=>x===null?'non presente':x.sealed+' chiusi · '+x.opened+' aperti';
function dialog(){
 document.getElementById('dotapp-ai-dialog')?.remove();
 const shade=elem('div',null,'ai-shade');shade.id='dotapp-ai-dialog';
 const box=elem('section',null,'ai-box');box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','AI Connect');
 shade.append(box);document.body.append(shade);panel=box;
 shade.addEventListener('click',e=>{if(e.target===shade&&!busy){shade.remove();panel=null}});
 const esc=e=>{if(e.key==='Escape'&&!busy){shade.remove();panel=null;document.removeEventListener('keydown',esc)}};
 document.addEventListener('keydown',esc);
 render().catch(()=>{});return box;
}
async function render(){
 if(!panel?.isConnected)return;
 const box=panel;
 const status=await api('status').catch(()=>null);
 if(!box.isConnected)return;
 currentStatus=status;
 box.replaceChildren();
 const header=elem('header');header.append(elem('h2','AI Connect'));
 const close=button('Chiudi',async()=>{box.parentNode.remove();panel=null},true);header.append(close);box.append(header);
 box.append(elem('p','La scorta rimane nell’app. Vengono sincronizzati soltanto i prodotti riconosciuti del catalogo, le quantità e lo stato aperto/chiuso.','ai-note'));
 const error=elem('p',syncError,'ai-error');error.dataset.aiError='';error.setAttribute('role','status');box.append(error);
 if(!isProduction()){box.append(elem('p','Collegamento disponibile soltanto su do-tapp.it, senza reinstallazione.'));return}
 if(!same()||!window.dotappStockNative.supported){box.append(elem('p','Questo browser non supporta il salvataggio coordinato. AI Connect resta disattivato.'));return}
 if(!status){box.append(elem('p','Collegamento non disponibile. Riprova online; i dati locali sono intatti.'),button('Riprova',render));const a=elem('a','Gestisci o revoca il collegamento');a.href=SERVER+'/pair/manage';a.target='_blank';a.rel='noopener noreferrer';box.append(a);box.append(button('Dimentica collegamento revocato',async()=>{const l=read();if(!l?.token)return;try{await api('status');throw Error('Collegamento ancora attivo: revocalo prima.')}catch(e){if(e.status!==401)throw e;}write(null);clearPair();enabled=false;await render()},true));return}
 const local=read(),paired=status.connected&&local?.id===status.binding&&!local.revoking;
 if(!paired){
  box.append(elem('p','Collega la tua scorta al tuo account ChatGPT. Le proposte saranno applicate soltanto dopo la conferma in dōtapp.'));
  const p=pairing();
  if(!p){box.append(button('Inizia collegamento',async()=>{await createPair();await render()}));return;}
  box.append(elem('p','Codice da verificare: '+p.challenge.slice(0,8).toUpperCase(),'ai-good'));
  const a=elem('a','Apri autorizzazione','ai-primary');const url=new URL(SERVER+'/pair');url.searchParams.set('request',p.request);url.searchParams.set('challenge',p.challenge);a.href=url.href;a.target='_blank';a.rel='noopener noreferrer';box.append(a);
  box.append(button('Completa collegamento',completePair),button('Annulla',async()=>{clearPair();await render()},true));return;
 }
 box.append(elem('p','Collegamento attivo','ai-good'));
 box.append(elem('p',status.syncedAt?'Ultima sincronizzazione: '+new Date(status.syncedAt).toLocaleString('it-IT'):'Sincronizzazione in attesa…'));
 box.append(button('Sincronizza ora',async()=>{await window.dotappStockNative.request({action:'sync'});await outbound.flush();await render()},true));
 box.append(elem('h3','Assistenti collegati'));
 if(!status.grants.some(g=>g.id==='chatgpt-managed')){const label=elem('label');const check=document.createElement('input');check.type='checkbox';label.append(check,document.createTextNode(' Consenti anche proposte da confermare'));box.append(label,button('Ricollega ChatGPT',async()=>{await api('enable-chatgpt',{read:true,propose:check.checked});await render()}));}
 const details=elem('p','Per altri assistenti compatibili con MCP/OAuth usa questo indirizzo:');const address=elem('code',SERVER+'/mcp/scorta');details.append(document.createElement('br'),address);box.append(details,button('Copia indirizzo MCP',async()=>{await navigator.clipboard.writeText(SERVER+'/mcp/scorta')},true));
 for(const g of status.grants){
  const row=elem('div',null,'ai-item');row.append(elem('strong',g.label),elem('p',g.can_propose?'Lettura e proposte (conferma obbligatoria)':'Solo lettura'));
  const actions=elem('div',null,'ai-actions');
  actions.append(button(g.can_propose?'Solo lettura':'Consenti proposte',async()=>{await api('permissions',{id:g.id,read:true,propose:!g.can_propose});await render()},true),button('Revoca',async()=>{await api('revoke',{id:g.id});await render()},true));
  row.append(actions);box.append(row);
 }
 box.append(elem('h3','Proposte da confermare'));
 if(!status.proposals.length)box.append(elem('p','Nessuna proposta in attesa.'));
 for(const p of status.proposals){
  const block=elem('div',null,'ai-item');block.append(elem('strong',p.label));
  const review=await window.dotappStockNative.request({action:'review',proposal:p.proposal}).catch(()=>({status:'blocked'}));
  if(review.status==='already-applied'){
   block.append(elem('p','Già salvata su questo dispositivo.'),button('Aggiorna ricevuta',async()=>{await api('claim',{id:p.id});await api('ack',{id:p.id});await outbound.flush();await render()}));box.append(block);continue;
  }
  if(review.status!=='ready'){block.append(elem('p','Scorta cambiata o proposta non applicabile. Chiedi all’assistente una nuova proposta.'),button('Rifiuta',async()=>{await api('reject',{id:p.id});await render()},true));box.append(block);continue;}
  for(const c of review.changes){block.append(elem('p',c.name+'\n'+fmt(c.before)+' → '+fmt(c.after),'ai-diff'));}
  const actions=elem('div',null,'ai-actions');
  actions.append(button('Conferma e salva',async()=>{
   if(!await singlePwa())throw Error('Chiudi le altre schede di dōtapp prima di confermare. Nessun dato sarà modificato.');
   const granted=await api('claim',{id:p.id});
   if(JSON.stringify(granted.proposal)!==JSON.stringify(p.proposal))throw Error('Proposta modificata: riapri e ricontrolla.');
   const result=await window.dotappStockNative.request({action:'apply',proposal:p.proposal,review:review.review});
   if(!['applied','already-applied'].includes(result.status))throw Error('Scorta cambiata. Nessun aggiornamento applicato.');
   await api('ack',{id:p.id});
   await outbound.flush();await render();
  }),button('Rifiuta',async()=>{await api('reject',{id:p.id});await render()},true));block.append(actions);box.append(block);
 }
 box.append(button('Scollega tutto',async()=>{
  enabled=false;const ok=await outbound.disable();if(ok)clearPair();if(!ok)syncError='Revoca remota in attesa; sincronizzazione locale fermata.';await render()
 },true));
}
const style=elem('style');style.textContent=`
.ai-shade{position:fixed;inset:0;background:#22162db0;display:grid;place-items:center;z-index:2147483640;padding:12px;box-sizing:border-box;font:16px/1.45 system-ui,sans-serif;color:#31283b}
.ai-box{width:100%;max-width:460px;max-height:88dvh;overflow:auto;background:#fff;border-radius:22px;padding:20px;box-sizing:border-box;box-shadow:0 12px 50px #17112555}
.ai-box header{display:flex;align-items:center;justify-content:space-between;gap:12px}.ai-box h2{margin:0;font-size:23px}.ai-box h3{margin:20px 0 8px;font-size:17px}
.ai-box p{margin:8px 0;font-size:15px;white-space:pre-line}.ai-note{color:#866126}.ai-good{color:#356643;font-weight:700}.ai-error{color:#a12746}.ai-item{border:1px solid #e6deea;border-radius:14px;padding:12px;margin:9px 0}
.ai-primary,.ai-secondary{border:0;border-radius:12px;font:600 14px system-ui;min-height:45px;padding:10px 13px;cursor:pointer;margin:8px 0;color:#fff;background:#714f80}.ai-secondary{color:#563465;background:#f4eef6}.ai-primary:disabled,.ai-secondary:disabled{opacity:.55}
.ai-box a.ai-primary{display:inline-block;text-decoration:none}.ai-box code{overflow-wrap:anywhere;font-size:13px}.ai-actions{display:flex;gap:8px;flex-wrap:wrap}.ai-box label{display:block;font-size:15px;margin:12px 0}.ai-box input{width:20px;height:20px;vertical-align:middle}
`;document.head.append(style);
window.dotappAiConnect=Object.freeze({
 mountSettings(shade){
  if(shade.querySelector('[data-ai-connect]'))return;
  const host=shade.querySelector('.settings-actions');if(!host)return;
  const b=elem('button','🔗  AI Connect','settings-action');b.type='button';b.dataset.aiConnect='';b.onclick=dialog;
  const wrapper=elem('div');wrapper.append(b);host.append(wrapper);
 }
});
window.addEventListener('dotapp-ai-native-ready',()=>refresh());
window.addEventListener('online',()=>refresh());
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){refresh();if(panel?.isConnected&&!busy)render().catch(()=>{})}});
// Poll only while viewing the connected settings, not while the app is closed.
setInterval(()=>{if(isProduction()&&read()?.token&&document.visibilityState==='visible'&&panel?.isConnected&&!busy)render().catch(()=>{})},60000);
window.addEventListener('storage',e=>{if(e.key===storeKey){const s=read();if(!s||s.disabled||s.revoking)enabled=false;}});
refresh();
