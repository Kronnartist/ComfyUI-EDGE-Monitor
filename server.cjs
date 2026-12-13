const http=require('node:http');
const {execFile}=require('node:child_process');
const os=require('node:os');
const page=require('node:fs').readFileSync(__dirname+'/panel.html');

class Tracker {
  completed=0;
  failed=0;
  totalMs=0;
  timed=0;
  reset(id=null,start=null){
    Object.assign(this,{id,start,node:null,value:null,max:null,rate:null,samples:[]});
  }
  event({type,data:d},now=Date.now()){
    if(!d)return;
    if(type==='execution_start'){
      this.reset(d.prompt_id,now);

      return;
    }
    if(!['executing','progress','execution_error','execution_success','execution_interrupted'].includes(type))return;
    if(d.prompt_id && d.prompt_id!==this.id)this.reset(d.prompt_id);
    if(type.startsWith('execution_')||d.node===null){
      if(this.id)this.duration=this.start==null?null:now-this.start;
      if(type==='execution_success'){
        this.completed++;
        if(this.duration!=null){this.totalMs+=this.duration;this.timed++}
      }
      if(type==='execution_error')this.failed++;
      this.result=({execution_error:'Failed',execution_interrupted:'Interrupted',execution_success:'Completed'})[type]||this.result;
      this.reset();
      return;
    }
    const node=d.node??this.node;
    if(type==='executing'||this.node!==node||this.max!==d.max||d.value<this.value){
      this.node=node;
      this.samples=[];
      this.rate=this.value=this.max=null;
    }
    if(type!=='progress'||!(d.max>0)||d.value===this.value)return;
    this.value=d.value;
    this.max=d.max;
    this.samples.push([now,d.value]);
    if(this.samples.length>9)this.samples.shift();
    const [time,step]=this.samples[0];
    if(now>time)this.rate=(d.value-step)*1000/(now-time);
  }
}
module.exports=Tracker;
if(require.main===module)main();

function main(){
  const port=Number(process.env.EDGE_PORT||8791),host='127.0.0.1:'+port;
  const t=new Tracker();
  const desktop=new (require('./desktop.cjs').Desktop)();
  t.reset();
  let backend,ws,gpu,graph={},pending=null,running=false;
  function hardware(){
    execFile('nvidia-smi',['--query-gpu=name,utilization.gpu,temperature.gpu,memory.used,memory.total,power.draw','--format=csv,noheader,nounits'],{windowsHide:true,timeout:4000},(err,out)=>{
      gpu=null;
      if(!err&&out.trim()){
        const [name,...values]=out.trim().split(/\r?\n/)[0].split(', ');
        const [load,temp,used,total,power]=values.map(Number);
        gpu={name,load,temp,used,total,power};
      }
      setTimeout(hardware,2000);
    });
  }
  hardware();
  function connect(){
    const socket=ws=new WebSocket(backend.replace('http:','ws:')+'/ws');
    socket.onmessage=e=>{
      if(ws!==socket||typeof e.data!=='string')return;
      try{
        const event=JSON.parse(e.data);
        const id=event.data?.prompt_id;
        if(id&&desktop.finished.has(id))return;
        t.event(event);
        if(id&&['execution_success','execution_error','execution_interrupted'].includes(event.type))desktop.finished.add(id);
      }catch{}
    };
    socket.onclose=()=>{if(ws===socket){ws=null;t.reset()}};
    socket.onerror=()=>socket.close();
  }
  async function poll(){
    for(const url of backend?[backend]:(process.env.COMFY_PORT?[Number(process.env.COMFY_PORT)]:[8188,8000]).map(p=>'http://127.0.0.1:'+p)){
      try{
        const response=await fetch(url+'/queue',{signal:AbortSignal.timeout(3000)});
        const {queue_running,queue_pending}=await response.json();
        if(!Array.isArray(queue_running)||!Array.isArray(queue_pending))throw Error();
        backend=url;
        if(!ws)connect();
        pending=queue_pending.length;
        running=queue_running.length>0;
        graph=queue_running[0]?.[2]||{};
        if(t.id&&t.id!==queue_running[0]?.[1])t.reset();
        await desktop.update(url,queue_running[0],t).catch(()=>{});
        break;
      }catch{
        backend=null;
        ws?.close();ws=null;t.reset();graph={};pending=null;running=false;
      }
    }
    setTimeout(poll,backend?1500:3000);
  }
  poll();
  http.createServer((req,res)=>{
    res.setHeader('Cache-Control','no-store');
    const widget=req.url==='/widget';
    if(!widget)res.setHeader('X-Frame-Options','DENY');
    if(req.headers.host!==host||req.method!=='GET'||(!widget&&req.headers['sec-fetch-site']==='cross-site')){res.writeHead(403);return res.end()}
    if(req.url==='/themes.css'||req.url==='/themes.js'){
      res.setHeader('Content-Type',req.url.endsWith('css')?'text/css':'text/javascript');
      return res.end(require('node:fs').readFileSync(__dirname+req.url));
    }
    if(widget||req.url==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(widget?page.toString().replace('</style>','#full{display:none}</style>'):page)}
    if(req.url!=='/status'){res.writeHead(404);return res.end()}
    const view=backend?desktop.display(t):t;
    const n=graph[t.node];
    res.setHeader('Content-Type','application/json');
    res.end(JSON.stringify({backend,live:ws?.readyState===1,running:running||!!t.id,pending,
      node:n?._meta?.title||n?.class_type||(t.node!=null?'Node '+t.node:view.node),
      value:view.value,max:view.max,rate:view.rate,elapsed:view.start?Math.max(0,Date.now()-view.start):null,
      completed:t.completed,failed:t.failed,average:t.timed?t.totalMs/t.timed:null,result:t.result,duration:t.duration,gpu,ram:os.totalmem()-os.freemem(),memory:os.totalmem()}));
  }).listen(port,'127.0.0.1',()=>{
    console.log('Monitor at http://'+host+' · Ctrl+C to stop');
    if(process.argv.includes('--open'))execFile('cmd.exe',['/c','start','','http://'+host]);
  });
}
