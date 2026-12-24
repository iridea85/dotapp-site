import {coordinator} from './stock-coordinator.mjs';
import {preview,applyConfirmed} from './stock-proposal.mjs';
import {normalize} from './relay-normalize.mjs';
const catalog = await (await fetch(new URL('./catalog.json',import.meta.url),{cache:'force-cache'})).json();
const known = new Set(catalog.map(p=>p.id));
const names = new Map(),identity=n=>normalize(n).replaceAll(' ','');
for(const p of catalog)for(const n of [p.name,p.nameIt,...p.aliases,...(p.id==='official-it:dōTERRA Air™'?['Air']:[])]){
 const k=identity(n);if(!names.has(k))names.set(k,new Set());names.get(k).add(p.id);
}
function catalogKey(r){
 if(r.catalogProductId)return known.has(r.catalogProductId)?r.catalogProductId:null;
 const found=names.get(identity(r.name??''));return found?.size===1?[...found][0]:null;
}
export function calculate(input){
 const {action,proposal,review,localDate}=input;
 if (!['review','apply'].includes(action)) throw Error('INVALID_ACTION');
 const products=new Map(input.catalog.map(p=>[p.id,p]));
 // Normalize only an unambiguous legacy row identity for planning. Keep
 // arbitrary personal data and restore the original missing identity afterwards.
 const originals=new Map(input.inventory.map(row=>[row.id,row]));
 // An old row may contain sealed rather than stock and legacy no quantitySet.
 const inventory=input.inventory.map(row=>{
  const id=catalogKey(row);
  return {...row, ...(id&&!row.catalogProductId?{catalogProductId:id}:{}),
   ...(row.stock==null&&Number.isSafeInteger(row.sealed)?{stock:row.sealed}:{}),
   ...(row.quantitySet===undefined?{quantitySet:true}:{}),
   ...(row.trackOpening===undefined?{trackOpening:true}:{})};
 });
 const state={inventory,receipts:input.receipts};
 if(action==='review')return preview(proposal,state,products,localDate);
 const result=applyConfirmed(proposal,state,products,localDate,review,true);
 if(result.status!=='applied')return result;
 // Non-target records must remain byte-equivalent at the JSON value level.
 const targets=new Set(proposal.operations.map(o=>o.productId));
 const next=result.state.inventory.map(row=>{
   const original=originals.get(row.id);
   if(!original)return row;
   if(!targets.has(catalogKey(original)))return original;
   if(!original.catalogProductId)delete row.catalogProductId;
   // Same restock reevaluation as Flutter's manual change path.
   row.shoppingDismissed=false;
   // Do not change any manual preferences unless the legacy planner requires
   // migration to preserve their effective meaning.
   return row;
 });
 // Never forget applied IDs automatically: when the bounded receipt store
 // fills up, require maintenance instead of allowing an old proposal replay.
 if(Object.keys(result.state.receipts).length>1000)throw Error('RECEIPT_LIMIT');
 return {status:'applied',inventory:next,receipts:result.state.receipts};
}
let bridge=null;
const supported=!!navigator.locks?.request;
const c=supported?coordinator(localStorage,navigator.locks):null;
const status=async fn=>{try{await fn();return 'ok'}catch(e){return String(e.message??e)}};
window.dotappStockNative=Object.freeze({
 supported,
 recover:()=>status(()=>c.recover()),
 commit:(expected,changes)=>status(()=>c.commit(JSON.parse(expected),JSON.parse(changes))),
 register:fn=>{bridge=fn;window.dispatchEvent(new Event('dotapp-ai-native-ready'))},
 calculate:raw=>JSON.stringify(calculate(JSON.parse(raw))),
 request:async request=>{if(!bridge)return {status:'loading'};return JSON.parse(await bridge(JSON.stringify(request)))},
 backup:fn=>c?c.backup(fn):Promise.resolve().then(fn)
});
