import http from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {randomBytes,createHash,scrypt,timingSafeEqual} from 'node:crypto'
import {promisify} from 'node:util'
import {readFileSync} from 'node:fs'
import {consult} from './assistant.mjs'
import {fileURLToPath} from 'node:url'
const db=new DatabaseSync(process.env.AGRO_DB||fileURLToPath(new URL('campo.sqlite',import.meta.url)))
db.exec(`PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,email TEXT UNIQUE NOT NULL,salt TEXT,hash BLOB,profile TEXT);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,owner INTEGER REFERENCES users ON DELETE CASCADE,expires INTEGER);
CREATE TABLE IF NOT EXISTS farms(id INTEGER PRIMARY KEY AUTOINCREMENT,owner INTEGER REFERENCES users ON DELETE CASCADE,info TEXT);
CREATE TABLE IF NOT EXISTS entries(id INTEGER PRIMARY KEY, farm INTEGER REFERENCES farms ON DELETE CASCADE,kind TEXT,info TEXT,created INTEGER);
CREATE INDEX IF NOT EXISTS byfarm ON entries(farm,kind,created);`)
const run=(sql,...a)=>db.prepare(sql).run(...a),one=(sql,...a)=>db.prepare(sql).get(...a)
const rand=()=>randomBytes(32).toString('hex'),digest=x=>createHash('sha256').update(x).digest('hex')
const attempts=new Map(),busy=new Set()
function check(ok,msg='Confira os campos.',status=400){if(!ok)throw Object.assign(Error(msg),{status})}
const port=Number(process.env.PORT||4387)
http.createServer(async(req,res)=>{
 const send=(x,status=200)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(x))}
 try{
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Content-Security-Policy',"default-src 'self'; connect-src 'self' https://api.open-meteo.com; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
 check(['localhost:'+port,'127.0.0.1:'+port].includes(req.headers.host),'Host inválido',403)
 let path=req.url
 if(['/', '/main.js','/style.css','/campo.svg','/calc.js'].includes(path)){
 res.setHeader('Content-Type',({'/':'text/html','/style.css':'text/css','/campo.svg':'image/svg+xml'}[path]||'text/javascript')+'; charset=utf-8')
 return res.end(readFileSync(new URL('public'+(path==='/'?'/index.html':path),import.meta.url)))}
 check(req.method==='POST'&&req.headers['content-type']==='application/json'&&(!req.headers.origin||req.headers.origin==='http://'+req.headers.host),'Acesso negado',403)
 let size=0,chunks=[]
 for await(let c of req){size+=c.length;check(size<7350000,'Arquivo grande demais.');chunks.push(c)}
 let b=JSON.parse(Buffer.concat(chunks)),now=Date.now()
 const key=digest(req.headers.cookie?.match(/(?:^|; )sid=([a-f0-9]+)/)?.[1]||'')
 run('DELETE FROM sessions WHERE expires<=?',now)
 const uid=one('SELECT owner FROM sessions WHERE token=?',key)?.owner
 const cookie=(token,t)=>res.setHeader('Set-Cookie','sid='+token+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+t)
 if(['/login','/register'].includes(path)){
 let email=String(b.email).trim().toLowerCase(),pw=b.password
 check(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)&&email.length<200&&typeof pw==='string'&&pw.length>=10&&pw.length<=200,'Use e-mail válido e senha de 10 a 200 caracteres.')
 let a=(attempts.get(email)||[]).filter(t=>now-t<60000);check(a.length<10,'Aguarde um minuto.',429);attempts.set(email,[...a,now])
 let user=one('SELECT * FROM users WHERE email=?',email),salt=user?.salt||rand(),hash=await promisify(scrypt)(pw,salt,64,{N:32768,maxmem:67108864})
 if(path==='/register'){
 check(!user&&b.name?.trim()&&b.name.length<90,'Confira o nome ou entre com uma conta existente.')
 run('INSERT INTO users(email,salt,hash,profile) VALUES(?,?,?,?)',email,salt,hash,JSON.stringify({name:b.name.trim()}))
 user=one('SELECT id FROM users WHERE email=?',email)
 }else check(user&&timingSafeEqual(hash,user.hash),'E-mail ou senha incorretos.',401)
 attempts.delete(email)
 let token=rand();run('DELETE FROM sessions WHERE token=?',key);run('INSERT INTO sessions VALUES(?,?,?)',digest(token),user.id,now+86400000);cookie(token,86400);return send({ok:true})}
 check(uid,'Entre novamente.',401)
 if(path==='/logout'){run('DELETE FROM sessions WHERE token=?',key);cookie('',0);return send({})}
 if(path==='/state'){
 let user=one('SELECT email,profile FROM users WHERE id=?',uid)
 return send({email:user.email,profile:JSON.parse(user.profile),ai:!!process.env.OPENAI_API_KEY,farms:db.prepare('SELECT id,info FROM farms WHERE owner=?').all(uid).map(r=>({...JSON.parse(r.info),id:r.id}))})}
 let data=JSON.stringify(b.data||{}),id=Number(b.id)||0
 check(data.length<20000&&Object.values(b.data||{}).every(x=>typeof x==='string'))
 if(path==='/profile'){check(b.data.name?.trim());run('UPDATE users SET profile=? WHERE id=?',data,uid);return send({})}
 if(path==='/farm'){
 const {name,city,area,lat,lon}=b.data
 check(name?.trim()&&city?.trim()&&+area>0&&Number.isFinite(+area)&&((!lat&&!lon)||(lat&&lon&&Math.abs(+lat)<=90&&Math.abs(+lon)<=180)),'Revise nome, município, área e coordenadas.')
 if(!id)return send({id:run('INSERT INTO farms(owner,info) VALUES(?,?)',uid,data).lastInsertRowid})}
 const farm=one('SELECT info FROM farms WHERE id=? AND owner=?',id,uid)
 check(farm,'Propriedade não encontrada.',404)
 if(path==='/farm'){run('UPDATE farms SET info=? WHERE id=?',data,id);return send({id})}
 if(path==='/remove'){run('DELETE FROM farms WHERE id=?',id);return send({})}
 const history=()=>db.prepare('SELECT * FROM entries WHERE farm=? ORDER BY id DESC').all(id).map(r=>({...r,info:JSON.parse(r.info)}))
 if(path==='/history')return send(history())
 if(path==='/erase'){run('DELETE FROM entries WHERE farm=? AND id=?',id,Number(b.entry));return send({})}
 const save=(kind,info)=>run('INSERT INTO entries(farm,kind,info,created) VALUES(?,?,?,?)',id,kind,info,Date.now())
 if(path==='/save'){check(['calc','soil','price','land','cattle','input'].includes(b.kind));save(b.kind,data);return send({})}
 if(path==='/ask'){
 check(!busy.has(uid),'Aguarde a resposta atual.');busy.add(uid)
 try{let answer=await consult(b,JSON.parse(farm.info),history().filter(x=>x.kind==='ai').slice(0,4).reverse().map(x=>x.info))
 save('ai',JSON.stringify({question:b.question,answer}));return send({answer})}finally{busy.delete(uid)}}
 send({error:'Rota inválida'},404)
 }catch(e){send({error:e.status?e.message:'Não foi possível processar o pedido.'},e.status||500)}
}).listen(port,'127.0.0.1',()=>{const url='http://127.0.0.1:'+port;console.log('AgronomIA em '+url);if(process.argv.includes('--open')&&process.platform==='win32')import('node:child_process').then(({spawn})=>spawn('explorer.exe',[url],{windowsHide:true}))})
