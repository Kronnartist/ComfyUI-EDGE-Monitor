/** Read only numeric progress from ComfyUI's local, rolling console buffer.
 * Desktop targets WebSocket events to the submitting client. Never join that
 * client's session or forward raw console messages to the dashboard.
 */
function progress(entries, since) {
  for (let i=entries.length-1;i>=0;i--) {
    const {t,m}=entries[i];
    const stamp=Date.parse(t);
    if(!Number.isFinite(stamp))continue;
    if(stamp<since || /Prompt executed in /.test(m))break;
    const match=/(\d+)\s*\/\s*(\d+)\s*\[[\d:]+<[^,\]]+,\s*([\d.]+|\?)\s*(it\/s|s\/it)/.exec(m);
    if(!match)continue;
    const [,v,n,speed,unit]=match;
    if(+n<=0 || +v>+n)continue;
    const rate=+speed>0?(unit==='s/it'?1/+speed:+speed):null;
    return {value:+v,max:+n,rate,stamp};
  }
  return null;
}
class Desktop {
  id=null;
  start=null;
  sample=null;
  lastEnd=0;
  seen=new Set();
  finished=new Set();
  async update(url,item,tracker) {
    const id=item?.[1]??null;
    const get=async path=>{
      const r=await fetch(url+path,{signal:AbortSignal.timeout(2200)});
      if(!r.ok)throw Error('Unavailable');
      return r.json();
    };
    if(id!==this.id||!this.initialized){
      const old=this.id;
      this.id=id;
      this.sample=null;
      this.start=null;
      if(id)this.seen.add(id);
      if(old&&!this.finished.has(old))this.waiting=old;
    }
    if(!this.initialized||this.waiting){
      const history=await get('/history?max_items=1').catch(()=>null);
      if(history){
        this.initialized=true;
        for(const [key,job] of Object.entries(history))this.record(key,job,tracker);
      }
      if(this.waiting){
        const key=this.waiting;
        const h=await get('/history/'+encodeURIComponent(key)).catch(()=>null);
        if(h?.[key])this.record(key,h[key],tracker);
        if(h)this.waiting=null;
      }
    }
    if(!id){
      if(this.lastEnd && this.checkedEnd!==this.lastEnd){
        const log=await get('/internal/logs/raw').catch(()=>null);
        if(log?.entries){
          this.checkedEnd=this.lastEnd;
          const recent=log.entries.filter(e=>Date.parse(e.t)<=this.lastEnd && !/Prompt executed in /.test(e.m));
          const sample=progress(recent,this.lastStart);
          this.lastSample=tracker.result==='Completed'&&sample?.value===sample?.max?sample:null;
        }
      }
      return;
    }
    const created=Number(item[3]?.create_time);
    this.start??=Math.max(created||Date.now(),this.lastEnd);
    if(tracker.id===id&&tracker.node!=null)return;
    const log=await get('/internal/logs/raw').catch(()=>null);
    if(!log?.entries)return;
    const sample=progress(log.entries,this.start);
    if(sample)this.sample=sample;
  }
  record(id,job,tracker){
    const messages=job.status?.messages||[];
    const start=messages.find(([name])=>name==='execution_start')?.[1]?.timestamp;
    const end=messages.find(([name])=>['execution_success','execution_error','execution_interrupted'].includes(name));
    if(!end)return;
    const [type,{timestamp}]=end;
    this.lastEnd=Math.max(timestamp,this.lastEnd);
    this.lastStart=start??timestamp;
    if(this.finished.has(id))return;
    this.finished.add(id);
    tracker.duration=start!=null?timestamp-start:null;
    tracker.result={execution_success:'Completed',execution_error:'Failed',execution_interrupted:'Interrupted'}[type];
    if(!this.seen.has(id))return;
    if(type==='execution_success'){
      tracker.completed++;
      if(tracker.duration!=null){tracker.totalMs+=tracker.duration;tracker.timed++}
    }
    if(type==='execution_error')tracker.failed++;
  }
  display(t){
    if(t.node!=null)return t;
    if(!this.id){
      if(!this.lastSample||t.result!=='Completed')return t;
      return {...this.lastSample,node:'Last stage',start:null};
    }
    const sample=this.sample;
    const done=sample&&sample.value===sample.max;
    return {node:sample?(done?'Stage complete':'Stage progress'):'Processing',
      value:sample?.value??null,max:sample?.max??null,rate:sample?.rate??null,start:t.start??this.start};
  }
}
module.exports={Desktop,progress};
