import {groups} from './calc.js'
const $=s=>document.querySelector(s),app=$('#app'),esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const fmt=x=>x==null?'—':Number(x).toLocaleString('pt-BR',{maximumFractionDigits:4}),money=x=>'R$ '+fmt(x)
let state,farm,id,records=[],page='home',timer,group='Agricultura',idx=0,result,weather,selected=''
function toast(t){clearTimeout(timer);$('#toast').textContent=t;timer=setTimeout(()=>$('#toast').textContent='',4500)}
async function api(path,data={}){
 const r=await fetch('/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,...data})})
 const v=await r.json();if(!r.ok){if(r.status===401)auth();throw Error(v.error)}return v}
const paths={home:'M3 10 12 3 21 10V21H15V14H9V21H3Z',ai:'M12 2Q12 11 22 12Q12 13 12 22Q11 13 2 12Q11 11 12 2M19 2V7M16.5 4.5H21.5',calc:'M5 2H19V22H5ZM8 6H16M9 11H10M14 11H15M9 15H10M14 15H15M9 19H10M14 19H15',weather:'M7 20A5 5 0 1 1 7 10A7 7 0 0 1 20 14A3 3 0 0 1 18 20ZM4 5L3 4M10 4V2M3 9H1',market:'M3 3V21H22M6 15L11 10 14 13 21 6M15 6H21V12',profile:'M8 8A4 4 0 1 0 16 8A4 4 0 1 0 8 8M4 21Q4 14 12 14T20 21',farm:'M2 20H22M4 20V10L12 4 20 10V20M8 20V13H16V20M8 13L16 20M16 13L8 20',history:'M3 12A9 9 0 1 0 6 5L3 8M3 3V8H8M12 7V12L16 15'}
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[k]}"/></svg>`
const logo=`<div class="logo"><svg viewBox="0 0 36 36"><rect width="36" height="36" rx="11" fill="#176444"/><path fill="#cef580" d="M7 27Q12 10 29 7Q28 28 12 27L24 14Q14 20 7 27"/></svg><span>Agronom<b>IA</b></span></div>`
const btn=(a,t,c='')=>`<button type="button" class="${c}" data-go="${a}">${t}</button>`,submit=t=>`<button class="primary">${t}</button>`
const input=(k,l,v='',type='text',req=false)=>`<label>${esc(l)}<input name="${k}" type="${type}" value="${esc(v)}" ${req?'required':''} ${type==='number'?'step="any"':'maxlength="200"'} ${type==='password'?'minlength="10"':''}></label>`
const fields=(obj,defaults={})=>Object.entries(obj).map(([k,l])=>input(k,l,defaults[k])).join('')
const opts=(items,v)=>items.map(x=>`<option ${x===v?'selected':''}>${esc(x)}</option>`).join('')
function auth(reg=false){page='auth';app.innerHTML=`<div class="auth"><div class="art">${logo}<h1>Inteligência que transforma o campo.</h1></div><section class="login"><h1>${reg?'Crie sua conta':'Boas-vindas'}</h1><p>${reg?'Cadastre-se para organizar suas propriedades.':'Entre para acessar seu painel de campo.'}</p><form id="${reg?'register':'login'}">${reg?input('name','Seu nome','','text',true):''}${input('email','E-mail','','email',true)}${input('password','Senha • mínimo de 10 caracteres','','password',true)}${submit(reg?'Criar conta':'Entrar')}${btn(reg?'login':'register',reg?'Já tenho conta':'Criar uma conta')}</form><hr><small>Versão local • Dados neste computador</small></section></div>`}
const tabs={home:'Início',ai:'IA Agronômica',calc:'Cálculos',weather:'Clima',market:'Mercado'}
async function refresh(p='home'){
 state=await api('state');farm=state.farms.find(f=>f.id===id)||state.farms[0];id=farm?.id;records=id?await api('history'):[];render(p)}
const entries=k=>records.filter(x=>x.kind===k)
function render(p){
 page=p;result=null
 app.innerHTML=`<header>${logo}<div class="wrap">${id?`<select id="choose" aria-label="Propriedade">${state.farms.map(f=>`<option value="${f.id}" ${id===f.id?'selected':''}>${esc(f.name)}</option>`).join('')}</select>`:''}<button data-go="profile" aria-label="Perfil">${icon('profile')}</button></div></header><nav>${Object.entries(tabs).map(([k,l])=>btn(k,icon(k)+l,p===k?'active':'')).join('')}</nav><main></main>`
 $('main').innerHTML=(!id&&!['home','profile','farm','calc','market'].includes(p))?welcome():views[p]()
 if(['weather','home'].includes(p)&&farm?.lat&&farm?.lon)forecast()
 window.scrollTo(0,0)}
const welcome=()=>`<section class="hero"><span class="eyebrow">Primeiros passos</span><h1>Olá, ${esc(state.profile.name.split(' ')[0])}!</h1><p>Cadastre a primeira propriedade para começar.</p>${btn('farm','＋ Cadastrar propriedade')}</section>`
const links=()=>`<div class="wrap">${btn('soil','Análise de solo')}${btn('input','Comparar insumos')}${btn('history',icon('history')+' Histórico')}${btn('profile','Minhas propriedades')}</div>`
const weatherBox=()=>`<div id="forecast">${farm?.lat&&farm?.lon?'Consultando Open-Meteo…':`<p>Informe as coordenadas para consultar a previsão.</p>${btn('edit','Localizar propriedade')}`}</div>`
const news=()=>`<p>Consulte as publicações diretamente na fonte.</p><div class="wrap"><a href="https://www.embrapa.br/noticias" target="_blank" rel="noopener">Embrapa ↗</a><a href="https://www.gov.br/agricultura/pt-br/assuntos/noticias" target="_blank" rel="noopener">MAPA ↗</a></div>`
const views={
 home:()=>`${id?`<section class="hero"><span class="eyebrow">${esc(farm.city)} · ${fmt(farm.area)} ha</span><h1>${esc(farm.name)}</h1><p>${esc([farm.crops,farm.herd].filter(Boolean).join(' • ')||'Seu resumo de campo')}</p>${btn('ai',icon('ai')+' Perguntar à IA')}</section>`:welcome()}<div class="grid">${[['weather','Clima',id?weatherBox():'<p>Adicione sua localização para ver a previsão.</p>'],['market','Preços acompanhados',prices().slice(0,3).map(x=>`<p>${esc(x.product)} · ${money(x.value)}/${esc(x.unit)}<br><small>${esc(x.date)} · ${esc(x.region)} · ${esc(x.source)}</small></p>`).join('')||'<p>Nenhuma cotação registrada.</p>'],['history','Notícias',news()]].map(([k,l,t])=>`<article class="card"><div class="icon">${icon(k)}</div><h2>${l}</h2>${t}<hr>${btn(k==='weather'?k:'market',k==='weather'?'Ver previsão →':'Abrir mercado →')}</article>`).join('')}</div><br><h2>Ferramentas de campo</h2>${links()}`,
 profile:()=>`<div class="two"><form class="card" id="profile"><h2>Meu perfil</h2><small>${esc(state.email)}</small>${input('name','Nome',state.profile.name,'text',true)}${fields({job:'Profissão',region:'Região de atuação',education:'Formação',skills:'Especialidades'},state.profile)}${submit('Salvar perfil')}${btn('logout','Sair da conta')}</form><section class="card"><h2>Propriedades</h2>${state.farms.map(f=>`<div class="row"><p>${esc(f.name)} · ${fmt(f.area)} ha</p>${btn('farm-'+f.id,'Editar')}</div><hr>`).join('')}${btn('farm','＋ Nova propriedade')}<hr><h2>Plano local</h2><p>Sem cobrança. Pro e Empresarial em planejamento.</p>${btn('history','Histórico da propriedade')}</section></div>`,
 farm:()=>farmForm({}),edit:()=>farmForm(farm),
 ai:()=>`<section class="card"><div class="row"><h2>${icon('ai')} IA Agronômica</h2><span class="tag">${state.ai?'Chave configurada':'Sem chave de API'}</span></div><p>${state.ai?'Confira as respostas com o responsável técnico.':'Configure OPENAI_API_KEY no servidor e reinicie para conversar.'}</p>${entries('ai').reverse().map(x=>`<div class="msg self">${esc(x.info.question)}</div><div class="msg">${esc(x.info.answer)}</div>`).join('')}<form id="ask"><textarea name="question" required maxlength="4000" placeholder="Qual é sua dúvida sobre a lavoura ou o rebanho?"></textarea><label>JPG, PNG ou PDF • até 5 MB<input name="file" type="file" accept="image/jpeg,image/png,application/pdf"></label><label class="check"><input type="checkbox" name="context">Incluir dados da propriedade e quatro conversas recentes</label><small>Ao enviar, a pergunta e o anexo vão para a OpenAI e podem gerar custo na API. Os textos ficam no histórico local. Evite dados pessoais.</small>${state.ai?submit('Enviar pergunta'):'<button disabled>IA indisponível</button>'}</form></section>`,
 weather:()=>`<section class="card"><h1>Clima</h1><p>${esc(farm.city)} · ${esc(farm.name)}</p>${weatherBox()}<hr>${btn('edit','Editar coordenadas')}</section>`,
 calc:calculator,market,history,soil:()=>recordForm('soil','Análise de solo',{plot:'Talhão e data',crop:'Cultura e produtividade esperada',depth:'Profundidade (cm)',method:'Método do laboratório',ph:'pH e solução',organic:'Matéria orgânica (g/kg)',p:'P (mg/dm³)',k:'K (mg/dm³)',ca:'Ca (cmolc/dm³)',mg:'Mg (cmolc/dm³)',al:'Al (cmolc/dm³)',ctc:'CTC (cmolc/dm³)',v:'Saturação por bases (%)',texture:'Textura'},'Transcreva apenas resultados nas unidades indicadas. Para discutir o laudo, anexe o PDF na IA.'),
 land:()=>recordForm('land','Consultor de terras',{place:'Localização',area:'Área (ha)',price:'Preço (R$)',soil:'Solo e relevo',water:'Água e alagamento',use:'Vegetação, histórico e uso pretendido',access:'Acesso e mecanização'},'Confira matrícula, CAR, CCIR, ITR, georreferenciamento, embargos, APP, Reserva Legal, unidades de conservação e terras públicas. O cálculo não atesta regularidade.'),
 cattle:()=>recordForm('cattle','Avaliação de bovinos',{animal:'Raça, idade, sexo e condição corporal',place:'Praça e finalidade',weight:'Peso vivo medido (kg)',price:'Preço pedido (R$)',cost:'Outros custos (R$)',sale:'Receita prevista na venda (R$)'},'Cenário informado pelo usuário. Exige pesagem e avaliação presencial.'),
 input:()=>recordForm('input','Comparar insumos',{purpose:'Finalidade e unidade comum',a:'Produto A e composição',price:'Custo A (R$)',area:'Unidades atendidas por A',b:'Produto B e composição',cost:'Custo B (R$)',units:'Unidades atendidas por B'},'Compare propostas equivalentes por hectare ou animal. O preço não determina adequação técnica.')}
function farmForm(f){return `<form id="farm" class="card two"><h2 class="wide">${f.id?'Editar':'Nova'} propriedade</h2>${input('name','Nome',f.name,'text',true)}${input('city','Município e UF',f.city,'text',true)}${input('area','Área (ha)',f.area,'number',true)}${fields({crops:'Culturas',herd:'Atividades pecuárias',soil:'Tipo de solo',goal:'Objetivo',stage:'Fase de produção'},f)}${input('lat','Latitude',f.lat,'number')}${input('lon','Longitude',f.lon,'number')}<small class="wide">Ao salvar coordenadas, o painel as envia à Open-Meteo para consultar o clima. Use o GPS apenas se estiver na propriedade.</small>${btn('gps','Usar localização atual')}${submit('Salvar propriedade')}${f.id?btn('remove','Excluir propriedade','danger'):''}</form>`}

function calculator(){
 const [title,labels,unit,formula,fn,note]=groups[group][idx]
 return `<h1>Cálculos</h1><div class="wrap">${Object.keys(groups).map((x,i)=>btn('group-'+i,x,x===group?'active':'')).join('')}</div><br><div class="two"><form class="card" id="calculate"><label>Ferramenta<select id="tool">${opts(groups[group].map(x=>x[0]),title)}</select></label>${labels.split('|').map((l,i)=>input('v'+i,l,'','number',true)).join('')}${submit('Calcular')}</form><article class="card"><h2>${title}</h2><span class="tag">${unit}</span><div id="answer"></div><hr><strong>Fórmula</strong><p>${formula}</p><p>${note}</p><small>Estimativa matemática em revisão. Valide antes de usar no campo.</small></article></div>`}
function recordForm(kind,title,obj,note){
 return `<form class="card two" id="${kind}"><h2 class="wide">${title}</h2><p class="wide">${note}</p>${Object.entries(obj).map(([k,l],i)=>input(k,l,'',['area','price','weight','cost','sale','units'].includes(k)?'number':'text',!i||['area','price','weight','cost','sale','units'].includes(k))).join('')}${submit(kind==='soil'?'Salvar laudo':'Calcular e salvar')}<div class="wide" id="summary"></div></form>`}
const kinds={calc:'Cálculo',ai:'Consulta IA',soil:'Solo',price:'Cotação manual',cattle:'Bovinos',input:'Insumos',land:'Terras'}
function history(){return `<h1>Histórico</h1><p>${esc(farm.name)}</p><div class="stack">${records.map(r=>`<article class="card"><div class="row"><strong>${kinds[r.kind]}</strong><small>${new Date(r.created).toLocaleString('pt-BR')}</small></div><div class="msg">${esc(Object.values(r.info).filter(Boolean).join('\n'))}</div>${btn('erase-'+r.id,'Apagar registro')}</article>`).join('')||'Nenhum registro ainda.'}</div>`}
const key=x=>JSON.stringify([x.product,x.unit,x.region,x.source])
function prices(){return [...new Map(entries('price').map(x=>x.info).reverse().sort((a,b)=>a.date.localeCompare(b.date)).map(x=>[key(x),x])).values()]}
function market(){
 let list=prices(),cur=list.find(x=>key(x)===selected)||list[0]
 let series=cur?entries('price').map(x=>x.info).filter(x=>key(x)===key(cur)).sort((a,b)=>a.date.localeCompare(b.date)):[]
 let max=Math.max(...series.map(x=>+x.value)),min=Math.min(...series.map(x=>+x.value))
 const point=(x,i)=>[10+i*280/Math.max(1,series.length-1),115-100*(x.value-min)/(max-min||1)]
 const chart=cur?`<select aria-label="Série de preços" id="series">${list.map(x=>`<option ${x===cur?'selected':''}>${esc([x.product,x.region,x.unit,x.source].join(' • '))}</option>`).join('')}</select><div class="stat">${money(cur.value)} / ${esc(cur.unit)}</div><small>${esc(cur.date)} · ${esc(cur.source)}</small><svg class="graph" viewBox="0 0 300 130"><polyline points="${series.map(point).join(' ')}" fill="none" stroke="#288b53" stroke-width="3"/>${series.map((x,i)=>`<circle cx="${point(x,i)[0]}" cy="${point(x,i)[1]}" r="5" fill="#144332"><title>${x.date} · ${money(x.value)}</title></circle>`).join('')}</svg><div class="wrap">${[1,7,30].map(n=>{let old=series.find(x=>Date.parse(cur.date)-Date.parse(x.date)===86400000*n);return `<span class="tag">${n}d · ${old?fmt((cur.value/old.value-1)*100)+'%':'—'}</span>`}).join('')}</div><details><summary>Ver registros</summary>${series.map(x=>`<p>${esc(x.date)} · ${money(x.value)}</p>`).join('')}</details>`:'<p>Adicione uma referência com data e origem para acompanhar a evolução.</p>'
 return `<h1>Mercado</h1><div class="wrap">${btn('cattle','Avaliar bovinos')}${btn('land','Avaliar terras')}${btn('input','Comparar insumos')}</div><br><div class="two"><section class="stack"><article class="card"><h2>Minhas cotações</h2><small>Registros manuais • sem atualização automática</small>${chart}<hr><a target="_blank" rel="noopener" href="https://www.cepea.esalq.usp.br/br">Consultar Cepea ↗</a></article><article class="card"><h2>Notícias</h2>${news()}</article></section>${id?`<form id="price" class="card"><h2>Registrar preço</h2>${['Produto','Unidade (saca, @, litro…)','Região','Fonte','Data','Valor (R$)'].map((l,i)=>input(['product','unit','region','source','date','value'][i],l,'',i===4?'date':i===5?'number':'text',true)).join('')}${submit('Acompanhar preço')}</form>`:welcome()}</div>`}
async function forecast(){
 let el=$('#forecast'),f=farm
 try{
 let params=new URLSearchParams({latitude:f.lat,longitude:f.lon,timezone:'auto',forecast_days:15,past_days:7,current:'temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,wind_direction_10m',daily:'temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max'})
 if(weather?.id!==id||Date.now()-weather.time>900000){
 let r=await fetch('https://api.open-meteo.com/v1/forecast?'+params,{signal:AbortSignal.timeout(12000)})
 if(!r.ok)throw Error();weather={id:f.id,time:Date.now(),data:await r.json()}}
 if(!el.isConnected)return
 const {current:c,daily:d}=weather.data
 el.innerHTML=`<div class="stat">${fmt(c.temperature_2m)} °C</div><p>Chuva hoje · ${fmt(d.precipitation_probability_max[7])}% · ${fmt(d.precipitation_sum[7])} mm</p>${page==='weather'?`<p>Sensação ${fmt(c.apparent_temperature)} °C · Umidade ${fmt(c.relative_humidity_2m)}% · Vento ${fmt(c.wind_speed_10m)} km/h a ${fmt(c.wind_direction_10m)}°</p><h2>Próximos 15 dias</h2><div class="scroll">${d.time.map((t,i)=>i<7?'':`<div class="day"><strong>${esc(t.slice(5).split('-').reverse().join('/'))}</strong><p>${fmt(d.temperature_2m_min[i])}° a ${fmt(d.temperature_2m_max[i])}°</p>${fmt(d.precipitation_sum[i])} mm<br>${fmt(d.precipitation_probability_max[i])}%</div>`).join('')}</div><br><p>Chuva nos 7 dias anteriores (modelo) · ${d.precipitation_sum.slice(0,7).every(Number.isFinite)?fmt(d.precipitation_sum.slice(0,7).reduce((a,b)=>a+b))+' mm':'indisponível'}</p>`:''}<small><a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo ↗</a> · ${esc(c.time.replace('T',' '))}</small>`
 }catch{el.innerHTML='<p>Previsão indisponível. Confira a conexão e as coordenadas.</p>'+btn('retry','Tentar novamente')}}
function guard(fn){return async e=>{try{await fn(e)}catch(err){toast(err.message)}}}
app.oninput=e=>{if(e.target.form?.id==='calculate'){result=null;$('#answer').textContent=''}}
app.onchange=guard(async e=>{let t=e.target;if(t.id==='choose'){id=+t.value;await refresh()}if(t.id==='tool'){idx=t.selectedIndex;render('calc')}if(t.id==='series'){selected=key(prices()[t.selectedIndex]);render('market')}})
app.onclick=guard(async e=>{
 let a=e.target.closest('[data-go]')?.dataset.go;if(!a)return
 if(a==='register'||a==='login')return auth(a==='register')
 if(a==='logout'){await api('logout');state=farm=id=weather=null;records=[];return auth()}
 if(a.startsWith('farm-')){id=+a.split('-')[1];return refresh('edit')}
 if(a.startsWith('group-')){group=Object.keys(groups)[+a.split('-')[1]];idx=0;return render('calc')}
 if(a==='gps')return navigator.geolocation.getCurrentPosition(p=>{if($('#farm')){ $('#farm').elements.lat.value=p.coords.latitude;$('#farm').elements.lon.value=p.coords.longitude}},()=>toast('GPS indisponível. Digite as coordenadas.'))
 if(a==='retry')return forecast()
 if(a==='remove'||a.startsWith('erase-')){if(confirm(a==='remove'?'Excluir a propriedade e todo o histórico dela?':'Apagar este registro?')){await api(a==='remove'?'remove':'erase',{entry:a.split('-')[1]});await refresh(a==='remove'?'home':'history')}return}
 if(a==='save'){if(!id)return toast('Cadastre uma propriedade para salvar.');await api('save',{kind:'calc',data:result});records=await api('history');return toast('Cálculo salvo.')}
 if(a==='share'){let text=Object.values(result).join('\n');if(navigator.share)return navigator.share({text});await navigator.clipboard.writeText(text);return toast('Resultado copiado.')}
 if(views[a])render(a)})
app.onsubmit=guard(async e=>{
 e.preventDefault();let form=e.target,k=form.id,data=Object.fromEntries(new FormData(form)),button=form.querySelector('.primary')
 if(!button||button.disabled)return
 button.disabled=true
 try{
 if(['login','register'].includes(k)){await api(k,data);return await refresh()}
 if(k==='profile'||k==='farm'){let r=await api(k,{id:page==='farm'?null:id,data});if(r.id)id=r.id;weather=null;await refresh();return toast('Dados salvos.')}
 if(k==='calculate'){
 let [title,labels,unit,formula,fn]=groups[group][idx],v=Object.values(data).map(Number),ls=labels.split('|')
 if(v.some((x,i)=>x<=0||ls[i].includes('(%)')&&x>100)||!Number.isFinite(fn(...v)))throw Error('Use valores positivos e percentuais até 100%.')
 result={title,inputs:ls.map((l,i)=>l+' = '+fmt(v[i])).join('\n'),formula,output:fmt(fn(...v))+' '+unit}
 $('#answer').innerHTML=`<div class="stat">${result.output}</div><div class="wrap">${btn('save','Salvar','primary')}${btn('share','Compartilhar')}</div>`;return}
 if(k==='ask'){
 let file=null;if(data.file.size){if(data.file.size>5242880)throw Error('Limite de 5 MB.');file=await new Promise((resolve,reject)=>{let r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(data.file)})}
 button.textContent='Consultando…';let source=id;await api('ask',{question:data.question,file,context:!!data.context});if(page==='ai'&&id===source)await refresh('ai');return}
 if(k==='price'){
 if(+data.value<=0||Date.parse(data.date)>Date.now()||Object.values(data).some(x=>!x.trim()))throw Error('Confira data, valores e fonte.')
 selected=key(data)
 }else{
 if([...form.querySelectorAll('input[type=number]')].some(x=>+x.value<0||(+x.value===0&&x.name!=='cost')))throw Error('Revise os valores numéricos.')
 let d=data,summary={land:()=>money(d.price/d.area)+'/ha',cattle:()=>money(d.price/d.weight)+'/kg vivo · Saldo previsto '+money(d.sale-d.price-d.cost),input:()=>`Custo por unidade • A ${money(d.price/d.area)} | B ${money(d.cost/d.units)}`,soil:()=>'Análise registrada.'}[k]()
 data={summary,details:[...form.querySelectorAll('input')].filter(i=>i.value).map(i=>i.parentNode.textContent+': '+i.value).join('\n')}
 $('#summary').textContent=summary}
 await api('save',{kind:k,data});if(k==='price')await refresh('market');else records=await api('history');toast('Registro salvo.')
 }finally{button.disabled=false;if(k==='ask')button.textContent='Enviar pergunta'}})
refresh().catch(e=>{if(page!=='auth')toast(e.message)})

