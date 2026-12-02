// Tiny spreadsheet evaluator (make.fun SPEC.md v1).
import fs from'node:fs';
const{MAKEFUN_INPUT_DIR:IN='/input',MAKEFUN_OUTPUT_DIR:OUT='/output'}=process.env;
const[V,NA,NM,RF,NE,DV,CR]=['#VALUE!','#N/A','#NUM!','#REF!','#NAME?','#DIV/0!','#CIRC!'].map(c=>({e:c}));
const ie=v=>typeof v?.e==='string',fn=x=>isFinite(x)?x:NM,th=v=>{if(ie(v))throw v;return v};
const tk=s=>{const TR=/\s*(?:(\d+\.?\d*)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y,o=[];let m;while(m=TR.exec(s))o.push(m[1]?['n',+m[1]]:m[2]?['s',m[2].slice(1,-1).replaceAll('""','"')]:m[3]?['r',m[3].replaceAll('$','')]:m[4]?['w',m[4].toUpperCase()]:['o',m[5]]);return o};
const ps=s=>{const OPS='<=>=<> & +- */ ^'.split(' '),t=tk(s);let i=0;const at=v=>t[i]?.[0]==='o'&&t[i][1]===v,cl=x=>[x.charCodeAt(0)-64,+x.slice(1)];
const pr=()=>{const x=t[i++],w=x[1];if(x[0]==='r'){const p=w.split(':').map(cl);return p[1]?['g',...p[0],...p[1]]:['r',...p[0]]}if(x[0]==='w'){if(at('(')){i++;const a=[];while(!at(')')){a.push(ex(0));if(at(','))i++}i++;return['f',w,a]}return w==='TRUE'||w==='FALSE'?['l',w==='TRUE']:['?']}if(x[0]!=='o')return['l',w];const e=ex(0);i++;return e};
const pc=()=>{let a=at('-')||at('+')?['u',t[i++][1],pc()]:pr();while(at('%')){i++;a=['p',a]}return a};
const ex=l=>{if(l>4)return pc();let a=ex(l+1);while(t[i]&&OPS[l].includes(t[i][1]))a=['b',t[i++][1],a,ex(l+1)];return a};
return ex(0)};
const NR=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/,
tn=v=>{if(v===+v||v===null||v===!!v)return+v;if(ie(v))return v;const m=NR.exec(v);return m?+m[1]/(m[2]==='%'?100:1):V},
tt=v=>{if(''+v===v||v===null)return v??'';if(ie(v))return v;if(v===!!v)return v?'TRUE':'FALSE';return+v.toPrecision(15)+''},
tb=v=>{if(v===!!v||ie(v))return v;if(v===null)return false;if(v===+v)return v!==0;const u=v.toUpperCase();return u==='TRUE'?true:u==='FALSE'?false:V},
EP=Date.UTC(1899,11,30),
rk=v=>v===+v?0:''+v===v?1:2,
od=(a,b)=>{if(a===null&&b===null)return 0;if(a===null)a=[0,'',false][rk(b)];if(b===null)b=[0,'',false][rk(a)];const x=rk(a),y=rk(b);if(x!==y)return x<y?-1:1;if(x===1){a=a.toLowerCase();b=b.toLowerCase()}return a<b?-1:a>b?1:0},
lk=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){if(l[k]===null||ie(l[k])||rk(l[k])!==rk(v))continue;const o=od(l[k],v);if(t===0?o===0:t===1?o<=0:o>=0){if(t===0)return k;f=k}else if(t!==0)break}return f},
co=s=>s[0]==="'"?s.slice(1):s==='TRUE'||s==='FALSE'?s==='TRUE':/^-?\d+(\.\d+)?$/.test(s)?+s:s,
fv=v=>ie(v)?v.e:v===!!v?(v?'TRUE':'FALSE'):''+v===v?JSON.stringify(v):v===null?'0':''+v;
const evl=text=>{const M=new Map();for(const line of text.split('\n'))if(line){const[ref,ct]=line.split('\t'),c=ref.charCodeAt(0)-64,r=+ref.slice(1),f=ct[0]==='=';M.set(r*32+c,{c,r,ref,f,a:f?ps(ct.slice(1)):0,v:f?0:co(ct)})}
const col=(n,o)=>{const k=n[0];if(k==='r')o.add(n[2]*32+n[1]);else if(k==='g')for(let r=n[2];r<=n[4];r++)for(let c=n[1];c<=n[3];c++)o.add(r*32+c);else for(const a of k==='f'?n[2]:k==='p'?n.slice(1):n.slice(2))col(a,o)};
const cy=new Set();for(const rec of M.values())if(rec.f){const k=rec.r*32+rec.c,seen=new Set(),stack=[],P2={add:s=>stack.push(s)};col(rec.a,P2);while(stack.length){const x=stack.pop();if(x===k){cy.add(k);break}if(seen.has(x))continue;seen.add(x);const g=M.get(x);if(g?.f)col(g.a,P2)}}
const cv=(c,r)=>{const k=r*32+c,rec=M.get(k);if(!rec?.f)return rec?rec.v:null;if(cy.has(k))return CR;if(!rec.d){rec.d=true;rec.v=sv(rec.a)??0}return rec.v};
const ro=n=>n[0]==='g'?n:n[0]==='r'?['g',n[1],n[2],n[1],n[2]]:null,
cs=q=>{const o=[];for(let r=q[2];r<=q[4];r++)for(let c=q[1];c<=q[3];c++)o.push(cv(c,r));return o},
wn=x=>Math.trunc(th(tn(ev(x)))),
sv=x=>{try{return ev(x)}catch(e){if(!ie(e))throw e;return e}},
agg=(args,m)=>{const xs=[];for(const a of args){const q=ro(a);if(q)for(const v of cs(q)){th(v);if(v===+v)xs.push(v)}else xs.push(th(tn(ev(a))))}if(m===1&&!xs.length)return DV;let s=m<2?0:xs[0]??0;for(const x of xs)s=m<2?s+x:m===2?Math.min(s,x):Math.max(s,x);return m<2?fn(m?s/xs.length:s):s},
sd=(args,left)=>{if(args.length>2||!args.length)return V;const t=th(tt(ev(args[0]))),n=args.length===2?wn(args[1]):1;if(n<0)return V;return left?t.slice(0,n):n===0?'':t.slice(-n)},
pt=(args,k)=>{if(args.length!==1)return V;const n=Math.floor(th(tn(ev(args[0]))));if(n<61||n>2958465)return NM;const d=new Date(EP+n*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]},
vq=a=>{const v=th(ev(a[0]));if(v===null)return NA;const q=ro(a[1]);return q?[v,q]:V};
const F={SUM:a=>agg(a,0),AVERAGE:a=>agg(a,1),MIN:a=>agg(a,2),MAX:a=>agg(a,3),
COUNT(a){let n=0;for(const x of a){const q=ro(x);if(q){for(const v of cs(q))if(v===+v)n++}else{const v=sv(x);if(v===+v||v===!!v||(''+v===v&&!ie(tn(v))))n++}}return n},
IF:a=>a.length<2||a.length>3?V:th(tb(ev(a[0])))?ev(a[1]):a.length===3?ev(a[2]):false,
CONCAT(a){let s='';for(const x of a){const q=ro(x);for(const v of q?cs(q):[ev(x)])s+=th(tt(v))}return s},
LEFT:a=>sd(a,1),RIGHT:a=>sd(a,0),
LEN:a=>a.length!==1?V:th(tt(ev(a[0]))).length,
VLOOKUP(a){if(a.length<3||a.length>4)return V;const[v,q]=th(vq(a));const col=wn(a[2]),ap=a.length===4?th(tb(ev(a[3]))):true;if(col<1)return V;if(col>q[3]-q[1]+1)return RF;const k=lk(v,cs(['g',q[1],q[2],q[1],q[4]]),ap?1:0);return k<0?NA:cv(q[1]+col-1,q[2]+k)},
INDEX(a){if(a.length<2||a.length>3)return V;const q=ro(a[0]);if(!q)return V;let row=wn(a[1]),col=a.length===3?wn(a[2]):1;if(a.length<3&&q[2]===q[4]&&q[3]>q[1]){col=row;row=1}if(row<1||col<1)return V;if(row>q[4]-q[2]+1||col>q[3]-q[1]+1)return RF;return cv(q[1]+col-1,q[2]+row-1)},
MATCH(a){if(a.length<2||a.length>3)return V;const[v,q]=th(vq(a)),t=a.length===3?Math.sign(wn(a[2])):1;if(q[2]!==q[4]&&q[1]!==q[3])return NA;const k=lk(v,cs(q),t);return k<0?NA:k+1},
DATE(a){if(a.length!==3)return V;const[y,m,d]=a.map(wn);if(y<1900||y>9999)return NM;const s=(Date.UTC(y,m-1,d)-EP)/864e5;return s>=61&&s<=2958465?s:NM},
YEAR:a=>pt(a,0),MONTH:a=>pt(a,1),DAY:a=>pt(a,2)};
const ev=n=>{const k=n[0];return k==='l'?n[1]:k==='r'?cv(n[1],n[2]):k==='g'?V:k==='?'?NE:k==='u'?(n[1]==='+'?ev(n[2]):-th(tn(ev(n[2])))):k==='p'?th(tn(ev(n[1])))/100:k==='f'?(Object.hasOwn(F,n[1])?F[n[1]](n[2]):NE):((op,a,b)=>{if(op==='&')return th(tt(a))+th(tt(b));if('<=>=<>'.includes(op)){th(a);th(b);const o=od(a,b);return{'=':!o,'<>':!!o,'<':o<0,'>':o>0,'<=':o<=0,'>=':o>=0}[op]}const x=th(tn(a)),y=th(tn(b));if(op==='/')return y===0?DV:fn(x/y);if(op==='^')return x===0&&y<=0?(y?DV:NM):fn(x**y);return fn(op==='+'?x+y:op==='-'?x-y:x*y)})(n[1],sv(n[2]),sv(n[3]))};
return[...M.values()].filter(r=>r.f).map(r=>r.ref+'\t'+fv(cv(r.c,r.r))+'\n').join('')};
for(const id of fs.readdirSync(IN)){let a='';try{a=evl(fs.readFileSync(IN+'/'+id+'/workbook.txt','utf8'))}catch{}const d=OUT+'/'+id;fs.mkdirSync(d,{recursive:true});fs.writeFileSync(d+'/values.txt',a)}
