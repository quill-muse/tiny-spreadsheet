import*as N from'node:fs';import*as P from'node:path';
const[DV,VL,RF,NM,NA,NU,CI]='#DIV/0! #VALUE! #REF! #NAME? #N/A #NUM! #CIRC!'.split(' ').map(e=>({e}));
const isE=v=>typeof v?.e==='string';
const fin=x=>Number.isFinite(x)?x:NU;
const tn=v=>typeof v==='number',te=v=>typeof v==='string',tb=v=>typeof v==='boolean';
const MM=Math.min,MX=Math.max;
const TRE=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2})(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),:]))/y;
function parse(s){const ts=[];{let a=0,m;while((TRE.lastIndex=a,m=TRE.exec(s))){a=TRE.lastIndex;ts.push(m);}}let i=0;
const io=v=>ts[i]?.[5]===v;
const eat=v=>io(v)?(i++,1):0;
const bin=(nx,ops)=>()=>{let a=nx();while(ts[i]&&ops.includes(ts[i][5]))a=[2,ts[i++][5],a,nx()];return a;};
const prim=()=>{const t=ts[i++];
if(t[1])return[4,+t[1]];
if(t[2])return[4,t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){const co=s=>[s.charCodeAt(0)-64,+s.slice(1)],p=co(t[3].replaceAll('$',''));if(eat(':')){const q=co(ts[i++][3].replaceAll('$',''));return[1,MM(p[0],q[0]),MM(p[1],q[1]),MX(p[0],q[0]),MX(p[1],q[1])];}return[0,...p];}
if(t[4]){const w=t[4].toUpperCase();if(eat('(')){const as=[];while(!io(')')){as.push(cmp());if(!eat(','))break;}eat(')');return[5,w,as];}
return w==='TRUE'||w==='FALSE'?[4,w==='TRUE']:[6,w];}
if(t[5]==='('){const e=cmp();eat(')');return e;}return[6,''];};
const un=()=>io('-')||io('+')?[3,ts[i++][5],un()]:prim();
const pct=()=>{let a=un();while(eat('%'))a=[3,'%',a];return a;};
const cmp=['^','*\/','+-','&',['=','<>','<','>','<=','>=']].reduce((f,o)=>bin(f,o),pct);
return cmp();}
const NUMRE=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const toNum=v=>tn(v)?v:v===null?0:isE(v)?v:tb(v)?v?1:0:(m=>!m?VL:m[2]?+m[1]/100:+m[1])(NUMRE.exec(v));
const toText=v=>te(v)?v:v===null?'':isE(v)?v:tb(v)?v?'TRUE':'FALSE':v===0?'0':''+Number(v.toPrecision(15));
const toBool=v=>tb(v)?v:isE(v)?v:v===null?false:tn(v)?v!==0:(u=>u==='TRUE'?true:u==='FALSE'?false:VL)(v.toUpperCase());
const rank=v=>tn(v)?0:te(v)?1:2;
const order=(a,b)=>{if(a===null||b===null){if(a===b)return 0;const s=x=>tb(x)?false:tn(x)?0:'';a=a===null?s(b):a;b=b===null?s(a):b;}
const x=rank(a),y=rank(b),u=x===1?a.toLowerCase():a,w=y===1?b.toLowerCase():b;return x!==y?(x<y?-1:1):u<w?-1:u>w?1:0;};
const rc=n=>n[0]===1?n:n[0]===0?[1,n[1],n[2],n[1],n[2]]:null;
const lookup=(v,list,t)=>{let f=-1;for(let k=0;k<list.length;k++){const x=list[k];if(x===null||isE(x)||rank(x)!==rank(v))continue;const o=order(x,v);if(t===0?o===0:t>0?o<=0:o>=0)f=k;else if(t)break;}return f;};
const fv=v=>isE(v)?v.e:tb(v)?(v?'TRUE':'FALSE'):te(v)?JSON.stringify(v):v+'';
function wb(text){
const at={},fs=[];
for(const line of text.split('\n')){if(!line)continue;const[ref,...rest]=line.split('\t'),s=rest.join('\t'),c=ref.charCodeAt(0)-64,r=+ref.slice(1),z=s[0]==='=';
const cell={ref,c,r,z,ast:z?parse(s.slice(1)):null,v:z?undefined:s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s};at[r*32+c]=cell;if(z)fs.push(cell);}
for(const f of fs){const out=[],st=[f.ast];
while(st.length){const n=st.pop();if(n[0]===0){const y=at[n[2]*32+n[1]];if(y&&y.z)out.push(y);}else if(n[0]===1)for(const y of fs)if(y.c>=n[1]&&y.c<=n[3]&&y.r>=n[2]&&y.r<=n[4])out.push(y);
st.push(...n.filter(v=>v&&typeof v==='object'));}
f.d=out;}
for(const f of fs){const seen=[],st=[...f.d];while(st.length){const x=st.pop();if(x===f){f.v=CI;break;}if(!seen.includes(x)){seen.push(x);st.push(...x.d);}}}
const cv=(c,r)=>{const x=at[r*32+c];return!x?null:!x.z?x.v:x.v??(x.v=ev(x.ast)??0);};
const cs=q=>{const o=[],w=q[3]-q[1]+1;for(let i=0;i<(q[4]-q[2]+1)*w;i++)o.push(cv(q[1]+i%w,q[2]+(i/w|0)));return o;};
const ns=args=>{const o=[];for(const a of args){const q=rc(a);for(const v of q?cs(q):[toNum(ev(a))]){if(isE(v))return v;if(tn(v))o.push(v);}}return o;};
const wn=a=>{const v=toNum(ev(a));return isE(v)?v:Math.trunc(v);};
const lk=a=>{const v=ev(a[0]),q=rc(a[1]);return isE(v)?v:v===null?NA:!q?VL:[v,q];};
const bad=(a,m,x)=>a.length<m||a.length>x;
const LR=left=>a=>{if(bad(a,1,2))return VL;const t=toText(ev(a[0]));if(isE(t))return t;const n=a.length<2?1:wn(a[1]);return isE(n)?n:n<0?VL:left?t.slice(0,n):n===0?'':t.slice(-n);};
const PT=k=>a=>{if(bad(a,1,1))return VL;let n=toNum(ev(a[0]));if(isE(n))return n;n=Math.floor(n);if(n<61||n>2958465)return NU;const t=new Date((n-25569)*864e5);return[t.getUTCFullYear(),t.getUTCMonth()+1,t.getUTCDate()][k];};
const mf=gt=>a=>{const xs=ns(a);return isE(xs)?xs:xs.length?(gt?MX:MM)(...xs):0;};
const F={
SUM(a){const xs=ns(a);return isE(xs)?xs:fin(xs.reduce((s,x)=>s+x,0));},
AVERAGE(a){const xs=ns(a);return isE(xs)?xs:xs.length?fin(xs.reduce((s,x)=>s+x,0)/xs.length):DV;},
MIN:mf(0),MAX:mf(1),
COUNT(a){let n=0;for(const x of a){const q=rc(x);for(const v of q?cs(q):[ev(x)])if(tn(v)||(!q&&(tb(v)||(te(v)&&!isE(toNum(v))))))n++;}return n;},
IF(a){if(bad(a,2,3))return VL;const c=toBool(ev(a[0]));if(isE(c))return c;return c?ev(a[1]):a.length===3?ev(a[2]):false;},
VLOOKUP(a){if(bad(a,3,4))return VL;const r=lk(a);if(isE(r))return r;const[v,q]=r,col=wn(a[2]);if(isE(col))return col;const ap=a.length<4||toBool(ev(a[3]));if(isE(ap))return ap;if(col<1||col>q[3]-q[1]+1)return col<1?VL:RF;const k=lookup(v,cs([1,q[1],q[2],q[1],q[4]]),ap?1:0);return k<0?NA:cv(q[1]+col-1,q[2]+k);},
INDEX(a){if(bad(a,2,3))return VL;const q=rc(a[0]);if(!q)return VL;let row=wn(a[1]),col=a.length===3?wn(a[2]):1;if(isE(row))return row;if(isE(col))return col;if(a.length<3&&q[2]===q[4]&&q[3]>q[1]){col=row;row=1;}return row<1||col<1?VL:row>q[4]-q[2]+1||col>q[3]-q[1]+1?RF:cv(q[1]+col-1,q[2]+row-1);},
MATCH(a){if(bad(a,2,3))return VL;const r=lk(a);if(isE(r))return r;const[v,q]=r;let t=a.length===3?wn(a[2]):1;if(isE(t))return t;t=Math.sign(t);if(q[2]!==q[4]&&q[1]!==q[3])return NA;const k=lookup(v,cs(q),t);return k<0?NA:k+1;},
CONCAT(a){let s='';for(const x of a){const q=rc(x);for(const v of q?cs(q):[ev(x)]){const t=toText(v);if(isE(t))return t;s+=t;}}return s;},
LEFT:LR(1),RIGHT:LR(0),
LEN(a){if(bad(a,1,1))return VL;const t=toText(ev(a[0]));return isE(t)?t:t.length;},
DATE(a){if(a.length!==3)return VL;const p=a.map(x=>wn(x));const e=p.find(isE);if(e)return e;if(p[0]<1900||p[0]>9999)return NU;const se=Date.UTC(p[0],p[1]-1,1)/864e5+(p[2]-1)+25569;return se<61||se>2958465?NU:se;},
YEAR:PT(0),MONTH:PT(1),DAY:PT(2)};
function ev(n){const k=n[0];
if(k===4)return n[1];
if(k===0)return cv(n[1],n[2]);
if(k===1||k===6)return k===1?VL:NM;
if(k===3){const v=ev(n[2]),x=toNum(v);return n[1]==='+'?v:isE(x)?x:n[1]==='%'?x/100:x===0?0:-x;}
if(k===5)return Object.hasOwn(F,n[1])?F[n[1]](n[2]):NM;
const op=n[1],a=ev(n[2]),b=ev(n[3]);
if(op==='&'){const s=toText(a),t=toText(b);return isE(s)?s:isE(t)?t:s+t;}
if('=<>'.includes(op[0])){if(isE(a))return a;if(isE(b))return b;const o=order(a,b);return[o===0,o!==0,o<0,o>0,o<=0,o>=0][['=','<>','<','>','<=','>='].indexOf(op)];}
const x=toNum(a),y=toNum(b);if(isE(x))return x;if(isE(y))return y;
if(op==='/')return y===0?DV:fin(x/y);
if(op==='^'){if(x===0)return y===0?NU:y<0?DV:0;const p=Math.pow(x,y);return Number.isNaN(p)?NU:fin(p);}
return fin(op==='+'?x+y:op==='-'?x-y:x*y);}
return fs.map(x=>x.ref+'\t'+fv(cv(x.c,x.r))+'\n').join('');
}
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
for(const id of N.readdirSync(I)){const text=N.readFileSync(P.join(I,id,'workbook.txt'),'utf8');const out=wb(text);N.mkdirSync(P.join(O,id),{recursive:true});N.writeFileSync(P.join(O,id,'values.txt'),out);}
