/* Private acceptance prototype, no networking and no storage writes. The native app must supply its own current inventory and persist atomically with the receipt. */
const MAX=9999;
const own=(o,k)=>Object.hasOwn(o,k);
const int=x=>Number.isSafeInteger(x)&&x>=0&&x<=MAX;
const exact=(obj,keys)=>obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).sort().join('|')===keys.slice().sort().join('|');
const copy=value=>structuredClone(value);
const fail=message=>{throw new Error(message)};
function count(r){const sealed=r.stock,opened=r.openedQuantity??(r.opened===true?1:0);if(!int(sealed)||!int(opened)||sealed+opened>MAX||r.quantitySet!==true)fail('UNSET_OR_INVALID_COUNT');return {sealed,opened};}
const same=(a,b)=>a.sealed===b.sealed&&a.opened===b.opened;
const validCount=x=>exact(x,['sealed','opened'])&&int(x.sealed)&&int(x.opened)&&x.sealed+x.opened<=MAX;
function indexRows(rows){if(!Array.isArray(rows))fail('INVALID_INVENTORY');const by=new Map();const ids=new Set();for(const r of rows){if(typeof r.id!=='string'||ids.has(r.id))fail('DUPLICATE_ROW');ids.add(r.id);if(typeof r.catalogProductId==='string'&&r.catalogProductId){if(by.has(r.catalogProductId))fail('AMBIGUOUS_PRODUCT');by.set(r.catalogProductId,r);}}return {by,ids};}
function plan(proposal,rows,catalog,receipts,localDate){
 if(!exact(proposal,['version','id','operations'])||proposal.version!==1||typeof proposal.id!=='string'||!/^proposal-[a-zA-Z0-9_-]{16,80}$/.test(proposal.id)||!Array.isArray(proposal.operations)||proposal.operations.length<1||proposal.operations.length>30)fail('INVALID_PROPOSAL');
 const prior=receipts[proposal.id];if(prior){if(prior!==JSON.stringify(proposal))fail('ID_REUSED_WITH_DIFFERENT_CONTENT');return {status:'already-applied',changes:[]};}
 const {by,ids}=indexRows(rows);const next=copy(rows),nextIndex=indexRows(next).by;const seen=new Set(),changes=[];if(!/^\d{4}-\d{2}-\d{2}$/.test(localDate))fail('BAD_LOCAL_DATE');
 for(const op of proposal.operations){
  if(!exact(op,['productId','kind','expected','value'])||typeof op.productId!=='string'||!catalog.has(op.productId)||seen.has(op.productId)||!['add','set'].includes(op.kind)||!validCount(op.value)||!(op.expected===null||validCount(op.expected)))fail('INVALID_OPERATION');
  seen.add(op.productId);const product=catalog.get(op.productId),existing=by.get(op.productId),actual=existing?count(existing):null;if((actual===null)!==(op.expected===null)||actual&&!same(actual,op.expected))return {status:'conflict',productId:op.productId,expected:op.expected,current:actual};
  const base=actual??{sealed:0,opened:0};const resulting=op.kind==='set'?copy(op.value):{sealed:base.sealed+op.value.sealed,opened:base.opened+op.value.opened};if(!validCount(resulting)||!existing&&resulting.sealed+resulting.opened===0)fail('INVALID_ENDING_COUNT');
  const target=nextIndex.get(op.productId);if(target){if(!target.trackOpening&&resulting.opened>0)fail('OPENING_NOT_TRACKED');target.stock=resulting.sealed;target.openedQuantity=resulting.opened;target.opened=resulting.opened>0;
   if(resulting.opened===0)delete target.openedDate;else if(op.kind==='set'||base.opened===0)target.openedDate=localDate;
   // Preserve the effective legacy automatic-shopping preference without triggering the old sealed-reserve migration.
   if(target.autoShoppingEnabled==null&&target.targetReserve>target.stock&&target.stock+target.openedQuantity>0)target.autoShoppingEnabled=(target.targetReserve??1)>0;
  }else{const id='proposal:'+proposal.id+':'+String(changes.length);if(ids.has(id))fail('ID_COLLISION');if(!product.trackOpening&&resulting.opened>0)fail('OPENING_NOT_TRACKED');next.push({id,name:product.name,category:product.category,unit:product.unit,stock:resulting.sealed,opened:resulting.opened>0,openedQuantity:resulting.opened,...(resulting.opened>0?{openedDate:localDate}:{}),quantitySet:true,trackOpening:product.trackOpening,targetReserve:1,autoShoppingEnabled:false,shoppingQuantity:0,shoppingDismissed:false,manualShopping:false,notes:'',catalogProductId:op.productId});}
  changes.push({productId:op.productId,name:product.name,before:actual,after:resulting});
 }
 return {status:'ready',changes,next,receipt:JSON.stringify(proposal)};
}
export function preview(proposal,state,catalog,localDate){const result=plan(proposal,state.inventory,catalog,state.receipts,localDate);if(result.status!=='ready')return result;return {status:'ready',changes:result.changes,review:JSON.stringify({proposal,changes:result.changes})};}
export function applyConfirmed(proposal,state,catalog,localDate,review,confirmed=false){if(confirmed!==true)fail('EXPLICIT_CONFIRMATION_REQUIRED');const result=plan(proposal,state.inventory,catalog,state.receipts,localDate);if(result.status!=='ready')return {status:result.status,...(result.status==='conflict'?{productId:result.productId,current:result.current,expected:result.expected}:{})};if(review!==JSON.stringify({proposal,changes:result.changes}))return {status:'review-required'};return {status:'applied',state:{...copy(state),inventory:result.next,receipts:{...state.receipts,[proposal.id]:result.receipt}}};}
