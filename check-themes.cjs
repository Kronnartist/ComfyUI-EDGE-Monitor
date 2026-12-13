const fs=require('node:fs'),path=require('node:path'),url=require('node:url'),assert=require('node:assert/strict');
const file=path.join(__dirname,'theme-check.tmp.html');
const check=async()=>{
 const out=[];
 try {
 const $=id=>document.getElementById(id);
 for(const b of $('choices').children){
   $('themes').click();
   const menu=$('picker').scrollHeight-$('picker').clientHeight;
   b.click();
   draw({running:true,value:7,max:10,rate:1/43.31,node:'Stage progress',elapsed:125000,duration:200000,average:200000,completed:15,failed:0,backend:true,live:true,pending:0,gpu:{name:'NVIDIA GeForce RTX 5090',load:100,used:22895,total:32607,power:489,temp:67},memory:68052938752,ram:36500000000});
   await Promise.resolve();
   const clips=[...document.querySelectorAll('.tile,.pair,header,footer,#choices button,.between')].filter(el=>el.scrollHeight>el.clientHeight+2||el.scrollWidth>el.clientWidth+2).map(el=>[el.className,el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight]);
   const gauge=document.querySelector('#instrument .active');
   out.push([b.value,menu,clips,$('percent').textContent,gauge?gauge.style.strokeDasharray:document.querySelectorAll('.cell[style*="opacity: 1;"]').length]);
 }
 }catch(err){out.push(String(err))}
 document.body.innerHTML='<pre>'+JSON.stringify(out)+'</pre>'
};
fs.writeFileSync(file,fs.readFileSync('demo.html','utf8')+'<script>('+check+')()</script>');
try{
 for(const size of ['2560,720','1707,480']){
 const r=require('node:child_process').spawnSync(process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless','--no-first-run','--disable-gpu','--disable-background-networking','--user-data-dir='+require('os').tmpdir()+'/edge-check-'+Date.now(),'--window-size='+size,'--virtual-time-budget=300','--dump-dom',url.pathToFileURL(file).href],{encoding:'utf8',windowsHide:true,timeout:15000});
 const rows=JSON.parse(r.stdout.match(/<pre>(.*?)<\/pre>/)[1]);
 console.log(size,JSON.stringify(rows.filter(row=>row[1]||row[2].length||row[3]!=='70%'||!row[4])));
 assert.equal(rows.length,15);
 assert.ok(rows.every(row=>!row[1]&&!row[2].length&&row[3]==="70%"&&row[4]),JSON.stringify(rows));
 }
}finally{fs.unlinkSync(file)}
