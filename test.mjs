import {spawn} from 'node:child_process'
import assert from 'node:assert/strict'
import {setTimeout as wait} from 'node:timers/promises'
const p=spawn(process.execPath,['server.mjs'],{cwd:new URL('.',import.meta.url),env:{...process.env,PORT:'4389',AGRO_DB:':memory:',OPENAI_API_KEY:''},stdio:'inherit'})
let cookie=''
async function call(url,b={},status=200){
 let r=await fetch('http://127.0.0.1:4389/'+url,{method:'POST',headers:{cookie,'Content-Type':'application/json'},body:JSON.stringify(b)})
 cookie=r.headers.get('set-cookie')?.split(';')[0]??cookie
 let result=await r.json();assert.equal(r.status,status,url+JSON.stringify(result));return result}
try{
await wait(600)
let u={email:'a@test.com',name:'A',password:'teste123456'}
await call('state',{},401);await call('register',u);await call('profile',{data:{name:'B'}})
let data={name:'Fazenda',city:'Santarém',area:'20'}
let {id}=await call('farm',{data});await call('farm',{data:{...data,area:'22'},id})
await call('save',{id,kind:'soil',data:{ph:'6'}})
await call('logout');await call('login',{...u,password:'errada12345'},401)
await call('register',{...u,email:'b@test.com'})
for(let url of ['history','remove','farm','save'])await call(url,{id,data},404)
await call('login',u);let s=await call('state');assert.equal(s.profile.name,'B');assert.equal(s.farms[0].area,'22')
assert.equal((await call('history',{id}))[0].info.ph,'6')
await call('ask',{id,question:'Oi'},503)
await call('remove',{id});assert.equal((await call('state')).farms.length,0)
console.log('OK contas, sessão, perfil, propriedades, isolamento, histórico e IA offline')
}finally{p.kill()}
