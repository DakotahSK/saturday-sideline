// Highlight plays: sims games, counts each wow type per game, and checks the text of every highlight (no em dash, undefined, NaN).
require('./stub.js');
eval(require('fs').readFileSync('t.js','utf8')+`
act('pick',{id:'4'});
const N=+(process.argv[2]||240);
const c={games:0,errs:0,bad:0,w:{},ex:{}};
const aR=applyResult;applyResult=function(side,pk,dc,r){
  const n0=G.log.length?G.log[0].t:'',l0=G.ln;aR(side,pk,dc,r);
  if(r.wow){const k=r.wow+'/'+r.kind;c.w[k]=(c.w[k]||0)+1;
    for(const e of G.log.slice(0,Math.max(1,G.ln-l0))){const t=String(e.t);if(/\u2014|\u2013|undefined|NaN|\{[a-zA-Z]+\}/.test(t)){c.bad++;if(c.bad<6)console.log('BAD',t)}
      if(e.k==='wow'||/strip-sacked|tipped/.test(t)){if((c.ex[r.wow]||[]).length<2)(c.ex[r.wow]=c.ex[r.wow]||[]).push(t)}}}
};
for(let n=0;n<N;n++){
  const gs=S.games.filter(g=>!g.done&&g.wk===S.week&&g.h!==S.userId&&g.a!==S.userId);if(!gs.length){act('advance',{});n--;if(S.view==='summary')break;continue}
  const g=gs[0];try{act('watch',{g:String(S.games.indexOf(g))});endIntro();G.auto=false;let i=0;
    while(G.phase!=='over'&&i++<3000)autoStep();
    c.games++;S.view='hub';g.done=true;g.hs=G.su;g.as=G.sc;G=null;S.game=null;
  }catch(e){c.errs++;if(c.errs<3)console.log(e.stack.slice(0,400));S.view='hub';G=null;S.game=null;g.done=true;g.hs=1;g.as=0}
}
const per={};let tot=0;for(const k in c.w){per[k]=+(c.w[k]/c.games).toFixed(2);tot+=c.w[k]}
console.log(JSON.stringify(per));if(process.argv[3])console.log(JSON.stringify(c.ex,null,1));
console.log('wow games '+c.games+' per game '+(tot/c.games).toFixed(2)+' bad '+c.bad+' errs '+c.errs);
if(c.bad||c.errs||c.games<20||tot/c.games<1.5||tot/c.games>12)process.exit(1);
`);
