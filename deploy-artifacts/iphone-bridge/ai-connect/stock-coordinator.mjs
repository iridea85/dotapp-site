// Adapted from the verified transaction adapter. All app preference writes use
// native Flutter's planner; the journal only commits its proven key/value set.
export const LOCK='dotapp-inventory-exclusive-v1';
export const names=['doterra_inventory_v2','oils_inventory_v1','doterra_catalog_shopping_v1','doterra_custom_products_v1','doterra_ai_receipts_v1'];
export const JOURNAL='dotapp_stock_proposal_journal_v2';
const physical=k=>'flutter.'+k;
const exact=(s)=>s===null||typeof s==='string';
const wire=v=>v===null?null:JSON.stringify(v);
const equal=(a,b)=>a===b;
const fail=e=>{throw Error(e)};
function validateMap(m,all=false,physicalNames=false){
  if(!m||typeof m!=='object'||Array.isArray(m))fail('INVALID_TRANSACTION');
  const keys=physicalNames?names.map(physical):names;
  if(Object.keys(m).some(k=>!keys.includes(k)||!exact(m[k]))||(all&&Object.keys(m).length!==keys.length))fail('INVALID_TRANSACTION');
}
function saveExact(storage,k,v){if(v===null)storage.removeItem(k);else storage.setItem(k,v);if(storage.getItem(k)!==v)fail('WRITE_FAILED');}
function current(storage){return Object.fromEntries(names.map(k=>[physical(k),storage.getItem(physical(k))]));}
function recovery(storage){
  const raw=storage.getItem(JOURNAL);
  if(raw===null)return;
  const j=JSON.parse(raw);
  if(j.version!==2||Object.keys(j).sort().join(',')!=='after,before,version')fail('INVALID_JOURNAL');
  validateMap(j.before,true,true);validateMap(j.after,true,true);
  const a=current(storage);
  for(const key of Object.keys(a)) if(a[key]!==j.before[key]&&a[key]!==j.after[key])fail('CONCURRENT_LEGACY_WRITE_REQUIRES_REVIEW');
  for(const key of Object.keys(a)){
    if(a[key]!==j.after[key])saveExact(storage,key,j.after[key]);
  }
  saveExact(storage,JOURNAL,null);
}
export function coordinator(storage,locks){
  if(typeof locks?.request!=='function')fail('SAFE_LOCK_UNAVAILABLE');
  const run=fn=>locks.request(LOCK,{mode:'exclusive'},()=>{recovery(storage);return fn();});
  return {
    recover:()=>run(()=>true),
    commit:(expected,changes)=>run(()=>{
      validateMap(expected,true);validateMap(changes);
      const before=current(storage);
      for(const k of names) if(!equal(before[physical(k)],wire(expected[k])))fail('STALE_SNAPSHOT');
      const after={...before};
      for(const [k,v] of Object.entries(changes)) after[physical(k)]=wire(v);
      if(JSON.stringify(before)===JSON.stringify(after))return true;
      saveExact(storage,JOURNAL,JSON.stringify({version:2,before,after}));
      recovery(storage);
      if(JSON.stringify(current(storage))!==JSON.stringify(after))fail('READBACK_FAILED');
      return true;
    }),
    backup:fn=>run(fn)
  };
}
