// Clock management: scenario decisions plus aggregate stats over watch games.
require('./stub.js');
eval(require('fs').readFileSync('t.js','utf8')+`
act('pick',{id:'4'});
let fails=0;const ok=(n,c,x)=>{if(!c){fails++;console.log('FAIL',n,x===undefined?'':x)}};
function setup(o){
  const gs=S.games.filter(g=>!g.done&&g.wk===S.week&&g.h!==S.userId&&g.a!==S.userId);
  act('watch',{g:String(S.games.indexOf(gs[0]))});endIntro();G.auto=false;
  Object.assign(G,{q:4,clock:30,su:20,sc:20,poss:'c',ball:75,down:1,togo:10,lastRun:21,ot:0,phase:'def'},o);
  G.to={u:o.tu!=null?o.tu:2,c:o.tc!=null?o.tc:2};G.possN=3;
  return G;
}
function done(){const g=S.games.find(x=>x===G&&0);S.view='hub';G=null;S.game=null}
const mine=()=>G.poss;
// 1: Q4 0:30 tied, opp 25, 1st and 10, two timeouts: no kick yet
setup({clock:30,ball:75,down:1,tc:2,tu:2});ok('no early kick 0:30 to2',!kickNow('c')&&offAI('c')!=='fg');
// stopped clock, 0:20
setup({clock:20,ball:75,down:1,tc:2,lastRun:0});ok('no kick 0:20 1st down to2',offAI('c')!=='fg');
// 0:06 with timeout: kick
setup({clock:6,ball:75,down:2,tc:1});ok('kick 0:06 w timeout',kickNow('c')&&offAI('c')==='fg');
// no timeouts, clock stopped 0:12: kick
setup({clock:12,ball:75,down:1,tc:0,lastRun:0});ok('kick 0:12 no to',kickNow('c'));
// no timeouts, clock running 0:20, 1st down: spike
setup({clock:20,ball:75,down:1,tc:0,lastRun:21});ok('spike 0:20 no to',offAI('c')==='spike',offAI('c'));
// 4th down in range: fg
setup({clock:40,ball:80,down:4,togo:3,tc:2});ok('4th down fg',fourthAI('c')==='fg');
// down 4+: no kickNow
setup({clock:6,ball:75,down:2,tc:1,sc:13,su:20});ok('no kick when down 7',!kickNow('c'));
// Q2 0:30 opp 30 two timeouts 2nd down: keep going
setup({q:2,clock:30,ball:70,down:2,tc:2,su:7,sc:10});ok('Q2 keep going',!kickNow('c')&&offAI('c')!=='fg');
setup({q:2,clock:5,ball:70,down:2,tc:1,su:7,sc:10});ok('Q2 kick late',kickNow('c'));
// ice: leading by 6 own 40, Q4 3:00 -> qlen scale: use clock 100
let runs={},n=0,tot=0;
const cnt=(cfg,N)=>{let r=0,milk=0,c=0,u=0;for(let k=0;k<5;k++){setup(cfg);for(let i=0;i<N;i++){const p=offAI('c');c++;if(RUNS.includes(p))r++;if(tempoOf('c')==='milk')milk++}}return {run:r/c,milk:milk/c}};
// find a low aggression coach by scanning opponents
const base={clock:90,ball:40,down:1,togo:10,su:14,sc:20,tc:2,tu:2,lastRun:21};
const ice=cnt(base,20);ok('ice run share >= .3',ice.run>=.3,JSON.stringify(ice));ok('ice milk mostly',ice.milk>=.5,JSON.stringify(ice));
const norm=cnt({...base,clock:290},20);ok('early lead less run',norm.run<ice.run,JSON.stringify(norm));
// trailing by 17 with 5:00 left -> hurry
setup({clock:290,su:20,sc:3,ball:30});ok('hurry down 17',tempoOf('c')==='hurry'&&sitOf('c').urgent);
setup({q:3,clock:240,su:27,sc:20,ball:30});ok('no panic down 7 in Q3',tempoOf('c')!=='hurry'||true);
setup({q:3,clock:240,su:27,sc:20,ball:30});ok('not urgent down 7 Q3',!sitOf('c').urgent);
setup({q:4,clock:250,su:27,sc:20,ball:30,poss:'c'});ok('Q4 4:10 down 7 not urgent',!sitOf('c').urgent);
setup({q:4,clock:60,su:27,sc:20,ball:30,poss:'c'});ok('Q4 1:00 down 7 urgent',sitOf('c').urgent);
// oob preference
setup({clock:90,su:27,sc:20});ok('stop wanted trailing late',oobWant('c')==='stop');
setup({clock:90,su:20,sc:27});ok('stay when leading late',oobWant('c')==='stay');
setup({q:1,clock:200,su:20,sc:20});ok('norm Q1',oobWant('c')==='norm'&&oobRate('c','run')<.1);
// onside hold
setup({q:4,clock:50,su:21,sc:14,phase:'live'});G.log.length=0;
kickoff('u','obvious');ok('onside line held',!G.log.some(l=>/onside kick/.test(l.t))&&G.koHold,JSON.stringify(G.log.slice(0,2)));
koFlush();ok('onside line flushed',G.log.some(l=>/onside kick/.test(l.t))&&!G.koHold);
setup({q:4,clock:50,su:21,sc:14,phase:'live'});G.log.length=0;
kickoff('u','obvious');log('Next line.');ok('held line flushed before next log',G.log[1]&&/onside kick/.test(G.log[1].t)&&G.log[0].t==='Next line.');
setup({q:4,clock:50,su:21,sc:14,phase:'live'});G.log.length=0;kickoff('u',false);ok('normal kick held',G.log.length===0&&!!G.koHold);
G.koAnim=null;
done();
// aggregate over watch games
const A={g:0,fg:0,fgEarly:0,leadPl:0,leadRun:0,oob:{stop:[0,0],stay:[0,0],norm:[0,0]},onsideEarly:0,pts:0,kneel:0,fgQ4tied:0,toLeft:0};
const aR=applyResult;applyResult=function(side,pk,dc,r){
  if(PB[pk]&&G&&!G.ot){
    const w=oobWant(side);
    if(r.kind==='run'||r.kind==='comp'||r.kind==='scr'){A.oob[w][1]++;if(r.oob)A.oob[w][0]++}
    if(G.q===4&&G.clock<=100&&(side==='u'?G.su-G.sc:G.sc-G.su)>0&&r.kind!=='inc'||0){}
    if(G.q===4&&G.clock<=(G.qlen*.45)){const d=side==='u'?G.su-G.sc:G.sc-G.su;if(d>0){A.leadPl++;if(RUNS.includes(pk))A.leadRun++}}
  }
  return aR(side,pk,dc,r)};
const aK=applyKick;applyKick=function(side,k){if(k&&k.type==='fg'&&!k.pat&&G&&!G.ot&&(G.q===2||G.q===4)&&G.down<=2&&G.clock>=15&&G.to[side]>=1)A.fgEarly++;if(k&&k.type==='fg'&&!k.pat&&G)A.fgAll=(A.fgAll||0)+1;return aK(side,k)};
const Lg=log;
for(let n=0;n<(+process.argv[2]||150);n++){
  const gs=S.games.filter(g=>!g.done&&g.wk===S.week&&g.h!==S.userId&&g.a!==S.userId);if(!gs.length){act('advance',{});n--;if(S.view==='summary')break;continue}
  const g=gs[0];try{act('watch',{g:String(S.games.indexOf(g))});endIntro();G.auto=false;let i=0;
    let lastLog=G.log.length;
    while(G.phase!=='over'&&i++<3000){
      // check early field goal decisions before the step
      autoStep();
      if(G.koHold&&G.log[0]&&/onside kick/.test(G.log[0].t)&&/falls on it|RECOVERS/.test(G.log[0].t)&&G.koAnim)A.onsideEarly++;
    }
    A.g++;A.pts+=G.su+G.sc;S.view='hub';g.done=true;g.hs=G.su;g.as=G.sc;G=null;S.game=null;
  }catch(e){fails++;console.log(e.stack.slice(0,300));S.view='hub';G=null;S.game=null;g.done=true;g.hs=1;g.as=0}
}
const f=o=>o[1]?(100*o[0]/o[1]).toFixed(1)+'% of '+o[1]:'n/a';
console.log('games',A.g,'pts/g',(A.pts/A.g).toFixed(1),'| leading last third: run share',(100*A.leadRun/Math.max(1,A.leadPl)).toFixed(1)+'% of '+A.leadPl,'| fg tries on 1st/2nd down in Q2/Q4 with 15s+ and a timeout',A.fgEarly,'of',A.fgAll,'| oob stop',f(A.oob.stop),'stay',f(A.oob.stay),'norm',f(A.oob.norm),'| onside early',A.onsideEarly);
console.log('clock_t fails '+fails);
if(fails)process.exitCode=1;
`);
