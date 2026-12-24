// The pure math behind the page: rain, pipeline and flood models, and the number formats they use.
// Moved verbatim from the inline script in index.html. Types are JSDoc comments, plus two `([])`
// casts; the golden master holds it to the same output.

/** @type {any} */
let TERRAIN;
/** Hand the model the baked terrain from terrain.js. Call before anything else. @param {any} t */
export const useTerrain=t=>{TERRAIN=t};

const NOW=7.108371e6,CAP=26.12e6,GAP=CAP-NOW,UPS=[['Lake Powell',6572560,.282],['Flaming Gorge',2311550,.617],['Blue Mesa',209991,.254],['Navajo',1514710,.893]].map(/** @param {any} r */ ([n,v,p])=>({n,v,c:v/p})),UPGAP=UPS.reduce((a,u)=>a+u.c-u.v,0),POP={lv:2299189,basin:3.7e6},VSL=14.2e6,ACRES={lv:435.29*640,basin:171700*640};
const BLD=104.286083825e9/.35,GDP=178.388e9,EXTRA=1.3/2.4;
const ST=[0,13.4,23.3,32.1,40.1,47.1,53.2,58.6,63.2,67.2,70.5,73.2,75.4,77.2,78.5,79.5,80.2,80.7],CT=[0,8.1,13.3,17.9,22,25.7,28.8,31.5,33.8,35.7,37.2,38.4,39.2,39.7,40,40,40,40];
const HRS=[1,3,6,12,24,48,72,120,168,336,720,1440,2160,4380,6570,8760],HN=['1 hour','3 hours','6 hours','12 hours','1 day','2 days','3 days','5 days','1 week','2 weeks','1 month','2 months','3 months','6 months','9 months','1 year'];
const REC=[[1,15],[3,23.6],[6,32.7],[24,71.9],[48,98.1],[72,155],[120,196],[168,213],[360,240],[720,366],[1440,503],[2160,644],[4380,884],[8760,1042]];
/**
 * Everything the reader can set.
 * @typedef {{mode:string, area:'lv'|'basin', rain:number, dur:number, loss:number, drain:number, down:number,
 *   flood:number, evac:number, uneven:number, soak:number, dutch:boolean, years:number, power:keyof typeof PW,
 *   mile:number, head:number, from:string, to:string, useR:boolean, useS:boolean, skim:number, grab:number}} State
 */
/** @type {State} */
export const S={mode:'rain',area:'lv',rain:600,dur:8,loss:10,drain:5,down:10,flood:10,evac:80,uneven:100,soak:20,dutch:false,years:10,power:'solar',mile:133,head:3000,from:'2016-01-01',to:'2019-12-31',useR:true,useS:true,skim:10,grab:25};
/** @param {any[]} a depth-damage table, percent per foot @param {number} d */
const curve=(a,d)=>{if(d<=0)return 0;const i=Math.floor(d);return i>=a.length-1?a.at(-1)/100:(a[i]+(a[i+1]-a[i])*(d-i))/100};
/** @param {number} d */
const sDam=d=>d>17?Math.min(1,.807+.193*(d-17)/13):curve(ST,d);
/** Undefined past the one-year end of REC; HRS never goes there. @param {number} h @returns {any} */
const record=h=>{for(let i=1;i<REC.length;i++){const[a,x]=REC[i-1],[b,y]=REC[i];if(h<=b)return x*Math.pow(y/x,Math.log(h/a)/Math.log(b/a))}};
const toFill=()=>GAP+(S.area==='basin'?UPGAP:0),need=()=>toFill()*12/ACRES[S.area]/(1-S.loss/100);
/** @param {number} v */
const fromS=v=>.1*Math.pow(2e5,v/1000),toS=/** @param {number} r */ r=>1000*Math.log(r/.1)/Math.log(2e5);
/* Average rate for the wettest T hours, given S.rain over D hours. Uneven rain is shaped like the world records. */
/** @param {number} T @param {number} D */
const spell=(T,D)=>{T=Math.min(T,D);return S.rain/D*Math.pow(record(T)/T/(record(D)/D),S.uneven/100)};
/* Depths over 48 equal slices of the city, from the terrain simulations in terrain.js */
/** @param {number} i @param {number} j @returns {number[]} */
const slices=(i,j)=>{const I=TERRAIN.I,Q=TERRAIN.Q;if(i<=I[0])return Q[0][j].map(/** @param {number} d */ d=>d*Math.max(0,i)/I[0]);let k=1;while(k<I.length-1&&I[k]<i)k++;const f=Math.min(1,Math.log(i/I[k-1])/Math.log(I[k]/I[k-1]));return Q[k-1][j].map(/** @param {number} d @param {number} n */ (d,n)=>d+(Q[k][j][n]-d)*f)};
const LEES=111314,flow=/** @param {number} A @param {number} D @param {number} sc */ (A,D,sc)=>{const Tc=Math.max(6,.75*Math.sqrt(A));return spell(Tc,D)*(1-S.loss/100)*A*645.33*Math.min(1,D/Tc)*sc},
 bank=/** @param {number} A */ A=>1.7e5*Math.pow(A/LEES,.55),stage=/** @param {number} A @param {number} q */ (A,q)=>Math.max(0,20*(Math.pow(q/bank(A),.4)-1))*Math.pow(A/LEES,.12);
/** @param {number} d @param {number} h */
const kill=(d,h)=>{const m=d*.3048;if(d<=0)return 0;if(!S.dutch){const z=(Math.log(m)-5.2)/2,k=1/(1+.2316419*Math.abs(z)),q=.3989423*Math.exp(-(z**2)/2)*k*(.3193815+k*(-.3565638+k*(1.781478+k*(-1.821256+k*1.330274))));return z>0?1-q:q}return Math.min(1,m/h>=1?9.18e-4*Math.exp(1.52*m):1.41e-3*Math.exp(.59*m))};
/** @param {number} t */
function model(t){
 const h=HRS[S.dur],basin=S.area==='basin',keep=1-S.loss/100,af=S.rain*keep*t/12*ACRES[S.area],sc=Math.min(1,t/.6),rise=Math.min(h,24)*sc||1;
 /* in basin mode the whole 1,600 square mile valley watershed drains through the city */
 const net=t?Math.max(0,spell(24,h)*keep*(basin?1600/435.29:1)*sc-S.drain/10):0,sl=slices(net,Math.min(S.dur,4));
 const soak=Math.min(.5,S.soak/1000*Math.max(0,S.rain*t-50)/100);let b=0,c=0,o=0,dead=0;
 const add=/** @param {number} d @param {number} w @param {number} bld @param {number} gdp @param {number} pop */ (d,w,bld,gdp,pop)=>{const wet=d<.5?0:d<1?(d-.5)*2:d;b+=w*bld*Math.max(sDam(wet),soak);c+=w*bld*curve(CT,wet);dead+=w*pop*kill(d,rise)*(1-S.evac/100);if(d>.5)o+=w*gdp/12*(h*t/730+Math.min(24,S.down/10*d))};
 for(const d of sl)add(d,1/48,BLD,GDP,POP.lv);
 const over=/** @param {number} f */ f=>sl.filter(d=>d>=f).length/48,low=sl[45];let depth=low,towns=/** @type {[string,number][]} */([]);const q=basin?flow(LEES,h,sc):0;
 if(basin){const T=TERRAIN.towns,P=T.reduce(/** @param {number} a @param {any} x */ (a,x)=>a+x[3],0),nr=S.flood/100;depth=0;towns=T.map(/** @param {any} x */ x=>{const d=stage(x[4],flow(x[4],h,sc)),w=x[3]/P;depth+=d*w;add(d,w*nr,BLD*EXTRA,GDP*EXTRA,1.3e6);add(0,w*(1-nr),BLD*EXTRA,0,0);return[x[2],d]})}
 const up=basin?Math.min(UPGAP,af):0,l=dead*VSL;return{af,up,dead,l,vol:NOW+af-up,net,over,low,towns,depth,q,b,c,o,cost:b+c+o+l,h,rain:S.rain*t}}
/** @param {number} x @param {number} [d] */
const num=(x,d=0)=>x.toLocaleString('en-US',{maximumFractionDigits:d});
/** @param {number} x */
const inch=x=>num(x,x<10?2:x<100?1:0);
/** @param {number} x */
const money=x=>x>=1e12?'$'+(x/1e12).toFixed(2)+'T':x>=1e9?'$'+num(x/1e9,x<1e10?1:0)+'B':x>=1e6?'$'+num(x/1e6)+'M':'$0';
/** @param {number} d */
const feet=d=>d<=0?'0 ft':d<1?num(Math.max(d*12,.1),1)+' in':num(d,d<10?1:0)+' ft';
/** @param {number} d */
const words=d=>d<1?feet(d).replace('in','inches'):num(d,d<10?1:0)+(num(d,d<10?1:0)==='1'?' foot':' feet');
/** @param {number} h */
const span=h=>h<1?num(h*60)+' min':h<48?num(h,h<10?1:0)+' hr':h<1440?'Day '+Math.ceil(h/24-1e-9):'Month '+Math.ceil(h/730-1e-9);
function events(){
 const m=model(1),lv=S.area==='lv',e=/** @type {[number,string][]} */([]),at=/** @param {number} f @param {string} s */ (f,s)=>{if(f>0&&f<=1)e.push([f,s])};
 const pct=/** @param {number} p */ p=>(CAP*p-NOW+(lv?0:UPGAP))/m.af,firstDepth=/** @param {number} d */ d=>{if(m.depth<d)return 2;let a=0,b=1;for(let i=0;i<30;i++){const c=(a+b)/2;model(c).depth<d?a=c:b=c}return b};
 if(lv){at(4.18/S.rain,'A normal year of Las Vegas rain has already fallen.');
  at(firstDepth(1),'The lowest neighborhoods are a foot deep. Small cars start to float away.');
  at(firstDepth(3),'Water is waist-deep in the lowest neighborhoods.');
  at(firstDepth(10),'First floors are underwater along the washes.');
  at(firstDepth(25),'In the lowest neighborhoods, two-story houses are gone from view.');
  at(firstDepth(55),'Even the palm trees are gone along the Las Vegas Wash.')}
 else{let a=0,b=1;if(m.q>1.7e5){for(let i=0;i<30;i++){const c=(a+b)/2;model(c).q<1.7e5?a=c:b=c}at(b,'The Colorado passes its huge 1921 flood.')}
  at(firstDepth(10),'Rivers run 10 feet over their banks in the average river town.');at(firstDepth(30),'Houses near the rivers are gone from view.');
  at(UPGAP/m.af,'Lake Powell and the other big upstream reservoirs are full. Now the water reaches Lake Mead.')}
 at(pct(.5),'Lake Mead is half full. The white bathtub ring is shrinking.');
 at(pct(1),'Lake Mead is full. Water reaches the top of its capacity behind Hoover Dam.');
 if(m.vol>CAP*1.1)at(pct(1.1),'Rain keeps coming. The extra pours past Hoover Dam.');
 return e.sort((a,b)=>a[0]-b[0])}
/** @param {ReturnType<typeof model>} m */
function verdict(m){
 const lv=S.area==='lv',p=m.vol/CAP,dry=m.depth<=0;
 const a=lv?(m.over(1)<.02?'Most of Las Vegas stays less than a foot deep':`${num(m.over(1)*100)}% of Las Vegas is at least a foot underwater`):(dry?'The rivers stay below their 1921 flood':`River towns see water ${words(m.depth)} over the banks`);
 const b=p>=.9995?(m.vol-CAP>1e5?`Lake Mead is full, with ${num((m.vol-CAP)/1e6,1)} million acre-feet to spare.`:'Lake Mead is full.'):m.up>0&&m.up<UPGAP?'every drop was caught by the reservoirs upstream of Lake Mead.':`Lake Mead is only ${Math.floor(p*100)}% full.`;
 return a+(p>=.9995?', and ':', but ')+b}

/* pipeline */
/**
 * Power options, by how pipe() uses them: name, $ per kW to build, capacity factor, lifetime
 * g CO₂ per kWh, hectares per TWh a year, gas heat rate in MMBtu per MWh (0 if no fuel), note.
 * @type {Record<'solar'|'wind'|'nuclear'|'geo'|'gas'|'ccs', [string,number,number,number,number,number,string]>}
 */
const PW={solar:['Solar with batteries',2175,.24,48,2000,0,'Covers a lot of desert, including tortoise habitat, but burns nothing and uses little water.'],wind:['Onshore wind',1489,.338,11,12000,0,'Lowest emissions here. The land is the whole wind farm; turbines and roads take about 1% of it and the rest stays usable. Kills some birds and bats.'],nuclear:['Nuclear',7861,.911,12,7.1,0,'Tiny footprint and runs day and night. Leaves radioactive waste and needs cooling water, awkward in a desert.'],geo:['Geothermal',3963,.659,38,45,0,'Steady and compact. Southern California has good sites near the Salton Sea, but probably not this many.'],gas:['Natural gas',868,.87,490,410,6.4,'Cheapest to build and by far the dirtiest. It would worsen the warming that is drying out the river.'],ccs:['Gas with carbon capture',2365,.87,130,410,7.1,'Cuts most of the smokestack carbon, but leaks from gas wells remain and the captured CO₂ needs somewhere to go.']};
/** @param {keyof typeof PW} [pw] */
function pipe(pw=S.power){const af=GAP/S.years,kwh=3.6*1233.48+1.024*S.head/.8,twh=af*kwh/1e9,P=PW[pw],mw=twh*1e6/8760/P[2],mgd=af*325851/365/1e6;
 const desal=mgd/50*1e9,line=af/5e5*S.mile*1e6*300,plant=mw*1000*P[1],run=GAP*500,fuel=GAP*kwh/1000*P[5]*3.09;
 return{af,kwh,twh,mw,avg:twh*1e6/8760,mgd,desal,line,plant,run,fuel,cost:desal+line+plant+run+fuel,co2:GAP*kwh*P[3]/1e12,land:twh*P[4]/258.999}}
/** @param {number} m */
const area=m=>{const f=m*27878400;return`${f>=1e9?num(f/1e9,1)+' billion':num(f/1e6,f<1e7?1:0)+' million'} sq ft<small>${num(m,m<10?1:0)} sq mi</small>`};
/* floods: Baton Rouge days above flood stage, centred on the reported months */
/** @type {[number,number,string?,number?][]} */
const RV=[[1927,135,'03-20'],[1935,49,'06-15'],[1937,48,'03-01'],[1939,40],[1944,35,'05-15'],[1949,38],[1973,99,'04-20'],[1974,31],[1975,32,'04-15'],[1979,74,'04-15'],[1983,115,'05-31'],[1991,37],[1993,45],[1994,41],[1997,44,'04-02'],[2008,47,'04-27'],[2011,79,'05-07'],[2015,35],[2017,36,'05-14',1],[2018,67,'04-15'],[2019,211,'01-06',1]];
const day=864e5,ms=/** @param {string} d */ d=>Date.parse(d+'T00:00Z');
const FL=[...RV.map(([y,d,c,e])=>{const m=ms(y+'-'+(c||'05-01'))+(e?d/2*day:0);return{k:'r',e:!!e,n:`Mississippi flood of ${y}`,x:`${d} days above flood stage at Baton Rouge`,d,a:m-d/2*day,b:m+d/2*day}}),
...[['Great Flood of 1913, Ohio Valley','1913-03-23','1913-03-28',14],['Louisiana downpour','2016-08-10','2016-08-18',7.1],['Hurricane Harvey, Texas','2017-08-25','2017-09-01',33],['Hurricane Florence, Carolinas','2018-09-13','2018-09-18',10],['California atmospheric rivers','2022-12-24','2023-01-18',32],['Helene and the storm before it','2024-09-23','2024-09-30',40]].map(/** @param {any} r */ ([n,a,b,g])=>({k:'s',e:true,n,x:`${g} trillion gallons of rain`,g,a:ms(a),b:ms(b)}))].sort((p,q)=>p.a-q.a);
/** @param {any} f */
const fvol=f=>f.k==='r'?f.d*S.skim*25000*1.98347:f.g*1e12/325851*S.grab/100;
const win=()=>{let a=ms(S.from),b=ms(S.to)+day;return[a,Math.max(a+day,b)]};
/** @param {any} f @returns {any} */
const got=f=>{const[a,b]=win();return(f.k==='r'?S.useR:S.useS)?{f,a:Math.max(a,f.a),b:Math.min(b,f.b)}:null};
/** @param {number} till */
const caught=till=>FL.map(got).filter(/** @param {any} g */ g=>g&&g.b>g.a&&g.a<till).map(/** @param {any} g */ g=>({...g,v:fvol(g.f)*(Math.min(g.b,till)-g.a)/(g.f.b-g.f.a)}));
/** @param {any[]} l */
const sum=l=>l.reduce(/** @param {number} a @param {any} g */ (a,g)=>a+g.v,0);
/** @param {number} t */
const date=t=>new Date(t).toLocaleDateString('en-US',{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'}),when=/** @param {number} t @param {any} f */ (t,f)=>f.e?date(t):'About '+new Date(t).toLocaleDateString('en-US',{timeZone:'UTC',month:'short',year:'numeric'}),maf=/** @param {number} x */ x=>num(x/1e6,x<1e7?1:0)+' million acre-feet';

export {NOW,CAP,GAP,UPS,UPGAP,POP,VSL,ACRES,BLD,GDP,EXTRA,ST,CT,HRS,HN,REC,curve,sDam,record,toFill,need,fromS,toS,spell,slices,LEES,flow,bank,stage,kill,model,num,inch,money,feet,words,span,events,verdict,PW,pipe,area,RV,day,ms,FL,fvol,win,got,caught,sum,date,when,maf};
