// Evolved from the recovered queue: durable state and a cross-tab lock are injected.
// Local inventory is never written here. Only the dedicated link-state store changes.
export function makeOutbound({read,write,request,revokeRemote,withLock}) {
 let active;
 const exclusive=fn=>withLock(fn);
 async function flushLocked(){
  const state=read();if(!state)return;
  if(state.revoking){try{if(await revokeRemote(state)){write(null);return true;}}catch{}return false;}
  if(state.disabled||!state.pending)return true;
  const pending=state.pending,abort=new AbortController();active=abort;
  try{
   const response=await request(state,pending,abort.signal),latest=read();
   if(response?.accepted===pending.revision&&latest?.id===state.id&&!latest.revoking&&latest.pending?.revision===pending.revision){write({...latest,pending:null,sent:pending.items});return true;}
  }catch{}finally{if(active===abort)active=undefined;}
  return false;
 }
 const flush=()=>exclusive(flushLocked);
 return {
  offer(offered){return exclusive(async()=>{
   const items=typeof offered==='function'?offered():offered;
   const state=read();if(!state||state.disabled||state.revoking)return false;
   if(JSON.stringify(items)!==JSON.stringify(state.pending?.items??state.sent)){const revision=state.revision+1;write({...state,revision,pending:{revision,items}});}
   return flushLocked();
  });},flush,
  disable(){active?.abort();return exclusive(async()=>{const state=read();if(!state)return true;write({...state,disabled:true,revoking:true,pending:null});return flushLocked();});}
 };
}
