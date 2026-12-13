// Columns are twelfths. Each rectangle is x,y,width,height on a 12 x 6 grid.
// Order: progress, timing, rate, history, compute, memory.
(()=>{
const themes=[
 ['','Cyberpunk','Street telemetry','#fbed26','#46faff','cut','0044 0442 4042 4244 8043 8343'],
 ['hunter','Predator','Thermal scan','#ff5134','#ffd585','triangle','4056 0343 0043 9032 9232 9432'],
 ['outpost','AVP','Containment sonar','#a7ff8d','#ffcf75','sonar','7056 0033 0333 3042 3242 3442'],
 ['orbit','Orbital','Flight deck','#83ccff','#e6f5ff','orbit','3056 0033 0333 8042 8242 8442'],
 ['wave','Synthwave','Sunset drive','#ff83c8','#50fdff','sun','0056 5432 5034 8042 8242 8442'],
 ['quiet','Night watch','Low light','#fac174','#d59f64','line','0083 0343 4343 8042 8242 8442'],
 ['iron','Iron Man','Reactor core','#76eeff','#ffc277','reactor','4066 0042 0242 0442 A023 A323'],
 ['tron','TRON','Light cycle','#39faff','#ff9746','circuit','0064 0462 6033 6333 9033 9333'],
 ['fallout','Fallout','Analog meter','#b3fb85','#ddffac','needle','0054 0452 5033 5333 8043 8343'],
 ['matrix','Matrix','Code rain','#65ff95','#d4ffe1','matrix','8044 8442 0042 0244 4043 4343'],
 ['blade','Blade Runner','Amber horizon','#ff9d40','#ffe7bd','bars','0063 0363 6033 6333 9033 9333'],
 ['nostromo','Nostromo','Ship terminal','#d5e6b3','#fbb55c','blocks','0043 0343 4043 4343 8043 8343'],
 ['f1','F1 Racing','Pit wall','#ff3847','#b2ff57','rpm','0074 0472 7033 7333 A023 A323'],
 ['trek','Star Trek','LCARS console','#ffbb72','#c7afff','lcars','0053 0353 5033 5333 8043 8343'],
 ['mesa','Black Mesa','Research lab','#ff852e','#e5e9ea','hex','8046 0043 0343 4042 4242 4442']
];
const get=id=>document.getElementById(id), picker=get('picker');
const main=document.querySelector('main');

const plots=Array.from(main.querySelectorAll('svg.plot'));
const load=get('loadBar').parentElement, vram=get('vramBar').parentElement;
const ids='node percent steps eta elapsed rate unit result duration avg gpu load vram temp power ram'.split(' ');
const fields=Object.fromEntries(ids.map(id=>[id,get(id)]));
const ring=get('progress');
ring.removeAttribute('id');
const progress=document.createElement('div');
progress.hidden=true;progress.id='progress';progress.style.strokeDasharray=ring.style.strokeDasharray;
document.body.append(progress);
const slot=id=>'<u data-slot="'+id+'"></u>';
const pair=(label,id)=>'<div class="pair"><label>'+label+'</label>'+slot(id)+'</div>';
function tile(name,content){
 const el=document.createElement('div');
 el.className='tile '+name;
 el.innerHTML=content;
 return el;
}
const tiles=[
 tile('meter','<div id="instrument"></div><div class="digit">'+slot('percent')+'</div><div class="stage">'+slot('node')+'</div>'),
 tile('timing',pair('Steps','steps')+pair('ETA','eta')+pair('Elapsed','elapsed')),
 tile('speed','<label>Step speed</label><div>'+slot('rate')+' '+slot('unit')+'</div>'),
 tile('trend','<div class="between"><label>Throughput</label><label>60 s</label></div>'+slot('plot')+'<div class="between">'+pair('Last','duration')+pair('Avg','avg')+'</div>'+slot('result')),
 tile('compute','<div class="between">'+slot('gpu')+slot('load')+'</div>'+slot('loadBar')+slot('gpuPlot')+'<div class="between">'+pair('Temp','temp')+pair('Power','power')+'</div>'),
 tile('memory',pair('VRAM','vram')+slot('vramBar')+pair('RAM','ram'))
];
main.replaceChildren(...tiles);
Object.assign(fields,{plot:plots[0],gpuPlot:plots[1],loadBar:load,vramBar:vram});
main.querySelectorAll('u').forEach(el=>el.replaceWith(fields[el.dataset.slot]));
get('result').hidden=true;
const svg=(content,wide=false)=>'<svg viewBox="'+(wide?'0 0 200 80':'0 0 100 100')+'" fill="none" stroke="currentColor" stroke-width="1">'+content+'</svg>';
const circle=(r,attr='')=>'<circle cx="50" cy="50" r="'+r+'" '+attr+'/>';
const path=(d,attr='')=>'<path d="'+d+'" '+attr+'/>';
const active=' class="active" pathLength="100" stroke-width="5"';
const arc=r=>circle(r,'stroke-width="5" opacity=".15"')+circle(r,active+' transform="rotate(-90 50 50)"');
const ticks=(r,n,w=1)=>circle(r,'pathLength="'+n+'" stroke-dasharray=".28 .72" stroke-width="'+w+'"');
const linear=(d,w)=>path(d,'stroke-width="'+w+'" opacity=".15"')+path(d,'class="active" pathLength="100" stroke-width="'+w+'"');
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
function instrument(type){
 switch(type){
 case 'triangle':return svg(path('M50 3 98 87H2Z','stroke-width="3" opacity=".23"')+path('M50 3 98 87H2Z',active)+path('M50 12 90 82H10Z M50 0V29 M0 93L28 76 M100 93L72 76','stroke-dasharray="3 1"')+repeat(3,i=>'<circle cx="'+(44+6*i)+'" cy="70" r="1.5" fill="currentColor"/>'));
 case 'sonar':return svg(arc(46)+ticks(41,80)+circle(33)+circle(18)+path('M2 50H98 M50 2V98 M18 18L82 82 M82 18L18 82','opacity=".28"')+'<g class="spin">'+path('M50 50L50 8A42 42 0 0 1 78 19Z','fill="currentColor" opacity=".1"')+path('M50 50L78 19')+'</g>');
 case 'orbit':return svg(circle(48,'stroke-dasharray="1 3"')+arc(40)+'<g class="spin">'+circle(45,'stroke-dasharray="24 46"')+'<circle cx="50" cy="5" r="3" fill="currentColor"/></g>'+path('M0 50H16 M84 50H100 M50 0V14 M50 86V100'));
 case 'reactor':return svg(ticks(48,120,2)+circle(43,'class="spin" stroke-width="6" stroke-dasharray="16 6.515" opacity=".65"')+ticks(37,32,3)+arc(31)+circle(25,'stroke-dasharray="30 4"')+path('M32 40H68L50 70Z','fill="currentColor" opacity=".12"'));
 case 'sun':return svg('<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#ffcd66"/><stop offset="1" stop-color="#f12faa"/></linearGradient><clipPath id="disc">'+circle(40)+'</clipPath></defs><g clip-path="url(#disc)" stroke="none" fill="url(#sky)">'+repeat(13,i=>'<rect x="5" y="'+(10+i*6.3)+'" width="90" height="'+(6-i*.28)+'"/>')+'</g>'+arc(46));
 case 'needle':return svg(path('M40 70 A60 60 0 0 1 160 70','stroke-width="4" stroke-dasharray="1 3"')+linear('M47 70 A53 53 0 0 1 153 70',3)+path('M100 70V12','id="needle" stroke-width="2"')+'<circle cx="100" cy="70" r="4" fill="currentColor"/>',true);
 case 'hex':return svg(path('M50 3 91 27V73L50 97 9 73V27Z','stroke-width="6" opacity=".2"')+path('M50 3 91 27V73L50 97 9 73V27Z',active)+path('M50 11 84 30V70L50 89 16 70V30Z','stroke-dasharray="2 1"')+ticks(29,60));
 case 'circuit':return svg(linear('M4 65H35L46 76H156L179 53V30L157 8H44L22 30V44H4',4)+path('M2 60H39L50 71H151L174 48 M56 13H154L174 33 M1 50H29V31L46 14','stroke-width=".7"'),true);
 case 'lcars':return svg(linear('M198 68H36A28 28 0 0 1 36 12H198',12)+path('M63 2V22 M75 58V78 M150 2V22 M177 58V78','stroke="#080709" stroke-width="3"'),true);
 case 'line':return svg(linear('M7 69H193',2)+path('M7 62H193','stroke-dasharray=".5 4" stroke-width="4" opacity=".55"'),true);
 case 'rpm':return svg(repeat(30,i=>path('M'+(6+i*6.35)+' 26l5 -18','class="cell" stroke-width="4"'))+path('M4 30H196','stroke="#fff" opacity=".55"'),true);
 case 'matrix':return svg(repeat(20,i=>path('M'+(5+i*10)+' 71v-10','class="cell" stroke-width="7" stroke-dasharray="2 1"')),true);
 case 'blocks':return svg(repeat(15,i=>'<rect class="cell" x="'+(4+i*13)+'" y="57" width="10" height="16" fill="currentColor"/>'),true);
 case 'bars':return svg(repeat(36,i=>path('M'+(4+i*5.45)+' 74v-'+(5+i*.7),'class="cell" stroke-width="4"')),true);
 default:return svg(arc(42)+ticks(49,100,1.5)+circle(42,'pathLength="50" stroke-width="6" stroke="#101018" stroke-dasharray=".2 .8"')+ticks(36,24));
 }
}

function paint(){
 const p=Math.max(0,Math.min(100,parseFloat(progress.style.strokeDasharray)||0));
 const gauge=get('instrument');
 gauge.querySelectorAll('.active').forEach(el=>el.style.strokeDasharray=p+' 100');
 const cells=gauge.querySelectorAll('.cell');
 cells.forEach((el,i)=>el.style.opacity=(i+1)<=Math.round(cells.length*p/100)?1:.15);
 if(get('needle'))get('needle').setAttribute('transform','rotate('+(p*1.8-90)+' 100 70)');
}
new MutationObserver(paint).observe(progress,{attributes:true,attributeFilter:['style']});
function select(id){
 const [skin,name,,a,b,kind,layout]=themes.find(t=>t[0]===id)||themes[0];
 document.body.dataset.skin=skin||'cyber';
 document.body.style.setProperty('--a',a);
 document.body.style.setProperty('--b',b);
 tiles[0].dataset.kind=kind;
 layout.split(' ').forEach((rect,i)=>{
   const [x,y,w,h]=[...rect].map(v=>parseInt(v,16));
   tiles[i].style.gridArea=[y+1,x+1,y+h+1,x+w+1].join('/');
   tiles[i].dataset.w=w;tiles[i].dataset.h=h;
 });
 get('instrument').innerHTML=instrument(kind);
 paint();
 for(const el of get('choices').children)el.setAttribute('aria-pressed',String(el.value===skin));
 get('themes').textContent='◈ '+name;
 try{localStorage.setItem('edge-skin',skin)}catch{}
}
const rain=document.createElement('aside');
rain.setAttribute('aria-hidden','true');
rain.innerHTML=repeat(48,i=>'<em style="animation-delay:-'+(i*2.43%9)+'s;animation-duration:'+(7+i%6)+'s">'+repeat(20,j=>'01アオカサミヌメナケシハリフ'[(i*7+j*j+3*j)%15])+'</em>');
document.body.prepend(rain);
for(const [id,name,detail,a,b] of themes){
 const el=document.createElement('button');
 el.value=id;
 el.innerHTML='<b style="background:linear-gradient(110deg,'+a+' 65%,'+b+' 65%)"></b>'+name+'<small>'+detail+'</small>';
 el.onclick=()=>{select(id);picker.close()};
 get('choices').append(el);
}
let saved='';
try{saved=localStorage.getItem('edge-skin')}catch{}
select(new URLSearchParams(location.search).get('theme')??saved);
get('themes').onclick=()=>picker.showModal();
get('closePicker').onclick=()=>picker.close();
})();
