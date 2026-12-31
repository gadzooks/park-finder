// @ts-check
// The page: quiz, park list, park pages, passport, backpack, accounts and adding visits from photos.
// guide.js (a classic script) runs first and leaves GUIDE behind. photos.js is imported only when needed.
/* ---------- The flowchart: [question, answer, next, answer, next, ...]; a string is a destination ---------- */
const TREE=['Do you want to visit a national park?',
'Yes',['Do you want to drive there from the lower 48?',
 'Yes',['Which mountain and forest combo do you want?',
  'Mountains and forests',['Do you want pine or broadleaf forests?',
   'Pine',['Do you want glaciers?',
    'Yes',['Do you want rainforest?',
     'Yes',['Do you want a long or short visit?','Long','Olympic','Short','Mount Rainier'],
     'No',['Do you want a road across the top?',
      'Yes',['Do you want to feel like you might drive off a cliff?','Yes','Glacier','No','Rocky Mountain'],
      'No',['Do you want it to be more or less accessible?','More','Grand Teton','Less','North Cascades']]],
    'No',['Do you want active volcanism?',
     'Yes',['Do you want it to be more or less famous?','More','Yellowstone','Less','Lassen Volcanic'],
     'No',['Do you want a special type of forest?',
      'Yes',['Do you want it to be big or (extra) ancient?','Big',['Do you want to focus on trees or mountains?','Trees','Sequoia','Mountains','Kings Canyon'],'Ancient','Great Basin'],
      'No',['Do you want desert?',
       'Yes',['Do you want stagecoaches or hoodoos?','Stagecoaches','Guadalupe Mountains','Hoodoos','Chiricahua'],
       'No',['Do you want a canyon?','Yes',['Do you want a river?','Yes','Black Canyon of the Gunnison','No','Yosemite'],'No','Crater Lake']]]]],
   'Broadleaf',['Do you want a long or short visit?','Long',['Do you want it to be more or less accessible?','More','Shenandoah','Less','Great Smoky Mountains'],'Short','New River Gorge']],
  'Mountains, no forests',['Where are the mountains?',
   'Near',['Do you want more canyons or rock formations?',
    'Canyons',['Do you want them to be more or less barren?',
     'More',['Do you want it to be more or less famous?','More','Grand Canyon','Less','Canyonlands'],
     'Less',['Do you want it to be more or less accessible?','More','Zion','Less','Big Bend']],
    'Both','Capitol Reef',
    'Rocks',['Do you want them to be more vertical or horizontal?',
     'Vertical',['Do you want pinnacles or hoodoos?','Pinnacles','Pinnacles','Hoodoos','Bryce Canyon'],
     'Horizontal',['Do you prefer stripes or curves?','Stripes','Badlands','Curves','Arches']]],
   'Far',['Do you want to focus on sand?','Yes',['Do you want white or brown sand?','White','White Sands','Brown','Great Sand Dunes'],'No','Death Valley']],
  'Forests, no mountains',['Do you want a special type of forest?',
   'Yes',['Do you want it to be big or swampy?','Big','Redwood','Swampy',['Do you want it to be coastal?','Yes','Everglades','No','Congaree']],
   'No',['Do you want it to be coastal?',
    'Yes',['Do you want a lake or an ocean?','Lake','Indiana Dunes','Ocean','Acadia'],
    'No',['Do you prefer hot springs or history?','Hot springs','Hot Springs','History','Cuyahoga Valley']]],
  'Neither one',['Do you want caves?',
   'Yes',['How do you want your caves?','Big','Carlsbad Caverns','Wet','Mammoth Cave','Windy','Wind Cave'],
   'No',['Do you want to focus on buildings?',
    'Yes',['Do you want them to be ancient or modern?','Ancient',['Do you want them to be standing or gone?','Standing','Mesa Verde','Gone','Cahokia Mounds'],'Modern','Gateway Arch'],
    'No',['Do you want dead trees or not trees?',
     'Dead trees',['Do you prefer plains or desert?','Plains','Theodore Roosevelt','Desert','Petrified Forest'],
     'Not trees',['Do you want cactus or yucca?','Cactus','Saguaro','Yucca','Joshua Tree']]]]],
 'No',['Do you want something tropical?',
  'Yes',['Do you want volcanoes?',
   'Yes',['Are these volcanoes active or dormant?','Active','Hawaiʻi Volcanoes','Dormant','Haleakalā'],
   'No',['Do you want forts and shipwrecks?','Yes','Dry Tortugas','No',['Do you want resorts?','Yes','Virgin Islands','No',['Do you want swamps or mountains?','Swamps','Biscayne','Mountains','American Samoa']]]],
  'No',['Do you want something arctic?',
   'Yes',['How tall do you want your mountains?',
    'Not tall','Kobuk Valley',
    'Tall',['Do you want more or fewer brown bears?',
     'More',['Do you want rainforest?','Yes','Lake Clark','No','Katmai'],
     'Fewer',['Do you want fjords?','Yes',['Do you want it to be reachable by car?','Yes','Kenai Fjords','No','Glacier Bay'],'No','Gates of the Arctic']],
    'Super tall',['Do you want easier wildlife viewing?','Yes','Denali','No','Wrangell–St. Elias']],
   'No',['Do you want forests?','Yes',['Do you like multi-day hikes?','Yes','Isle Royale','No','Voyageurs'],'No','Channel Islands']]]],
'No','State and local parks'];

/** @typedef {{name: string, state: string, states: string[], art: string, also: string, extra: boolean, id: string, path?: string[][], words?: string}} Park  path and words are filled in from the quiz */
/* name | state | drawing | extra search words */
const PARKS=`Acadia|Maine|coast
American Samoa|American Samoa|tropical beach
Arches|Utah|arch
Badlands|South Dakota|striped hills
Big Bend|Texas|canyon|desert
Biscayne|Florida|tropical beach
Black Canyon of the Gunnison|Colorado|gorge
Bryce Canyon|Utah|spires
Canyonlands|Utah|canyon
Capitol Reef|Utah|striped hills
Carlsbad Caverns|New Mexico|cave
Channel Islands|California|coast
Chiricahua|Arizona|spires
Congaree|South Carolina|swamp
Crater Lake|Oregon|lake
Cuyahoga Valley|Ohio|waterfall
Death Valley|California|dunes|desert
Denali|Alaska|peaks
Dry Tortugas|Florida|tropical beach
Everglades|Florida|swamp
Gates of the Arctic|Alaska|peaks
Gateway Arch|Missouri|steel arch
Glacier|Montana|lake
Glacier Bay|Alaska|ice
Grand Canyon|Arizona|canyon
Grand Teton|Wyoming|peaks
Great Basin|Nevada|forest
Great Sand Dunes|Colorado|dunes
Great Smoky Mountains|Tennessee and North Carolina|ridges
Guadalupe Mountains|Texas|ridges
Haleakalā|Hawaii|volcano
Hawaiʻi Volcanoes|Hawaii|volcano
Hot Springs|Arkansas|geyser
Indiana Dunes|Indiana|dunes
Isle Royale|Michigan|lake
Joshua Tree|California|yucca|desert
Katmai|Alaska|volcano
Kenai Fjords|Alaska|ice
Kings Canyon|California|gorge
Kobuk Valley|Alaska|dunes
Lake Clark|Alaska|lake
Lassen Volcanic|California|volcano
Mammoth Cave|Kentucky|cave
Mesa Verde|Colorado|cliff houses
Mount Rainier|Washington|peaks
New River Gorge|West Virginia|gorge
North Cascades|Washington|peaks
Olympic|Washington|forest
Petrified Forest|Arizona|striped hills
Pinnacles|California|spires
Redwood|California|giant trees
Rocky Mountain|Colorado|peaks
Saguaro|Arizona|cactus|desert
Sequoia|California|giant trees
Shenandoah|Virginia|ridges
Theodore Roosevelt|North Dakota|striped hills
Virgin Islands|U.S. Virgin Islands|tropical beach
Voyageurs|Minnesota|lake
White Sands|New Mexico|dunes|desert
Wind Cave|South Dakota|cave
Wrangell–St. Elias|Alaska|ice
Yellowstone|Wyoming, Montana and Idaho|geyser
Yosemite|California|waterfall
Zion|Utah|gorge
Cahokia Mounds|Illinois|ridges`.split('\n').map(l=>{const [name,state,art,also='']=l.split('|');return/** @type {Park} */({name,state,states:state.split(/, | and /),art,also,extra:name==='Cahokia Mounds',id:fold(name).replace(/[^a-z]+/g,'-')})});
const LOOKS={trail:'Trailhead',night:'Night sky',desert:'Desert dusk',glacier:'Glacier'};

function fold(s){return s.normalize('NFD').replace(/[\u0300-\u036fʻ]/g,'').toLowerCase()}
/** Elements by id. Typed loosely: the page knows which element each id is. @type {(id: string) => any} */
const $=id=>document.getElementById(id);
/** @type {(sel: string) => HTMLElement | null} */
const one=sel=>document.querySelector(sel);
/** @type {(sel: string) => NodeListOf<HTMLElement>} */
const all=sel=>document.querySelectorAll(sel);
const byName=Object.fromEntries(PARKS.map(p=>[p.name,p]));
const answers=n=>{const a=[];for(let i=1;i<n.length;i+=2)a.push([n[i],n[i+1]]);return a};
const leaves=n=>typeof n==='string'?(byName[n]?[n]:[]):answers(n).flatMap(a=>leaves(a[1]));
(function walk(n,path){if(typeof n==='string'){const p=byName[n];if(p){p.path=path;
  p.words=fold([p.name,p.state,p.art,p.also,GUIDE[p.name].special,...path.map(([q,a])=>a==='Yes'?q:a==='No'?'':a)].join(' '))}}
  else answers(n).forEach(([a,next])=>walk(next,[...path,[n[0],a]]))})(TREE,[]);

/* ---------- Drawings ---------- */
const poly=(c,...p)=>`<polygon fill="${c}" points="${p.join(' ')}"/>`,path=(c,d,x='')=>`<path fill="${c}" d="${d}" ${x}/>`,box=(c,x,y,w,h)=>`<rect fill="${c}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
const hill=(c,y,a)=>path(c,`M0 ${y}Q30 ${y-a} 60 ${y}T120 ${y}V70H0z`);
const peak=(x,y,w,c,d,snow=1)=>{const k=.32,h=62-y;return poly(c,x-w,62,x,y,x+w,62)+poly(d,x,y,x+w,62,x+w*.15,62)+(snow?poly('#fff',x-w*k,y+h*k,x,y,x+w*k,y+h*k,x+w*.1,y+h*k*.75,x-w*.08,y+h*k*1.2):'')};
const pine=(x,y,h,c)=>poly(c,x-h*.28,y,x,y-h,x+h*.28,y);
function scene({name,art}){
  let s=[...name].reduce((a,c)=>a*31+c.charCodeAt(0)&65535,7);const r=(a,b)=>a+(s=s*16807%2147483647)/2147483647*(b-a);
  const sky=c=>box(c,0,0,120,70),sun=(c='#fff3c4')=>`<circle fill="${c}" cx="${r(24,96)}" cy="${r(16,24)}" r="7"/>`;
  const pines=(c,y,n,h)=>Array.from({length:n},(_,i)=>pine(i*120/(n-1)+r(-3,3),y,h*r(.75,1.25),c)).join('');
  const x=r(42,74),B='#9fd3e6',G='#2f6242',D='#1f4530';
  const palm=(x,y)=>path('none',`M${x} ${y}q5-12 1-24`,'stroke="#6b4426" stroke-width="2.5"')+path('#1f7a4d',`M${x+1} ${y-24}q-10-6-15 4 8-4 15-2-4-10 6-12-2 6-4 11 10-6 15 4-8-4-17-3z`);
  return({
  peaks:()=>sky(B)+sun()+peak(x-32,26,34,'#8096ab','#64798f')+peak(x+36,22,36,'#8096ab','#64798f')+peak(x,12,38,'#6d8399','#4f647a')+hill('#6f9b57',54,6)+pines(D,62,11,13),
  lake:()=>sky(B)+sun()+peak(x-30,22,40,'#6f8a94','#547078')+peak(x+28,18,38,'#7d98a1','#5c7881')+box('#2b7fae',0,46,120,24)+box('#7cc0dc',r(20,50),50,34,1.4)+box('#7cc0dc',r(50,70),54,26,1.4)+pines(D,48,14,9),
  forest:()=>sky('#d5e6c8')+pines('#a3c497',52,12,34)+pines('#5f9465',60,10,36)+pines(D,70,8,34),
  'giant trees':()=>sky('#cfe0b4')+pines('#8fb27c',62,12,30)+[r(12,22),r(48,62),r(88,100)].map(x=>path('#a4502f',`M${x-8} 0H${x+8}Q${x+8} 48 ${x+14} 66H${x-14}Q${x-8} 48 ${x-8} 0z`)+path('#7c3820',`M${x+2} 0H${x+8}Q${x+8} 48 ${x+14} 66H${x+4}z`)).join('')+hill('#4c7a3f',58,3),
  ridges:()=>sky('#f6d9b4')+sun('#fff')+hill('#b9c3cf',32,r(8,14))+hill('#8ba0ad',40,-r(8,14))+hill('#587a78',48,r(6,12))+hill('#34594a',56,-r(5,10)),
  canyon:()=>sky('#fbd9a5')+sun('#fff')+['#e2a169','#d07f4c','#b45f37','#8c4429'].map((c,i)=>{const y=26+i*8,a=30-i*7+r(-4,4);return poly(c,0,y,a+8,y,a+14,y+9,a+20,70,0,70)+poly(c,120,y+2,98-a+20,y+2,94-a+16,y+12,88-a+12,70,120,70)}).join('')+path('#3f93a8','M50 70Q66 60 56 52T62 44L64 44Q62 52 66 56T72 70z'),
  gorge:()=>sky(B)+hill('#6f9b7f',42,5)+poly('#a86a4b',0,14,34,18,44,70,0,70)+poly('#7d4a36',24,17,34,18,44,70,34,70)+poly('#c07c58',120,10,84,16,72,70,120,70)+poly('#94583f',84,16,94,14,84,70,72,70)+path('#3c97b4','M44 70Q58 52 56 40H62Q66 54 74 70z'),
  spires:()=>sky(B)+hill('#e7a77b',44,8)+Array.from({length:9},(_,i)=>{const X=i*14+r(-3,3),y=r(18,36);return path('#d2693c',`M${X-5} 70L${X-4} ${y+8}Q${X-6} ${y+4} ${X-3} ${y}H${X+3}Q${X+6} ${y+4} ${X+4} ${y+8}L${X+5} 70z`)+box('#f0b48a',X-4,y+11,8,2)+box('#a34a2a',X+1,y+8,3,60)}).join(''),
  'striped hills':()=>sky('#bfe0e8')+[[r(20,34),24],[r(86,100),20],[r(54,68),30]].map(([X,y])=>/** @type {[string, number][]} */([['#e8c9a2',0],['#c9735a',7],['#efdcb8',12],['#b2554a',19],['#e0b48d',25]]).map(([c,d])=>poly(c,X-8-d*1.1,y+d,X+8+d*1.1,y+d,X+52,70,X-52,70)).join('')).join('')+hill('#a7a45e',60,3),
  dunes:()=>{const w=/White/.test(name),a=w?'#fff':'#e9bd7c',b=w?'#c9d8e6':'#b97d46';return sky(w?'#8cc4e8':B)+sun()+peak(30,24,40,'#93a0b8','#7b88a3',0)+peak(92,22,42,'#93a0b8','#7b88a3',0)+path(b,'M0 50Q30 28 56 36T120 44V70H0z')+path(a,'M0 50Q30 28 56 36Q40 48 66 58T100 70H0z')+path(a,`M60 70Q92 40 120 ${r(42,50)}V70z`)},
  cave:()=>sky('#3b2530')+`<ellipse fill="#c9803f" cx="${x}" cy="44" rx="42" ry="24"/><ellipse fill="#f3bf6c" cx="${x}" cy="48" rx="24" ry="14"/>`+Array.from({length:11},(_,i)=>{const X=i*12+r(-3,3);return poly('#5d3b40',X-5,0,X+5,0,X,r(14,34))+poly('#24161f',X-5,70,X+5,70,X,r(48,58))}).join(''),
  coast:()=>sky(B)+sun()+box('#1f78a0',0,36,120,34)+path('#8d7f74',`M0 24Q26 18 ${x} 34L${x+8} 48Q30 54 20 70H0z`)+path(G,`M0 24Q26 18 ${x} 34L${x-8} 37Q26 28 0 34z`)+pine(12,24,11,D)+pine(27,25,14,D)+pine(38,28,10,D)+path('none',`M${x} 56q8-5 16 0t16 0 16 0`,'stroke="#fff" stroke-width="2"'),
  'tropical beach':()=>sky('#8fdcea')+sun()+hill('#3e8d62',34,r(6,14))+box('#17a7b5',0,34,120,36)+box('#7fe0df',0,44,120,5)+path('#f6dfa8','M0 58Q50 44 120 60V70H0z')+palm(r(18,30),60)+palm(r(88,98),62),
  volcano:()=>sky('#f3a77f')+(/Hawai/.test(name)?`<g fill="#fbe0cf"><circle cx="${x+5}" cy="13" r="8"/><circle cx="${x+15}" cy="7" r="9"/><circle cx="${x}" cy="20" r="5"/></g>`:'')+poly('#5c4150',x-52,64,x-9,25,x+9,25,x+52,64)+poly('#432d3d',x+9,25,x+52,64,x+8,64)+(/Hawai/.test(name)?path('#ff6a2b',`M${x-9} 25H${x+9}L${x+4} 33 ${x+8} 48 ${x} 38 ${x-4} 56 ${x-4} 34z`):'')+hill('#2f4a3c',58,4),
  arch:()=>sky(B)+sun()+hill('#e9ae7c',48,4)+path('#cc6236','M22 62Q20 14 60 14T100 62H82Q82 30 60 30T40 62z')+path('#a2452a','M60 14Q100 14 100 62H92Q92 22 60 14z')+hill('#b65a35',60,3),
  cactus:()=>sky('#fbc98d')+sun('#fff')+hill('#b97a78',46,9)+[[r(24,34),26],[r(62,72),17],[r(94,102),32]].map(([X,y])=>path('none',`M${X} 66V${y}M${X} ${y+22}h-9v-11M${X} ${y+17}h9v-10`,'stroke="#2f6b47" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"')).join('')+hill('#cf8a55',60,3),
  yucca:()=>sky('#f8bfa0')+sun('#fff')+`<circle cx="${x+24}" cy="50" r="15" fill="#c9936b"/><circle cx="${x+40}" cy="54" r="12" fill="#a87350"/>`+path('none',`M34 66V40L22 26M34 42L48 24M34 50L46 40`,'stroke="#6b4a33" stroke-width="5" stroke-linecap="round"')+[[22,24],[48,22],[48,38]].map(([X,y])=>[-60,-20,20,60,100,140,180,220].map(a=>`<path fill="#4d7a45" d="M-2 0L0-10 2 0z" transform="translate(${X} ${y})rotate(${a})"/>`).join('')).join('')+hill('#dba36c',60,3),
  ice:()=>sky(B)+peak(x-36,14,40,'#7b92a8','#5d7489')+peak(x+34,10,42,'#7b92a8','#5d7489')+path('#eaf8ff',`M${x-6} 24H${x+4}Q${x+8} 38 ${x+30} 50H${x-30}Q${x-8} 38 ${x-6} 24z`)+poly('#a5dcf0',x-30,50,x+30,50,x+28,57,x-28,57)+box('#1d6f95',0,56,120,14)+poly('#fff',r(14,22),58,30,52,38,58),
  swamp:()=>sky('#d9e3a8')+pines('#a9bf80',46,10,20)+box('#5f8a72',0,46,120,24)+[r(14,24),r(50,62),r(90,102)].map(X=>path('#5b4634',`M${X-3} 0H${X+3}L${X+4} 40 ${X+10} 58H${X-10}L${X-4} 40z`)+box('#86ab95',X-14,59,28,1.5)).join('')+path('#3c6640','M0 0H120V9Q110 20 100 10T80 12 60 9 40 14 20 9 0 14z'),
  waterfall:()=>sky(B)+poly('#8c9298',0,10,52,16,50,70,0,70)+poly('#757b83',120,14,70,18,72,70,120,70)+box('#5a6067',50,20,22,50)+box('#f4fbff',55,20,12,42)+box('#bfe3f0',60,20,3,42)+pines(G,64,10,18)+box('#4c9cb8',44,60,34,10),
  geyser:()=>sky(B)+pines(G,50,12,14)+path('#fff',`M${x-3} 54Q${x-6} 30 ${x-14} 24 ${x-14} 12 ${x-3} 14 ${x+2} 4 ${x+10} 13 ${x+20} 16 ${x+12} 26 ${x+5} 34 ${x+4} 54z`)+hill('#dcc39a',54,3)+`<ellipse cx="${x}" cy="57" rx="26" ry="5" fill="#e8893a"/><ellipse cx="${x}" cy="57" rx="19" ry="3.4" fill="#2fa9b8"/>`,
  'steel arch':()=>sky('#8cc6ea')+sun()+box('#5f7f99',8,42,14,20)+box('#54728b',94,38,12,24)+box('#6c8ca6',78,46,12,16)+path('none','M34 62Q38 6 60 6T86 62','stroke="#e9eef2" stroke-width="5"')+path('none','M60 8Q82 10 85 62','stroke="#a9b7c3" stroke-width="2"')+hill('#4d8250',58,3),
  'cliff houses':()=>sky('#e0a871')+path('#5b3427','M0 26Q60 6 120 26V58H0z')+[[20,40,16],[36,32,12],[50,42,18],[70,28,13],[84,38,18]].map(([X,y,w])=>box('#e7bd85',X,y,w,60-y)+box('#c49461',X+w-3,y,3,60-y)+box('#4a2a20',X+4,y+6,3,5)).join('')+hill('#b77747',60,2)+pines(D,70,6,9)
  })[art]();
}
// Tab icon: the middle of a park's scene in a rounded square, or mountain peaks off a park page
const icon=p=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="25 0 70 70"><clipPath id="i"><rect x="25" width="70" height="70" rx="14"/></clipPath><g clip-path="url(#i)">${scene(p||{name:'National park finder',art:'peaks'})}</g></svg>`);
const SHAPE='M5 15Q4 10 10 9.500L108 1Q116 0 115 8L105 75Q104 81 97 81H23Q16 81 15 75z';let uid=0;
function sign(p){
  const id='c'+uid++,w=p.name.split(' ');let lines=[p.name];
  if(p.name.length>12&&w.length>1){let best=1e9;for(let i=1;i<w.length;i++){const a=w.slice(0,i).join(' '),b=w.slice(i).join(' '),m=Math.max(a.length,b.length);if(m<best){best=m;lines=[a,b]}}}
  const two=lines.length>1,fs=Math.min(two?9.5:12.5,132/Math.max(...lines.map(l=>l.length)));
  return `<svg viewBox="0 0 120 84" aria-hidden="true"><clipPath id="${id}"><path d="${SHAPE}"/></clipPath><g clip-path="url(#${id})">${scene(p)}<rect y="${two?56:61}" width="120" height="30" fill="#5a3822"/></g><path d="${SHAPE}" fill="none" stroke="#5a3822" stroke-width="2.500"/><g fill="#fbe9cb" text-anchor="middle" font-weight="800" font-size="${fs}">${lines.map((l,i)=>`<text x="60" y="${two?66+i*9.5:75}">${l}</text>`).join('')}</g></svg>`;
}

/* ---------- Saving: this browser first, then the account in R2 ---------- */
const PREVIEW='preview' in document.documentElement.dataset; // no server: accounts are pretend
const mem={},ls={get(k,d){try{return JSON.parse(localStorage.getItem('parks.'+k))??mem[k]??d}catch{return mem[k]??d}},set(k,v){mem[k]=v;try{localStorage.setItem('parks.'+k,JSON.stringify(v))}catch{}}};
let me=ls.get('me',null),owner=ls.get('owner',null),visits=new Set(ls.get('visits',[])),todo=new Set(ls.get('todo',[])),queue=ls.get('queue',[]),holding=false;
// Routes from photos: keys like zion/2024-05-12 or other/2024-05-12~2, and the routes this browser has (see line.js)
let trails=new Set(ls.get('trails',[])),trailData=ls.get('trailData',{});
let look=ls.get('look')||(matchMedia('(prefers-color-scheme:dark)').matches?'night':'trail'),trail=ls.get('trail',[]),show='all',shareCode=null,friend=null,friendOn=false,order=[],shownList=[],nearList=[],slide=0,bookStyle=ls.get('book','trail'),spread=new Set(),online=PREVIEW,busy=Promise.resolve(),waiting=null,refresh=()=>{};
const keep=()=>{ls.set('me',me);ls.set('owner',owner);ls.set('visits',[...visits]);ls.set('todo',[...todo]);ls.set('queue',queue);
  for(const k in trailData)if(!trails.has(k))delete trailData[k];ls.set('trails',[...trails]);ls.set('trailData',trailData)};
async function call(method,url,body){const r=await fetch('/api'+url,{method,body:body&&JSON.stringify(body)}),d=await r.json();if(!r.ok)throw Object.assign(Error(d.error),{status:r.status});return d}
const sync=()=>busy=busy.then(async()=>{if(PREVIEW)return;try{
  let d=await call('GET','/me');me=d.name?{id:d.id,name:d.name}:null;
  if(me){
    if(owner&&owner!==me.id)queue=[];owner=me.id;
    if(queue.length){while(queue.length){try{await call(queue[0][0],'/me'+queue[0][1],queue[0][2])}catch(e){if(e.status!==400)throw e}queue.shift();keep()}d=await call('GET','/me')}
    shareCode=d.share??null;if(!queue.length){visits=new Set(d.visits);todo=new Set(d.todo);trails=new Set(d.trails);if(LOOKS[d.theme])setLook(d.theme);else await call('PUT','/me/theme/'+look)}
  }else if(owner&&!queue.length){visits.clear();todo.clear();trails.clear();owner=null}
  online=true}catch{online=false}keep();drawList();refresh();status()});
function change(method,url,body){if(!PREVIEW&&method)queue.push(body?[method,url,body]:[method,url]);if(holding)return;keep();drawList();refresh();if(me)sync()} // with holding set, call change() once at the end
function setVisit(p,when,on){const k=p.id+'/'+when;if(visits.has(k)===on)return;on?visits.add(k):visits.delete(k);if(!on)dropTrail(k);change(on?'PUT':'DELETE','/visits/'+k)}
function setTrail(k,r){trails.add(k);trailData[k]=r;change('PUT','/trails/'+k,r)}
function dropTrail(k){if(!trails.has(k))return;trails.delete(k);delete trailData[k];change('DELETE','/trails/'+k)}
function addVisit(p,when){ // rough dates can repeat: two trips in 2019 become 2019 and 2019~2
  if(!/-/.test(when)){let n=1,k=when;while(visits.has(p.id+'/'+k)&&n<99)k=when+'~'+ ++n;when=k}
  setVisit(p,when,true)}
function setTodo(p,on){on?todo.add(p.id):todo.delete(p.id);change(on?'PUT':'DELETE','/todo/'+p.id)}
function setLook(v){look=v;ls.set('look',v);document.documentElement.dataset.look=v;const i=$('look-'+v);if(i)i.checked=true}
function status(){
  $('who').textContent=PREVIEW?(me?`Signed in as ${me.name}. This is a preview, so everything stays in this browser.`:'This is a preview, so accounts are pretend and everything stays in this browser.')
    :me?`Signed in as ${me.name}. `+(online&&!queue.length?'Visits, backpack and theme are saved to your account.':'Some changes are only on this device and will save when you’re back online.')
    :'Your backpack and theme are saved in this browser. Create an account to log visits and open them anywhere.';
  drawWho();
  $('prefs-name').textContent=me?'Your account':'Settings';$('account-button').textContent=me?'Sign out':'Create account or sign in';$('account-button').className=me?'plain':'main';drawShare();
  if(friendOn&&friend?.mine)loadFriend('passport')}
function drawShare(){const on=!!shareCode;$('share-on').hidden=$('share-stop').hidden=!on;$('share-link').value=on?`${location.origin}/#share/${shareCode}`:'';$('share-send').textContent='Share';
  $('share-make').textContent=on?'Make a new link':'Get a link';
  $('share-note').textContent=on?'Anyone with this link can see your visits and backpack, and it stays up to date. A new link stops the old one working.':'Get a link that shows friends your visits and backpack. It stays up to date, and you can turn it off any time.'}
async function signIn(kind,name){
  if(PREVIEW)me={id:'preview',name:name||'Explorer'};
  else{
    if(!window.PublicKeyCredential?.parseCreationOptionsFromJSON)throw Error('This browser is too old for passkeys. Update it and try again.');
    const o=await call('POST',`/${kind}/options`,{name});let c;
    try{c=kind==='register'?await navigator.credentials.create({publicKey:PublicKeyCredential.parseCreationOptionsFromJSON(o)}):await navigator.credentials.get({publicKey:PublicKeyCredential.parseRequestOptionsFromJSON(o)})}
    catch{throw Error('The passkey step was cancelled or didn’t finish. Try again.')}
    await call('POST','/'+kind,c.toJSON());if(kind==='login')queue=queue.filter(q=>!q[1].startsWith('/theme'));await sync();if(!me)throw Error('Signed in, but your account didn’t load. Reload the page.')}
  keep();status();$('account').close();
  if(waiting){const then=waiting;waiting=null;then()}
}
async function signOut(){
  if(!PREVIEW){if(queue.length)await sync();if(queue.length)throw Error('Some changes haven’t saved yet. Connect to the internet, then sign out.');await call('POST','/logout')}
  me=owner=shareCode=null;visits.clear();todo.clear();trails.clear();queue=[];keep();drawList();status()}

/* ---------- Drawing the page ---------- */
const age=w=>w.startsWith('unsure')?'0':w.replace('s','');
const datesOf=p=>[...visits].filter(v=>v.startsWith(p.id+'/')).map(v=>v.split('/')[1]).sort((a,b)=>age(a)<age(b)?1:-1);
const nice=w=>{const [d,n]=w.split('~'),t=d==='unsure'?'Date not sure':/s$/.test(d)?'The '+d:/^\d{4}$/.test(d)?d:(([y,m,n])=>new Date(y,m-1,n).toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'}))(d.split('-'));return n?`${t} (trip ${n})`:t};
const last=d=>d[0].startsWith('unsure')?(d.length>1?d.length+' visits':'Visited'):(d.length>1?d.length+' visits, last ':'Visited ')+nice(d[0].split('~')[0]).replace('The','the');
const BAG='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M15 9V6q0-3 5-3t5 3v3" fill="none" stroke="var(--wood)" stroke-width="2.500"/><rect x="8" y="8" width="24" height="28" rx="8" fill="var(--hot)"/><path d="M8 19q0-11 12-11t12 11z" fill="var(--wood)"/><rect x="18" y="16" width="4" height="6" rx="1" fill="var(--sand)"/><rect x="13" y="25" width="14" height="8" rx="3" fill="var(--wood)" opacity=".45"/><g class="tick"><circle cx="31" cy="31" r="7.500" fill="var(--near)" stroke="var(--bg)" stroke-width="2"/><path d="M27.500 31l2.500 2.500 4.500-5" fill="none" stroke="var(--sand)" stroke-width="2.500" stroke-linecap="round" stroke-linejoin="round"/></g></svg>';
const packLabel=p=>todo.has(p.id)?'Packed':'Pack',packButton=(p,c='')=>`<button class="${c}" data-pack="${p.id}" aria-pressed="${todo.has(p.id)}" aria-label="${p.name}: ${todo.has(p.id)?'packed, take out of backpack':'put in backpack'}">${c==='side'?BAG+`<span>${packLabel(p)}</span>`:packLabel(p)}</button>`;
const today=()=>{const d=new Date();return[d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-')};
const plural=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
function at(){let n=TREE;for(const a of trail){const hit=typeof n!=='string'&&answers(n).find(x=>x[0]===a);if(!hit){trail=[];return TREE}n=hit[1]}return n}
function drawQuiz(focus){
  const n=at(),p=typeof n==='string'?byName[n]:null;ls.set('trail',trail);
  const back=`<div class="back">${trail.length?'<button class="plain" data-back="1">Back</button><button class="plain" data-back="99">Start over</button>':''}</div>`;
  $('quiz').innerHTML=back+(typeof n!=='string'?`<div class="frame"><div class="board"><h2 tabindex="-1">${n[0]}</h2><p>${plural(leaves(n).length,'place')} ahead</p></div></div>
    <div class="arrows">${answers(n).map(([a,x])=>`<button data-answer="${a}">${a}<small>${typeof x==='string'?'Last stop':plural(leaves(x).length,'place')}</small></button>`).join('')}</div>`
   :p?`<div class="end">${sign(p)}<h2 tabindex="-1" style="position:absolute;clip-path:inset(50%)">Your park is ${p.name}</h2><p>${p.extra?'A state historic site in Illinois, not a national park, but the chart sends you here.':p.state}</p><div class="row"><button class="main" data-open="${p.id}">See this park</button>${packButton(p,'plain')}</div></div>`
   :`<div class="frame"><div class="board"><h2 tabindex="-1">That’s OK, there are lots of state and local parks</h2><p>Go find one</p></div></div>`);
  drawList();if(focus){$('quiz').querySelector('h2').focus({preventScroll:true});scrollTo(0,0)}
}
const card=(p,pack)=>{const d=datesOf(p);return`<div class="card"><button data-open="${p.id}" aria-label="${p.name}, ${p.state}${d.length?', visited '+plural(d.length,'time'):''}">${sign(p)}${pack?`<span>${p.state}</span>`:''}${d.length?`<span><b>${pack?last(d):'Visited'}</b></span>`:''}</button>${pack?packButton(p):''}</div>`};
let view='quiz',parkNow=null,backTo=0,inside=false,photosOn=false;
const showView=()=>{const fr=friendOn,ph=photosOn,p=parkNow||fr||ph,f=view!=='quiz';$('photos').hidden=!ph;all('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(!p&&b.dataset.view===view)));$('friend').hidden=!fr;
  $('quiz').hidden=$('quiz-parks').hidden=p||f;$('find-parks').hidden=p||!f;$('finder').hidden=p||view!=='find';$('map').hidden=p||view!=='map';$('months').hidden=p||view!=='month';$('park').hidden=$('park-hero').hidden=!parkNow;one('.tabs').hidden=!!p;
  $('dock-find').setAttribute('aria-current',p?'false':'page');$('dock-pass').setAttribute('aria-current',fr&&friend?.mine?'page':'false');$('dock-photos').setAttribute('aria-current',ph?'page':'false');document.title=(parkNow?parkNow.name+' · ':ph?'Add to passport · ':fr?(friend?.mine?'Your passport · ':friend?.name?friend.name+'’s passport · ':''):'')+'National park finder';$('icon').href=icon(parkNow)};
function setView(v){view=v;if(parkNow||friendOn||photosOn){backTo=0;location.hash=''}else showView();drawList();if(v==='find')$('search').focus({preventScroll:true})}
function route(){const h=location.hash,sh=h.match(/^#(passport(?:\/sample)?|share\/[\w-]{16})$/)?.[1],p=PARKS.find(p=>'#'+p.id===h)||null,was=parkNow,wasFriend=friendOn,wasPhotos=photosOn;
  if(p&&!was){backTo=scrollY;const l=friendOn?friend.seen||[]:view==='quiz'?nearList:shownList;order=l.includes(p)?l:PARKS}
  photosOn=h==='#photos';if(photosOn&&!wasPhotos){openPhotos();flowAt()}friendOn=!!sh;if(sh&&(sh!==friend?.key||sh==='passport'))loadFriend(sh);
  if(p&&!order.includes(p))order=PARKS;parkNow=p;if(p){drawPark(p);drawStep()}showView();scrollTo(0,p||(sh&&!wasFriend)||(photosOn&&!wasPhotos)?0:was?backTo:scrollY);if(p&&inside)$('park-name').focus({preventScroll:true});
  if(p&&slide&&!matchMedia('(prefers-reduced-motion:reduce)').matches)[$('park-sign'),$('park-body')].forEach(el=>el.animate({translate:[`${slide*48}px 0`,'0 0'],opacity:[0,1]},{duration:240,easing:'ease-out'}));slide=0}
// Previous and next park, in the order of the list the person came from
const near=d=>{const i=order.indexOf(parkNow);return order[(i+d+order.length)%order.length]};
function drawStep(){const one=order.length<2;$('step-n').textContent=`${order.indexOf(parkNow)+1} of ${order.length}`;$('prev').hidden=$('next').hidden=$('step-n').hidden=one;
  if(!one){$('prev').setAttribute('aria-label','Previous park: '+near(-1).name);$('next').setAttribute('aria-label','Next park: '+near(1).name)}}
function step(d){if(!parkNow||order.length<2)return;slide=d;location.replace('#'+near(d).id)}
// Passports: your own (#passport), an example (#passport/sample) or a friend's live link (#share/code)
async function loadFriend(key){const mine=key==='passport';
  if(mine||key==='passport/sample'){friend={key,state:'ok',mine,sample:!mine,...(mine?{name:me?.name,visits:[...visits],todo:[...todo]}:SAMPLE)};return drawFriend()}
  friend={key,state:'loading',visits:[],todo:[]};drawFriend();
  try{friend={key,state:'ok',...(PREVIEW?{name:me?.name||'Explorer',visits:[...visits],todo:[...todo]}:await call('GET','/'+key))}}
  catch(e){friend={key,state:e.status===404?'gone':'error',visits:[],todo:[]}}drawFriend();showView()}
function drawFriend(){const f=friend,gs=f.state==='ok'?groups(f.visits):[],packed=PARKS.filter(p=>f.todo.includes(p.id));f.seen=[...new Set(gs.flatMap(g=>g.l.map(e=>e.p)))];
  $('friend-note').textContent={loading:'Opening their list…',gone:'This link has been turned off.',error:'This list couldn’t load. Check your connection and try again.'}[f.state]
    ||(f.sample?'An example passport with made-up trips.':gs.length?'':f.mine&&!me?'Create an account to keep a passport of the parks you’ve been to. Log a visit on any park’s page, or add them from your photos.':f.mine?'No visits yet. Open any park and tap Log visit, or add them from your photos.':`${f.name} hasn’t logged any visits yet.`);
  $('book-styles').hidden=!gs.length;all('[data-book]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.book===bookStyle)));
  $('book').innerHTML=gs.length?BOOKS[bookStyle](gs,f,packed):'';if(f.mine)drawHikes();else $('hikes').innerHTML='';
  $('friend-packed').hidden=f.mine||f.sample||!packed.length;$('friend-pack').innerHTML=packed.map(p=>`<div class="card"><button data-open="${p.id}" aria-label="${p.name}">${sign(p)}<span>${p.state}</span></button></div>`).join('');
  $('friend-leave').textContent=f.sample?'Back':'Find your own parks';$('friend-leave').hidden=f.mine;$('book-more').hidden=!f.mine||!!gs.length;
  $('my-acts').hidden=!f.mine;$('book-photos').className=me?'main':'plain';$('book-share').hidden=!me||!gs.length;$('book-join').hidden=!!me}
// Visits grouped by year, newest first. A decade sits after its own years, and "not sure" goes last.
const SAMPLE={name:'Sam',todo:['denali','everglades','redwood','big-bend'],visits:'zion/2024-03-14 bryce-canyon/2024-03-16 capitol-reef/2024-03-18 arches/2024-03-20 canyonlands/2024-03-21 mesa-verde/2024-06-02 great-sand-dunes/2024-06-05 rocky-mountain/2024-06-08 acadia/2023-07-02 glacier/2023-08-10 yellowstone/2021 grand-teton/2021 grand-canyon/2019 zion/2019 olympic/2015 yosemite/1990s great-smoky-mountains/unsure'.split(' ')};
function groups(vs){const g={},rank=k=>k==='Some time'?-1:/s$/.test(k)?k.slice(0,4)-.5:+k;
  for(const v of vs){const [id,w]=v.split('/'),p=PARKS.find(p=>p.id===id),[d,n]=w?.split('~')||[];if(!p)continue;
    const label=(d==='unsure'?'Date not sure':/-/.test(d)?(([y,m,day])=>new Date(y,m-1,day).toLocaleDateString(undefined,{month:'short',day:'numeric'}))(d.split('-')):d)+(n?' · trip '+n:'');
    (g[d==='unsure'?'Some time':/s$/.test(d)?d:d.slice(0,4)]??=[]).push({p,w,d,label})}
  return Object.entries(g).sort((a,b)=>rank(b[0])-rank(a[0])).map(([k,l])=>({k,l:l.sort((a,b)=>b.d.length-a.d.length||b.d.localeCompare(a.d))}))}
function tally(gs,f){const all=gs.flatMap(g=>g.l),parks=new Set(all.filter(e=>!e.p.extra).map(e=>e.p)),dated=gs.filter(g=>g.k!=='Some time'),out=[];
  const first=dated.at(-1)?.l.at(-1);if(first)out.push(['First park',`${first.p.name}, ${/s$/.test(first.d)?'in the '+first.d:'in '+first.d.slice(0,4)}`]);
  const busy=dated.filter(g=>!/s$/.test(g.k)).reduce((a,g)=>g.l.length>(a?.l.length||1)?g:a,null);if(busy)out.push(['Busiest year',`${busy.k}, with ${plural(busy.l.length,'visit')}`]);
  const ys=dated.map(g=>+g.k.slice(0,4)+(/s$/.test(g.k)?5:0)),gap=Math.max(0,...ys.slice(1).map((y,i)=>ys[i]-y));if(gap>1)out.push(['Longest gap',(dated.some(g=>/s$/.test(g.k))?'About ':'')+plural(gap,'year')]);
  const times={};all.forEach(e=>times[e.p.name]=(times[e.p.name]||0)+1);const [top,most]=Object.entries(times).sort((a,b)=>b[1]-a[1])[0];if(most>1)out.push(['Most visits',`${top}, ${most} times`]);
  return{n:parks.size,v:all.length,states:new Set([...parks].flatMap(p=>p.states)).size,facts:out,who:f.name?esc(f.name)+'’s':'Your',name:f.name?esc(f.name):''}}
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),INKS=['#b8450f','#2f5f8a','#24452f','#7a2f5a','#5a3822'],TILT=[-7,5,-3,8,-5,4];
// A round passport stamp: the park's scene, its name round the top and the date round the bottom. Fixed inks, like the signs.
function stamp(e,i){const id='s'+uid++,t=e.p.name.toUpperCase(),c=INKS[i%5];
  return `<svg viewBox="0 0 120 120" aria-hidden="true"><defs><clipPath id="${id}"><circle cx="60" cy="60" r="35"/></clipPath><path id="${id}t" d="M16 60a44 44 0 0 1 88 0"/><path id="${id}b" d="M9 60a51 51 0 0 0 102 0"/></defs><circle cx="60" cy="60" r="57" fill="#fbf3e2" stroke="${c}" stroke-width="3"/><circle cx="60" cy="60" r="53" fill="none" stroke="${c}" stroke-dasharray="2 3"/><g clip-path="url(#${id})"><g transform="translate(-2 23) scale(1.04)">${scene(e.p)}</g></g><circle cx="60" cy="60" r="35" fill="none" stroke="${c}" stroke-width="2.500"/><g fill="${c}" font-weight="800" text-anchor="middle"><text font-size="${Math.min(10.5,183/t.length).toFixed(1)}" letter-spacing=".6"><textPath href="#${id}t" startOffset="50%">${t}</textPath></text><text font-size="9" font-weight="600"><textPath href="#${id}b" startOffset="50%">${e.label.toUpperCase()}</textPath></text></g><circle cx="11" cy="60" r="2" fill="${c}"/><circle cx="109" cy="60" r="2" fill="${c}"/></svg>`}
const stampButton=(e,i,k)=>`<button class="stamp" data-open="${e.p.id}" data-y="${k}" style="--r:${TILT[i%6]}deg;--y:${i%3*6}px" aria-label="${e.p.name}, ${nice(e.w)}">${stamp(e,i)}</button>`;
const BOOKS={
  // A trail down the page with a signpost for each year. Busy years start as a fanned deck of stamps.
  trail(gs,f){const t=tally(gs,f),pts=[];let y=0,i=0,h='';
    const post=html=>{h+=`<div class="post">${html}</div>`;pts.push([50,y+35]);y+=70};
    for(const g of gs){const n=g.l.length,open=n>3&&spread.has(g.k); // a spread-out year's sign stacks it again
      post(open?`<button data-spread="${g.k}" aria-label="${g.k}: stack ${n} parks again"><b>${g.k} <small>· tap to stack</small></b></button><i></i>`:`<b>${g.k}</b><i></i>`);
      if(n>3&&!spread.has(g.k)){const s=Math.min(28,200/(n-1)),m=(n-1)/2;h+=`<button class="deck" data-spread="${g.k}" aria-label="${g.k}: ${plural(n,'park')}. Spread them out">${g.l.map((e,j)=>stamp(e,i+j).replace('<svg ',`<svg style="--x:${((j-m)*s).toFixed(1)}px;--y:${((j-m)**2*22/m/m).toFixed(1)}px;--r:${((j-m)*36/m).toFixed(1)}deg" `)).join('')}<span>${plural(n,'park')} · tap to spread out</span></button>`;pts.push([50,y+100]);y+=230;i+=n}
      else{g.l.forEach(e=>{const r=i%2;h+=`<div class="stop${r?' r':''}">${stampButton(e,i++,g.k)}<p><b>${e.p.name}</b>${e.p.state}</p></div>`;pts.push([r?80:20,y+80]);y+=160});if(n>3)post(`<button class="plain" data-spread="${g.k}">Stack ${g.k} again</button>`)}}
    const d=pts.reduce((a,[x,py])=>a+` S${x} ${py-40} ${x} ${py}`,'M50 0')+` S50 ${y+40} 50 ${y+60}`;
    return `<p class="kick">PARK PASSPORT</p><h2>${t.who} trail</h2>${stats(t)}<div class="trail"><svg viewBox="0 0 100 ${y+110}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="none" stroke="var(--line)" stroke-width="14" stroke-linecap="round" vector-effect="non-scaling-stroke"/><path d="${d}" fill="none" stroke="var(--soft)" stroke-width="2.500" stroke-dasharray="2 9" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>${h}
      <p class="trailhead"><svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true"><path d="M6 38L22 8L38 38Z" fill="var(--near)"/><path d="M22 8V38M17 38L22 26L27 38" fill="none" stroke="var(--sand)" stroke-width="2.500" stroke-linejoin="round"/></svg><b>Trailhead</b>Where it all started</p></div>`},
  // A passport book with a stamped page for each year. Busy years crowd the page with overlapping stamps.
  stamps(gs,f,packed){const t=tally(gs,f);let i=0;const left=64-t.n,bag=f.mine?todo.size:packed.length;
    return `<div class="book"><header><svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="none" stroke="currentColor" stroke-width="2.500"/><path d="M10 44L24 22L32 32L40 18L54 44Z" fill="currentColor"/><circle cx="44" cy="16" r="4" fill="currentColor"/></svg><p class="kick">NATIONAL PARK FINDER</p><h2>${t.who} passport</h2><p>${plural(t.n,'park')} · ${plural(t.v,'stamp')} · ${left} to go</p></header>`
      +gs.map(g=>`<section class="page${g.l.length>4?' full':''}"><h3>${g.k}<small>${plural(g.l.length,'stamp')}</small></h3><div>${g.l.map(e=>stampButton(e,i++,g.k)).join('')}</div></section>`).join('')
      +(left?`<section class="page"><h3>Pages to fill</h3><p>${plural(left,'park')} still to stamp${bag?`, and ${plural(bag,'park')} in the backpack`:''}.</p><div class="holes"><i></i><i></i><i></i><i></i></div></section>`:'')+'</div>'},
  // Stats first, then each year's park signs. Busy years become a row you swipe through.
  years(gs,f){const t=tally(gs,f),c=2*Math.PI*44;
    return `<p class="kick">YOUR PARKS, YEAR BY YEAR</p><h2>${f.mine?(t.name?t.name+', you’ve':'You’ve'):t.name+' has'} seen ${plural(t.n,'park')}</h2>
      <div class="ring"><svg width="112" height="112" viewBox="0 0 112 112" aria-hidden="true"><circle cx="56" cy="56" r="44" fill="none" stroke="var(--line)" stroke-width="14"/><circle cx="56" cy="56" r="44" fill="none" stroke="var(--hot)" stroke-width="14" stroke-linecap="round" stroke-dasharray="${(t.n/64*c).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 56 56)"/><text x="56" y="56" text-anchor="middle" font-size="30" font-weight="800" fill="var(--ink)">${t.n}</text><text x="56" y="76" text-anchor="middle" font-size="12" fill="var(--soft)">of 64</text></svg><p><b>${Math.round(t.n/64*100)}% of the national parks</b>${plural(t.v,'visit')} across ${plural(t.states,'state')}</p></div>
      <div class="facts">${t.facts.map(([a,b])=>`<p>${a}<b>${b}</b></p>`).join('')}</div>`
      +gs.map((g,gi)=>{const many=g.l.length>3;return `<section class="yr"><h3 class="${/^\d{4}$/.test(g.k)?'':'word'}">${g.k}<small>${plural(g.l.length,'park')}</small></h3>${many?`<p class="soft">Swipe to see all ${g.l.length} →</p>`:''}<div class="${many?'many':''}" ${many?`role="group" aria-label="${g.k}"`:''}>`
        +g.l.map((e,j)=>`<button data-open="${e.p.id}" style="--r:${many?TILT[j%6]/3:0}deg" aria-label="${e.p.name}, ${nice(e.w)}">${sign(e.p)}${e.label}</button>`).join('')+'</div></section>'}).join('')}};
// Routes outside parks sit under the passport, by year. Share links leave them out.
const tried=new Set();
async function drawHikes(){const ks=[...trails].filter(k=>k.startsWith('other/')).sort().reverse(),L=ks.length?await loadLine().catch(()=>null):null,years={};
  for(const k of ks)(years[k.slice(6,10)]??=[]).push(k);
  $('hikes').innerHTML=ks.length?`<h3 class="sub">Other hikes</h3><p class="soft">Routes from your photos outside national parks.</p>`+Object.entries(years).sort((a,b)=>+b[0]-+a[0]).map(([y,l])=>`<h4>${y}</h4><ul class="trips">${l.map(k=>{const r=trailData[k],d=nice(k.slice(6)),name=r?.name||'Hike';
    return `<li><button class="hike" data-route="${k}" data-title="${esc(name)}, ${d}">${r&&L?sketch(L,r):'<span class="sketch"></span>'}<span><b>${esc(name)}</b><small>${d}${r&&L&&r.pts.length>3?` · about ${L.miles(r).toFixed(1)} mi`:''}</small></span></button></li>`}).join('')}</ul>`).join(''):'';
  // Routes saved on another device load here the first time
  const miss=ks.filter(k=>!trailData[k]&&!tried.has(k));if(!miss.length||!me||PREVIEW)return;
  for(const k of miss){tried.add(k);try{trailData[k]=await call('GET','/me/trails/'+k)}catch{}}keep();drawHikes()}
const stats=t=>`<div class="stats">${[[t.n,'parks'],[t.v,'visits'],[t.states,'states'],[64-t.n,'to go']].map(([a,b])=>`<p><b>${a}</b>${b}</p>`).join('')}</div>`;
function openPark(p){document.querySelectorAll('dialog[open]').forEach(d=>/** @type {HTMLDialogElement} */(d).close());inside=true;location.hash=p.id}
/* ---------- Map and months ---------- */
// Tile map: code, name, column, row. Each state is one square in roughly its place.
const STATES=`AK,Alaska,0,0;ME,Maine,11,0;WI,Wisconsin,6,1;VT,Vermont,10,1;NH,New Hampshire,11,1;WA,Washington,1,2;ID,Idaho,2,2;MT,Montana,3,2;ND,North Dakota,4,2;MN,Minnesota,5,2;IL,Illinois,6,2;MI,Michigan,7,2;NY,New York,9,2;MA,Massachusetts,10,2
OR,Oregon,1,3;NV,Nevada,2,3;WY,Wyoming,3,3;SD,South Dakota,4,3;IA,Iowa,5,3;IN,Indiana,6,3;OH,Ohio,7,3;PA,Pennsylvania,8,3;NJ,New Jersey,9,3;CT,Connecticut,10,3;RI,Rhode Island,11,3
CA,California,1,4;UT,Utah,2,4;CO,Colorado,3,4;NE,Nebraska,4,4;MO,Missouri,5,4;KY,Kentucky,6,4;WV,West Virginia,7,4;VA,Virginia,8,4;MD,Maryland,9,4;DE,Delaware,10,4
AZ,Arizona,2,5;NM,New Mexico,3,5;KS,Kansas,4,5;AR,Arkansas,5,5;TN,Tennessee,6,5;NC,North Carolina,7,5;SC,South Carolina,8,5;DC,Washington DC,9,5
OK,Oklahoma,4,6;LA,Louisiana,5,6;MS,Mississippi,6,6;AL,Alabama,7,6;GA,Georgia,8,6;HI,Hawaii,0,7;AS,American Samoa,1,7;TX,Texas,4,7;FL,Florida,9,7;VI,U.S. Virgin Islands,11,7`
  .split(/[;\n]/).map(t=>{const [code,name,c,r]=t.split(',');return{code,name,c:+c,r:+r,parks:PARKS.filter(p=>p.states.includes(name))}});
const MONTHS=Array.from({length:12},(_,i)=>{const d=new Date(2000,i);return[d.toLocaleString('en',{month:'short'}),d.toLocaleString('en',{month:'long'})]});
let place='',month=MONTHS[new Date().getMonth()][0];
const inMonth=p=>GUIDE[p.name].months.includes(month);
$('state-pick').innerHTML='<option value="">All states</option>'+STATES.filter(s=>s.parks.length).sort((a,b)=>a.name.localeCompare(b.name)).map(s=>`<option value="${s.code}">${s.name} (${s.parks.length})</option>`).join('');
$('month-pick').innerHTML=MONTHS.map(([m,l])=>`<button data-month="${m}" aria-label="${l}, ${plural(PARKS.filter(p=>GUIDE[p.name].months.includes(m)).length,'park')}">${m}<small>${PARKS.filter(p=>GUIDE[p.name].months.includes(m)).length}</small></button>`).join('');
function drawMap(){
  $('states').innerHTML=STATES.map(s=>{const at=`style="grid-area:${s.r+1}/${s.c+1}"`,n=s.parks.length;
    return n?`<button ${at} data-state="${s.code}" class="${s.parks.every(p=>datesOf(p).length)?'done':''}" aria-pressed="${s.code===place}" aria-label="${s.name}, ${plural(n,'park')}">${s.code}<small>${n}</small></button>`:`<span ${at} aria-hidden="true">${s.code}</span>`}).join('');
  $('state-pick').value=place;
  all('[data-month]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.month===month)));
}
function drawList(){
  const n0=at(),near=new Set(typeof n0==='string'?[]:leaves(n0));
  $('hint').textContent=near.size?(trail.length?`${plural(near.size,'place')} ${near.size===1?'fits':'fit'} so far. Tap one any time.`:'Answer above, or tap any park.'):'';
  nearList=PARKS.filter(p=>near.has(p.name));$('near').innerHTML=nearList.map(p=>card(p)).join('');
  const q=view==='find'?fold($('search').value.trim()):'',seen=p=>datesOf(p).length,st=STATES.find(s=>s.code===place);
  const where=p=>view==='map'?!st||p.states.includes(st.name):view==='month'?inMonth(p):true;
  $('list-title').textContent=view==='map'&&st?`Parks in ${st.name}`:view==='month'?`Best in ${MONTHS.find(m=>m[0]===month)[1]}`:'All parks';drawMap();
  const list=PARKS.filter(p=>where(p)&&q.split(/\s+/).every(w=>p.words.includes(w))&&(show==='all'||(show==='packed'?todo.has(p.id):(show==='visited')===!!seen(p))));
  const n=PARKS.filter(p=>!p.extra&&seen(p)).length;
  $('count').textContent=`${n} of 64 parks visited`;$('bar').style.width=n/64*100+'%';drawWho();
  $('note').textContent=!list.length?(q?'Nothing matches that search here.':show==='visited'?'No visits logged here yet. Pick a park to add one.':show==='packed'?'Nothing packed here yet. Tap “Pack” on a park.':'You have visited every park here.'):plural(list.length,'place')+(q?' found':' to explore');
  $('clear').hidden=!(q||show!=='all');
  all('[data-show]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.show===show)));
  shownList=list;$('grid').innerHTML=list.map(p=>card(p,1)).join('');
  if(friendOn&&friend?.mine)loadFriend('passport');
  const end=$('quiz').querySelector('[data-pack]');if(end){const p=PARKS.find(p=>p.id===end.dataset.pack);end.outerHTML=packButton(p,'plain')}
}
const SEASONS=[['Spring','Mar to May'],['Summer','Jun to Aug'],['Fall','Sep to Nov'],['Winter','Dec to Feb']];
const link=(url,label,by,c='')=>`<a class="${c}" href="${url}" target="_blank" rel="noopener">${label}<small>${by}</small></a>`;
function drawPark(p){
  const y=new Date().getFullYear(),g=GUIDE[p.name],nps=`https://www.nps.gov/${g.code}/`;
  const official=p.extra?link('https://cahokiamounds.org/visit/','Official website','cahokiamounds.org','main'):link(nps+'index.htm','Official park website','National Park Service','main')+link(nps+'planyourvisit/index.htm','Plan your visit','Hours, fees and alerts from the Park Service');
  const blogs=(p.extra||p.name==='Chiricahua'?'':link(`https://morethanjustparks.com/usa-national-parks/${p.id==='black-canyon-of-the-gunnison'?'black-canyon':p.id}/`,`${p.name} guide`,'More Than Just Parks'))
    +(g.et?link(`https://www.earthtrekkers.com/${g.et}/`,/^one-day-itinerary-kings/.test(g.et)?'Kings Canyon and Sequoia in a day':`Visiting ${p.name}`,'Earth Trekkers'):'')
    +g.more.map(([l,u])=>{const [by,t]=l.split(': ');return link(u,t[0].toUpperCase()+t.slice(1),by)}).join('');
  $('park-sign').innerHTML=sign(p);
  $('park-body').innerHTML=`<section class="intro"><div><h2 id="park-name" tabindex="-1">${p.name}</h2><p class="soft">${p.state}${p.extra?'. A state historic site, not counted in the 64':''}</p></div>
    <p class="special">${g.special}</p></section>
  <section><h3>Best times to go</h3><ul class="times">${g.seasons.map((t,i)=>`<li class="${t.best?'best':''}"><b>${SEASONS[i][0]}${t.best?' · best':''}<small>${SEASONS[i][1]}</small></b>${t.text}</li>`).join('')}</ul>
    <p class="soft">Timing shifts from year to year. Check the official site for closures before you go.</p></section>
  <section><h3>Official site</h3><div class="links">${official}</div><h3>Blogs worth reading</h3><div class="links">${blogs}</div></section>
  <section class="visits" id="visits"><h3>Your visits</h3><ul id="dates"></ul>
  <form id="add"><fieldset class="kinds" aria-label="How well do you remember the date?">${[['date','Exact date'],['year','Year'],['decade','Decade'],['unsure','Not sure']].map(([k,l],i)=>`<label><input type="radio" name="kind" id="kind-${k}" value="${k}" ${i?'':'checked'}>${l}</label>`).join('')}</fieldset>
  <input id="date" type="date" min="1900-01-01" max="${today()}" value="${today()}" required aria-label="Visit date">
  <input id="year" type="number" inputmode="numeric" min="1900" max="${y}" placeholder="Year, like 2012" required aria-label="Visit year">
  <select id="decade" aria-label="Visit decade">${Array.from({length:(y-1900)/10+1|0},(_,i)=>`<option>${(y/10|0)*10-i*10}s</option>`).join('')}</select><button class="main">Add visit</button></form></section>
  <section><details><summary>How the quiz gets here</summary><p class="soft">${p.path.slice(1).map(([q,a])=>`${q} <b>${a}</b>`).join('<br>')}</p></details></section>`;
  refresh=()=>{$('park-pack').innerHTML=packButton(p,'side');$('dates').innerHTML=datesOf(p).map(d=>`<li>${nice(d)}<span class="row">${trails.has(p.id+'/'+d)?`<button class="plain" data-route="${p.id}/${d}" data-title="${p.name}, ${nice(d)}" aria-label="Route on ${nice(d)}">Route</button>`:''}<button class="plain" data-remove="${d}" aria-label="Remove ${nice(d)}">Remove</button></span></li>`).join('')||'<li class="soft">No visits yet. Add as many as you like.</li>'};
  const kind=()=>$('add').elements.kind.value,swap=()=>['date','year','decade'].forEach(k=>$(k).hidden=$(k).disabled=k!==kind());
  refresh();swap();$('add').onchange=swap;
  $('add').onsubmit=e=>{e.preventDefault();const k=kind(),when=k==='unsure'?k:$(k).value;if(me)addVisit(p,when);else askAccount(()=>addVisit(p,when))};
  $('dates').onclick=e=>{const d=e.target.dataset.remove;if(d)setVisit(p,d,false)};
  $('to-visits').onclick=()=>$('visits').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
}

/* ---------- Routes from photos: the work is in line.js. Leaflet draws them on OpenTopoMap's maps ---------- */
let lineKit=null,mapKit=null,map=null,routeKey=null,routeUrl='';
const loadLine=()=>lineKit??=import('./line.js').catch(e=>{lineKit=null;throw e});
// Leaflet and the map pictures load only when someone opens a route
const loadMap=()=>mapKit??=new Promise((ok,no)=>{const c=document.createElement('link'),j=document.createElement('script');c.rel='stylesheet';c.href='/vendor/leaflet.css';j.src='/vendor/leaflet.js';
  j.onload=()=>ok(window.L);j.onerror=()=>{mapKit=null;c.remove();j.remove();no(Error('Map didn’t load'))};document.head.append(c,j)});
/** Snaps a trip's route to paths, and finds its trailheads, through our server. Without one it keeps straight lines, to try again later. */
async function matchRoute(pts){const L=await loadLine();
  if(pts.length<=3)return{legs:[],name:null,matched:true,ends:[]};
  if(!PREVIEW&&navigator.onLine)try{return{...await call('POST','/match',{pts}),matched:true}}catch{}
  return{legs:L.straight(pts),name:null,matched:false}}
const clockOf=at=>new Date(2000,0,1,(at%1440)/60|0,at%60).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'});
const dayOf=(r,at)=>(([y,m,d])=>new Date(y,m-1,+d+Math.floor(at/1440)))(r.day.split('-'));
/** One line about a route: how far, which trail, when. */
function routeSum(L,r){const ps=L.points(r.pts),a=ps[0]?.at,b=ps.at(-1)?.at;if(!ps.length)return'';
  const days=Math.floor(b/1440)>Math.floor(a/1440),when=days?new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric'}).formatRange(dayOf(r,a),dayOf(r,b)):ps.length>1?`${clockOf(a)} to ${clockOf(b)}`:clockOf(a);
  return[ps.length>1?`About ${L.miles(r).toFixed(1)} mi`:'',r.name,when,plural(ps.length,'spot')].filter(Boolean).join(' · ')}
/** A small drawing of a route, for lists. */
function sketch(L,r,w=64,h=48){const ls=L.lines(r),ps=L.points(r.pts),all=[...ps,...ls.flatMap(l=>l.path)];if(!all.length)return'';
  const k=Math.cos(all[0].lat*Math.PI/180),xs=all.map(p=>p.lon*k),ys=all.map(p=>p.lat),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  const f=(Math.min(w,h)-12)/Math.max(x1-x0,y1-y0,.002),ox=(w-(x1-x0)*f)/2,oy=(h-(y1-y0)*f)/2,x=p=>(ox+(p.lon*k-x0)*f).toFixed(1),y=p=>(oy+(y1-p.lat)*f).toFixed(1);
  return `<svg class="sketch" viewBox="0 0 ${w} ${h}" aria-hidden="true"><rect width="${w}" height="${h}" rx="8"/>${ls.map(l=>`<path class="${l.walked?'on':'off'}" d="M${l.path.map(p=>x(p)+' '+y(p)).join('L')}"/>`).join('')}${ps.map((p,i)=>`<circle r="${i&&i<ps.length-1?1.8:3.2}" cx="${x(p)}" cy="${y(p)}"/>`).join('')}</svg>`}
/** Opens a route on a map: a saved one by its key, or one not saved yet (which can still be on its way). */
async function openRoute(k,title,r=k&&trailData[k]){
  routeKey=k;map?.remove();map=null;$('route-name').textContent=title;$('route-sum').textContent='';$('route-note').textContent='Loading the map…';$('route-gpx').hidden=true;$('route-drop').hidden=!k;$('route').showModal();
  try{
    r=await r;if(!r){r=await call('GET','/me/trails/'+k);trailData[k]=r;keep()}
    if(!(r.matched&&r.ends)&&k&&me){const m=await matchRoute(r.pts);if(m.matched){r={...r,...m};setTrail(k,r)}}
    const [L,Lf]=await Promise.all([loadLine(),loadMap()]);if(routeKey!==k||!$('route').open)return;
    const ps=L.points(r.pts),ls=L.lines(r),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
    map=Lf.map('route-map',{zoomAnimation:!still,fadeAnimation:!still,markerZoomAnimation:!still,tap:false});map.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
    Lf.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',{subdomains:'abc',maxZoom:17,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, SRTM · <a href="https://opentopomap.org">OpenTopoMap</a> CC-BY-SA'}).addTo(map);
    ls.forEach(l=>Lf.polyline(l.path.map(p=>[p.lat,p.lon]),{className:'route-line'+(l.walked?'':' off')+(l.day%2?' alt':''),interactive:false}).addTo(map));
    ps.forEach((p,i)=>Lf.circleMarker([p.lat,p.lon],{radius:i===0||i===ps.length-1?8:5,className:'route-dot'+(i===0?' start':i===ps.length-1?' end':''),interactive:false}).addTo(map));
    map.fitBounds([...ps,...ls.flatMap(l=>l.path)].map(p=>[p.lat,p.lon]),{padding:[28,28],maxZoom:16,animate:false});
    $('route-sum').textContent=routeSum(L,r);
    $('route-note').textContent=!r.matched?'Not matched to paths yet. It will be next time you open it online.':[r.ends?.some(Boolean)&&'The line to and from the trailhead is a guess.',r.legs.includes(null)&&'Dashed lines go straight from photo to photo, where no path was found or you drove.'].filter(Boolean).join(' ');
    URL.revokeObjectURL(routeUrl);routeUrl=URL.createObjectURL(new Blob([L.gpx(r,title)],{type:'application/gpx+xml'}));
    Object.assign($('route-gpx'),{href:routeUrl,download:fold(title).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'.gpx',hidden:false});
  }catch{$('route-note').textContent='The route didn’t load. Check your connection and try again.'}}

/* ---------- Visits from photos: read on this device, never uploaded. The work is in photos.js ---------- */
let kit=null,trips=[],hikes=[],routes=[],reads=0;
const loadKit=()=>kit??=Promise.all([import('./photos.js'),fetch('/bounds.json').then(r=>{if(!r.ok)throw Error(r.statusText);return r.json()})]).catch(e=>{kit=null;throw e});
const span=t=>{const d=s=>new Date(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8,10));return new Intl.DateTimeFormat(undefined,{year:'numeric',month:'short',day:'numeric'}).formatRange(d(t.from),d(t.to))};
// Light the blazes: the ones before n are done, n is where the person is now
// The scene runs on one 20 s clock, 4 s a step. Showing a step restarts it there, paused
// Start the scene over (i null) or freeze it 3 s into step i. The animation names are inline, so the
// animations never restart by themselves: rewind each one, and the delays (from --at) do the rest.
function flowAt(i){const f=$('flow');f.style.setProperty('--at',i==null?'0s':`-${i*4+3}s`);f.classList.toggle('paused',i!=null);for(const a of f.getAnimations({subtree:true}))a.currentTime=0;$('flow-play').textContent=i==null?'Pause':'Play'}
function openPhotos(){reads++;$('photo-note').textContent=$('photo-found').textContent=$('photo-error').textContent='';$('photo-trips').innerHTML=$('photo-hikes').innerHTML='';$('photo-add').hidden=$('photo-routes-box').hidden=$('photo-hikes-box').hidden=true;trips=[];hikes=[];routes=[];loadKit().catch(()=>{})}
const hikeName=(h,r)=>r?.name||'Hike, '+span(h);
// A trip already logged can still add its route, once
const tripKey=t=>t.park+'/'+(t.state==='logged'?t.at:t.from),addsRoute=t=>t.pts.length>0&&!trails.has(tripKey(t));
async function readPhotos(files){const n=files.length;if(!n)return;
  openPhotos();const gen=reads;$('photo-note').textContent=`Reading ${plural(n,'photo')}…`;
  try{const [m,bounds]=await loadKit(),f=await m.readAll(files,bounds,d=>{if(d%10===0)$('photo-note').textContent=`Read ${d} of ${n}…`});
    trips=m.plan(f.trips,visits).filter(t=>PARKS.some(p=>p.id===t.park));hikes=f.hikes;
    if(f.noPlace===n){$('photo-note').textContent='None of these photos had a location. Some phones remove it when a website asks for photos. Try picking them from Files, or from a computer.';return}
    const skip=[['no location',f.noPlace],['no date',f.noDate]].filter(x=>x[1]).map(x=>`${x[1]} with ${x[0]}`).join(', ');
    $('photo-note').textContent=`Read ${plural(n,'photo')}.`+(skip?` Skipped ${skip}.`:'');
    $('photo-found').textContent=(trips.length?`Found ${plural(trips.length,'trip')} to national parks.`:'None of these photos were taken in a national park.')+(hikes.length?` ${plural(hikes.length,'hike')} outside parks.`:'');
    const seeRoute=(i,label)=>`<button class="route" data-trip-route="${i}" aria-label="See the route: ${label}"><span class="sketch"></span>Route</button>`;
    $('photo-trips').innerHTML=trips.map((t,i)=>{const p=PARKS.find(p=>p.id===t.park),done=t.state==='logged',more=done&&addsRoute(t);
      return `<li><label><input type="checkbox" data-trip="${i}" ${done&&!more?'disabled':'checked'}>${sign(p)}<span><b>${p.name}</b><small>${span(t)} · ${plural(t.photos,'photo')}</small><small>${more?'Already in your passport. Adds the route':done?'Already in your passport':t.old?`Replaces “${nice(t.old)}”`:'New visit'}</small></span></label>${t.pts.length?seeRoute(i,p.name):''}</li>`}).join('');
    $('photo-hikes').innerHTML=hikes.map((h,i)=>`<li><label><input type="checkbox" data-hike="${i}"><span><b data-hike-name="${i}">${hikeName(h)}</b><small>${span(h)} · ${plural(h.photos,'photo')}</small></span></label>${h.pts.length?seeRoute(trips.length+i,hikeName(h)):''}</li>`).join('');
    $('photo-hikes-box').hidden=!hikes.some(h=>h.pts.length);$('photo-routes-box').hidden=!trips.some(t=>t.pts.length);$('photo-routes').checked=true;
    countPhotos();
    // Each row draws its route straight from photo to photo. Nothing leaves the phone until a route is opened or saved
    const L=await loadLine();if(gen!==reads)return;
    routes=[...trips,...hikes].map((t,i)=>{if(!t.pts.length)return null;const r={v:1,day:t.from,pts:t.pts,legs:L.straight(t.pts),name:null,matched:false},b=one(`[data-trip-route="${i}"] .sketch`);if(b)b.outerHTML=sketch(L,r);return r})}
  catch{$('photo-note').textContent='';$('photo-error').textContent='The photo reader didn’t load. Check your connection and try again.'}}
/** Snaps a route in the list to paths, once, and redraws its row. */
async function snapRow(i){const r=routes[i];if(!r||r.matched&&r.ends)return r;const m=await matchRoute(r.pts);if(!m.matched)return r;
  const L=await loadLine(),done=routes[i]={...r,...m},b=one(`[data-trip-route="${i}"] .sketch`);if(b)b.outerHTML=sketch(L,done);
  if(i>=trips.length&&done.name){const h=one(`[data-hike-name="${i-trips.length}"]`);if(h)h.textContent=done.name}return done}
const picked=box=>[...$(box).querySelectorAll('input:checked')].map(c=>+(c.dataset.trip??c.dataset.hike));
function countPhotos(){const t=picked('photo-trips'),h=picked('photo-hikes'),newVisits=t.filter(i=>trips[i].state!=='logged').length,more=$('photo-routes').checked?t.length-newVisits:0;
  const what=[newVisits&&plural(newVisits,'visit'),more&&plural(more,'route'),h.length&&plural(h.length,'hike')].filter(Boolean);
  $('photo-add').hidden=!trips.length&&!hikes.length;$('photo-add').disabled=!what.length;$('photo-add').textContent=what.length?'Add '+what.join(' and '):'Pick a trip to add'}
async function addTrips(){const [m]=await loadKit(),pickT=picked('photo-trips'),pickH=picked('photo-hikes'),withRoutes=$('photo-routes').checked;
  $('photo-add').disabled=true;$('photo-add').textContent='Saving…';
  const want=[...(withRoutes?pickT:[]),...pickH.map(i=>trips.length+i)],ready=[...routes];
  for(const i of want)ready[i]=await snapRow(i).catch(()=>routes[i]);$('photo-add').disabled=false;countPhotos();
  // Plan again against the visits as they are now: signing in may have loaded more
  const save=()=>{holding=true;
    m.plan(pickT.map(i=>trips[i]),visits).forEach((t,j)=>{const i=pickT[j],p=PARKS.find(p=>p.id===t.park);
      if(t.state!=='logged'){if(t.old)setVisit(p,t.old,false);addVisit(p,t.from)}
      if(withRoutes&&ready[i]&&addsRoute(t))setTrail(tripKey(t),ready[i])});
    for(const i of pickH){const h=hikes[i],r=ready[trips.length+i];if(!r)continue;let k='other/'+h.from,n=1;while(trails.has(k)&&n<99)k=`other/${h.from}~${++n}`;setTrail(k,r)}
    holding=false;change();location.hash='passport'};
  if(me)save();else askAccount(save)}

function askAccount(then=null){waiting=then;$('account-error').textContent='';$('account-name').textContent=then?'Create an account to log visits':'Create an account';if(PREVIEW)$('account-note').textContent='Preview only: type any name. The live site uses Face ID, a fingerprint or your device PIN instead of a password.';$('account').showModal()}
// The account button carries the backpack: its count sits on the hiker's pack
function drawWho(){const n=todo.size;$('who-name').textContent=me?me.name:'Sign in';$('pack-count').textContent=n||'';$('pack-sum').textContent=n?plural(n,'park')+' packed':'Empty for now';
  $('who-button').setAttribute('aria-label',(me?`${me.name}: account, backpack and theme`:'Sign in, backpack and theme')+(n?`. ${plural(n,'park')} packed`:''))}
function drawPack(){const l=PARKS.filter(p=>todo.has(p.id));
  $('pack-note').textContent=l.length?plural(l.length,'park')+' packed for someday':'Empty for now. Tap “Pack” on any park you want to see.';$('pick').hidden=!l.length;$('pick').parentNode.hidden=!l.length;
  $('patches').innerHTML=l.map(p=>`<div><button data-open="${p.id}" aria-label="Open ${p.name}">${sign(p)}</button><button class="out" data-pack="${p.id}" aria-label="Take ${p.name} out">Take out</button></div>`).join('')}
function fly(b){const a=(b.closest('.card,.end')||(b.closest('#park-hero')?$('park-sign'):b)).querySelector('svg'),to=$('who-button').querySelector('svg').getBoundingClientRect();if(!a||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const r=a.getBoundingClientRect(),c=a.cloneNode(true);c.classList.add('fly');Object.assign(c.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px'});document.body.append(c);
  c.animate({transform:['none',`translate(${to.left+to.width/2-r.left-r.width/2}px,${Math.max(to.top,-90)-r.top-r.height/2}px) scale(.12) rotate(20deg)`]},{duration:550,easing:'ease-in'}).onfinish=()=>c.remove()}

/* ---------- Clicks ---------- */
document.addEventListener('click',e=>{
  const t=/** @type {HTMLElement} */(e.target),b=t.closest('button');
  if(t instanceof HTMLDialogElement)return t.close();if(!b)return;const d=b.dataset;
  if(d.answer){trail.push(d.answer);drawQuiz(1)}
  else if(d.back){trail=trail.slice(0,-d.back);drawQuiz(1)}
  else if(d.view)setView(d.view);
  else if(d.open)openPark(PARKS.find(p=>p.id===d.open));
  else if(d.pack){const p=PARKS.find(p=>p.id===d.pack),on=!todo.has(p.id),box=b.closest('.card')?'#grid':b.closest('#quiz')?'#quiz':b.closest('#park-hero')?'#park-hero':'#pack';if(on)fly(b);setTodo(p,on);if($('pack').open)drawPack();one(`${box} [data-pack="${p.id}"]`)?.focus({preventScroll:true})}
  else if(d.show){show=d.show;drawList()}
  else if(d.state){place=place===d.state?'':d.state;drawList()}
  else if(d.month){month=d.month;drawList()}
  else if(d.book){bookStyle=d.book;ls.set('book',bookStyle);drawFriend()}
  else if(d.spread){const k=d.spread,on=!spread.has(k);on?spread.add(k):spread.delete(k);drawFriend();one(on?`[data-y="${k}"]`:`[data-spread="${k}"]`)?.focus()}
  else if(d.flow)flowAt(+d.flow);
  else if(d.route)openRoute(d.route,d.title||'Route');
  else if(d.tripRoute){const i=+d.tripRoute,t=[...trips,...hikes][i],p=PARKS.find(p=>p.id===t.park);openRoute(null,(p?p.name:hikeName(t,routes[i]))+', '+span(t),snapRow(i))}
  else if('close' in d)b.closest('dialog').close();
});
$('search').oninput=drawList;$('state-pick').onchange=e=>{place=e.target.value;drawList()};$('open-pack').firstChild.innerHTML=BAG;
$('clear').onclick=()=>{$('search').value='';show='all';drawList()};
$('surprise').onclick=()=>{const a=PARKS.filter(p=>!p.extra),t=a.filter(p=>!datesOf(p).length),l=t.length?t:a;openPark(l[Math.random()*l.length|0])};
$('who-button').onclick=()=>{$('who-error').textContent='';$('prefs').showModal()};
$('home').onclick=e=>{e.preventDefault();setView('quiz');scrollTo(0,0)};
$('dock-find').onclick=()=>{setView(view);scrollTo(0,0)};$('dock-pass').onclick=()=>{location.hash='passport'};
$('leave').onclick=()=>{if(inside)history.back();else location.hash=''};$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);
$('friend-leave').onclick=()=>{location.hash=friend?.sample&&me?'passport':''};
$('book-more').onclick=()=>{location.hash='passport/sample'};
$('book-share').onclick=()=>{$('share-error').textContent='';$('share').showModal()};$('book-join').onclick=()=>askAccount();
const setShare=async m=>{$('share-error').textContent='';try{shareCode=PREVIEW?(m==='POST'?'preview'+Date.now().toString(36).padStart(9,'0').slice(-9):null):(await call(m,'/me/share')).share;drawShare()}catch(e){$('share-error').textContent=e.message||'That didn’t work. Check your connection and try again.'}};
$('share-make').onclick=()=>setShare('POST');$('share-stop').onclick=()=>setShare('DELETE');
$('share-send').onclick=async()=>{const url=$('share-link').value;try{if(navigator.share)await navigator.share({title:`${me.name}’s national parks`,url});else{await navigator.clipboard.writeText(url);$('share-send').textContent='Copied'}}catch{}};
// Swipe or arrow keys move between parks. Swipes from the screen edge are left to the browser's own Back.
let touch=null;const busyNow=e=>document.querySelector('dialog[open]')||e.target.closest?.('input,select,textarea');
addEventListener('touchstart',e=>{const t=e.touches[0];touch=parkNow&&e.touches.length===1&&!busyNow(e)&&t.clientX>24&&t.clientX<innerWidth-24?[t.clientX,t.clientY,Date.now()]:null},{passive:true});
addEventListener('touchend',e=>{if(!touch)return;const t=e.changedTouches[0],dx=t.clientX-touch[0],dy=t.clientY-touch[1];if(Math.abs(dx)>60&&Math.abs(dx)>2*Math.abs(dy)&&Date.now()-touch[2]<700)step(dx<0?1:-1);touch=null},{passive:true});
addEventListener('keydown',e=>{if(parkNow&&/^Arrow(Left|Right)$/.test(e.key)&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&!busyNow(e))step(e.key==='ArrowRight'?1:-1)});addEventListener('hashchange',route);history.scrollRestoration='manual';
$('open-pack').onclick=()=>{$('prefs').close();drawPack();$('pack').showModal()};
$('book-photos').onclick=$('dock-photos').onclick=()=>{location.hash='photos'};$('photo-files').onchange=e=>{readPhotos([...e.target.files]);e.target.value=''};$('photo-trips').onchange=$('photo-hikes').onchange=$('photo-routes').onchange=countPhotos;$('photo-add').onclick=addTrips;
$('route-drop').onclick=()=>{if(routeKey)dropTrail(routeKey);$('route').close()};
$('route').onclose=()=>{map?.remove();map=null;routeKey=null};
$('flow-play').onclick=()=>{const p=$('flow').classList.toggle('paused');$('flow-play').textContent=p?'Play':'Pause'};
$('pick').onclick=()=>{const l=PARKS.filter(p=>todo.has(p.id));openPark(l[Math.random()*l.length|0])};
$('account-button').onclick=async()=>{if(!me){$('prefs').close();return askAccount()}try{await signOut()}catch(e){$('who-error').textContent=e.message}};
const attempt=async(...a)=>{const bs=$('account').querySelectorAll('button');$('account-error').textContent='';bs.forEach(b=>b.disabled=true);try{await signIn(...a)}catch(e){$('account-error').textContent=e.message}bs.forEach(b=>b.disabled=false)};
$('join').onsubmit=e=>{e.preventDefault();const n=$('name').value.trim();if(n)attempt('register',n)};
$('login').onclick=()=>attempt('login');
$('looks').insertAdjacentHTML('beforeend',Object.entries(LOOKS).map(([k,v])=>`<label data-look="${k}"><i></i><span><input type="radio" name="look" id="look-${k}" value="${k}">${v}</span></label>`).join(''));
$('looks').onchange=e=>{setLook(e.target.value);change('PUT','/theme/'+look)};
$('pines').setAttribute('d',Array.from({length:46},(_,i)=>{const x=i*27,h=44+(i*37%34);return`M${x-11} 352L${x} ${352-h} ${x+11} 352z`}).join(''));
setLook(look);status();if(location.hostname.startsWith('qa-'))$('home').append(' QA');
drawQuiz();route();sync();addEventListener('online',sync);
