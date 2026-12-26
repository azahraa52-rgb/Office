const {chromium}=require('playwright'),{spawn}=require('child_process');(async()=>{const sv=spawn('python3',['-m','http.server','8125','-d',__dirname+'/site'],{stdio:'ignore'});await new Promise(r=>setTimeout(r,700));
const mk=async e=>(await(await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=fake',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({email:e,password:'secret12',returnSecureToken:true})})).json()).idToken;
const t1=await mk('partner1@example.com'),t2=await mk('partner2@example.com'),t3=await mk('x@example.com');
const B='http://127.0.0.1:8080/v1/projects/demo-office/databases/(default)/documents',N='projects/demo-office/databases/(default)/documents/';
const enc=v=>v===null?{nullValue:null}:typeof v==='string'?{stringValue:v}:typeof v==='number'?{integerValue:String(v)}:typeof v==='boolean'?{booleanValue:v}:{mapValue:{fields:F(v)}},F=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,enc(v)]));
const own={authorization:'Bearer owner','content-type':'application/json'};
// بيانات قديمة بدون v مثل الموجودة هسة
const seed=(p,o)=>fetch(B+'/'+p,{method:'PATCH',headers:own,body:JSON.stringify({fields:F(o)})});
await seed('projects/old1',{name:'مشروع قديم',agreed:9000000,client:'',phone:'',status:'open',at:1});
await seed('entries/eold',{type:'exp',amount:100000,date:'2026-12-20',note:'قديم',at:1,where:'office',cat:'إيجار',pays:{box:100000}});
const b=await chromium.launch({args:['--no-proxy-server']});const errs=[];
const open=async em=>{const p=await(await b.newContext({viewport:{width:390,height:844}})).newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(e.message));await p.goto('http://127.0.0.1:8125/');await p.waitForSelector('#lg:not([hidden])');await p.fill('#l-em',em);await p.fill('#l-pw','secret12');await p.click('#l-ok');await p.waitForSelector('#plist .pj a');return p};
const go=(p,h)=>p.click(`#nav a[href="#${h}"]`),closed=(p,d)=>p.waitForSelector(d+':not([open])',{state:'attached'});
let p,q;try{p=await open('partner1@example.com');q=await open('partner2@example.com');
await go(p,'office');await p.fill('#s-n0','أحمد');await p.fill('#s-e0','partner1@example.com');await p.fill('#s-n1','علي');await p.fill('#s-e1','Partner2@example.com');await p.click('#fs .pri');await p.waitForFunction(()=>/انحفظت/.test(document.querySelector('#toast').textContent));
await p.click('#add');await p.click('input[value=rec]',{force:true});await p.fill('#e-amt','6000000');await p.selectOption('#e-where','old1');await p.click('#e-ok');await closed(p,'#de');
await q.click('#add');await q.fill('#e-amt','2000000');await q.selectOption('#e-where','new');await q.fill('#e-pn','مشروع ثاني');await q.selectOption('#e-who','debt');await q.fill('#e-supn','محل النور');await q.click('#e-ok');await closed(q,'#de');console.log('3-doc batch ok');
await q.click('#add');await q.fill('#e-amt','4000000');await q.selectOption('#e-where','old1');await q.click('#e-ok');await closed(q,'#de');
await go(p,'ledger');await p.waitForFunction(()=>document.querySelector('#llist').innerText.includes('سجلها: علي'));
await go(q,'ledger');await q.click('#llist .ls button:has-text("إيجار")');await q.fill('#e-amt','90000');await q.click('#e-ok');await closed(q,'#de');console.log('legacy edit ok');
await q.click('#llist .ls button:has-text("تسديد من صاحب")');await q.click('#e-del');await closed(q,'#de');
await go(p,'changes');await p.waitForFunction(()=>document.querySelector('#v-changes').innerText.includes('حذف'));
console.log((await p.innerText('#v-changes')).split('\n').filter(Boolean).slice(0,26).join(' | '));await p.screenshot({path:__dirname+'/ch.png'});
await p.click('[data-a=back]');await p.waitForFunction(()=>document.querySelector('#v-changes').innerText.includes('رجّع'));console.log('restored');
await go(p,'profits');await p.click('[data-p=old1]');console.log(await p.innerText('#r-c'));await p.click('#r-ok');await closed(p,'#dr');await p.waitForSelector('#v-profits .ls');await p.screenshot({path:__dirname+'/pr.png',fullPage:true});
await q.click('#add');await q.fill('#e-amt','500000');console.log('done project listed?',await q.$$eval('#e-where option',o=>o.map(x=>x.textContent).join()));await q.click('#de [data-a=close]');
}catch(e){console.log('FAIL',e.message.slice(0,300),p&&await p.textContent('#e-err'),q&&await q.textContent('#e-err'));}
// محاولات تلاعب
const get=async x=>(await(await fetch(B+'/'+x,{headers:own})).json()).fields;
const list=async c=>(await(await fetch(B+'/'+c+'?pageSize=300',{headers:own})).json()).documents||[];
const commit=async(t,w)=>(await fetch(B+':commit',{method:'POST',headers:{authorization:'Bearer '+t,'content-type':'application/json'},body:JSON.stringify({writes:w})})).status;
const cur=await get('entries/eold'),v=+cur.v.integerValue,nx=(by,amt)=>({...cur,amount:{integerValue:String(amt)},v:{integerValue:String(v+1)},by:{stringValue:by}});
const W=(d,by,before=cur,logBy=by,after=d)=>[{update:{name:N+'entries/eold',fields:d}},{update:{name:N+'log/entries_eold_'+(v+1),fields:{c:{stringValue:'entries'},id:{stringValue:'eold'},by:{stringValue:logBy},before:{mapValue:{fields:before}},after:{mapValue:{fields:after}}}},updateTransforms:[{fieldPath:'at',setToServerValue:'REQUEST_TIME'}]}];
const me='partner2@example.com',o1='partner1@example.com';
console.log('edit without log',await commit(t2,[W(nx(me,5),me)[0]]));
console.log('hard delete',await commit(t2,[{delete:N+'entries/eold'}]));
console.log('as other person',await commit(t2,W(nx(o1,5),o1)));
console.log('false old value',await commit(t2,W(nx(me,5),me,{...cur,amount:{integerValue:'1'}})));
console.log('false new value',await commit(t2,W(nx(me,5),me,cur,me,nx(me,7))));
const lid=(await list('log'))[0].name;
console.log('log delete',await commit(t2,[{delete:lid}]),'log edit',await commit(t2,[{update:{name:lid,fields:{by:{stringValue:'z'}}}}]));
console.log('change creator',await commit(t2,W({...nx(me,5),cr:{stringValue:o1}},me)));
console.log('stranger',await commit(t3,W(nx('x@example.com',5),'x@example.com')));
console.log('honest write (want 200)',await commit(t2,W(nx(me,5),me)));
console.log('errs',errs);await b.close();sv.kill();process.exit()})()
