import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker.mjs';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const originalSource=await readFile(new URL('../original/EVA_Worker_0.6.6_Recebido.txt',import.meta.url),'utf8');
const original=(await import('data:text/javascript;base64,'+Buffer.from(originalSource).toString('base64'))).default;
const origin='https://eva.invalid';let run=0;
const horses=[{name:'Pegasus',stableName:'Pegasus',box:'3',patio:'Pátio Dr. Pedro'},{name:'Go Fast du Lude',stableName:'Remy',box:'1',patio:'Pátio Dr. Pedro'},{name:'Guenieta',stableName:'Gwen',box:'2',patio:'Pátio 57'},{name:'Quirona GP Bois Madame Z',stableName:'Quirona',box:'13',patio:'Pátio 57'}];
const snapshot={p57_horses:horses.map(h=>({...h,status:h.stableName==='Remy'?'Atenção':'Bem'}))};
const revision='a'.repeat(32),confirmation='aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee';
const rows=[{id:'t1',title:'Montar',horse:'Pegasus',time:'11:00',day:'2026-11-29',revision,kind:'booking',bookingStatus:'pending'},{id:'t2',title:'Guia',horse:'Gwen',time:'12:00',day:'2026-11-29',revision,kind:'task'}];
function harness(app=worker){
 const owner='fixture-'+(++run),calls=[],plans=[];let management=null;let stateToken='',voiceText='Bom dia, EVA.',voiceLanguage='pt-PT',geminiStatus=200,finishReason='STOP',badJSON=false,prepared,auth=true,memory=true;
 const env={GEMINI_API_KEY:'fixture-not-a-real-key',EVA_SIGNING_SECRET:'fixture-signing-key',EVA_GEMINI_LIVE_ENABLED:'true'};
 const plan=(reply='Estou pronta para ajudar.')=>({action:'reply',argument:'',reply,needsCurrent:false});
 globalThis.fetch=async(input,init={})=>{
  const url=String(input),path=new URL(url).pathname,b=init.body?JSON.parse(init.body):{};calls.push({url,path,body:b});
  if(path==='/auth/v1/user')return Response.json({id:owner},{status:auth?200:401});
  if(path.endsWith('/eva_patio57_read'))return Response.json(b.operation==='horse_count'?horses.length:b.operation==='riding'?[{horse:'Pegasus',time:'11:00'}]:horses);
  if(path.endsWith('/p57_list_riding_requests'))return Response.json([{request_date:new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Lisbon'}).format(new Date()),request_time:'11:00:00',customer_name:'Pessoa de teste',horse_name:'Pegasus',status:'ready'},{request_date:new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Lisbon'}).format(new Date()),request_time:'12:00:00',customer_name:'Cancelado de teste',horse_name:'Outro',status:'cancelled'}]);
  if(path.endsWith('/p57_get_app_state'))return Response.json(snapshot);
  if(path.endsWith('/eva_patio57_name_alias'))return Response.json({aliases:[],saved:true});
  if(path.endsWith('/eva_patio57_memory')){if(!memory)return Response.json({}, {status:503});return Response.json(b.p_action==='load'?{notes:[],matches:[],recent:[]}:{saved:true});}
  if(path.endsWith('/eva_patio57_task_finish'))return Response.json({...rows[0],status:b.p_action==='cancel'?'cancelled':'confirmed',employee:b.p_employee});
  if(path.endsWith('/eva_patio57_task_manage')){
   if(b.p_action.startsWith('prepare_')){management=rows.find(t=>t.id===b.p_task_id);return Response.json({task:management,confirmation,expiresAt:new Date(Date.now()+180000).toISOString()});}
   return Response.json({...management,status:b.p_action==='cancel'?'cancelled':'confirmed'});
  }
  if(path.endsWith('/eva_patio57_tasks')){
   if(b.p_action==='list')return Response.json({tasks:rows,offset:0,total:2,snapshotVersion:revision});
   if(b.p_action==='prepare'||b.p_action==='prepare_confirm')return Response.json({task:rows.find(t=>t.id===b.p_task_id)||rows[0],confirmation,expiresAt:new Date(Date.now()+180000).toISOString()});
   if(b.p_action==='complete')return Response.json({...rows[1],status:'completed',employee:b.p_employee});
   if(b.p_action==='confirm')return Response.json({...rows[0],status:'confirmed'});
  }
  if(path.endsWith('/eva_patio57_pellets')){
   if(b.p_action==='prepare'){prepared={bags:b.p_bags,horse:b.p_box==='2'?'Nouvelle':'Pegasus',box:b.p_box,patio:b.p_patio};return Response.json({...prepared,confirmation,expiresAt:new Date(Date.now()+180000).toISOString()});}
   if(b.p_action==='complete')return Response.json({...prepared,status:'recorded'});
  }
  if(url.startsWith('https://generativelanguage.googleapis.com/')){
   if(geminiStatus!==200)return Response.json({error:{message:'fixture service error'}},{status:geminiStatus});
   const transcribe=b.contents?.[0]?.parts?.[0]?.inlineData;
   const text=transcribe?JSON.stringify({transcript:voiceText,language:voiceLanguage,translation:voiceLanguage==='pt-PT'?'':'Tradução de teste'}):badJSON?'broken-json':JSON.stringify(plans.shift()||plan());
   return Response.json({candidates:[{finishReason,content:{parts:[{thought:true,text:'internal fixture'}, {text}]}}]});
  }
  throw Error('Unexpected outbound URL in isolated test: '+path);
 };
 const ask=async(text,{state=stateToken,path='/eva/chat',extra={},requestEnv={}}={})=>{
  const response=await app.fetch(new Request(origin+path,{method:'POST',headers:{Origin:origin,Authorization:'Bearer a.b.c','Content-Type':'application/json'},body:JSON.stringify({text,stateToken:state,...extra})}),{...env,...requestEnv});
  const d=await response.json();if(d.stateToken)stateToken=d.stateToken;return {response,d};
 };
 return {owner,calls,plans,ask,env,setVoice:(text,language='pt-PT')=>{voiceText=text;voiceLanguage=language;},setStatus:n=>geminiStatus=n,setFinish:s=>finishReason=s,setBadJSON:()=>badJSON=true,setAuth:x=>auth=x,setMemory:x=>memory=x,reset:()=>stateToken='',get state(){return JSON.parse(Buffer.from(stateToken.split('.')[0],'base64url')).state;},token:()=>stateToken};
}
const writes=h=>h.calls.filter(c=>['complete','confirm','confirm_task','cancel'].includes(c.body.p_action));
const models=h=>h.calls.filter(c=>c.url.includes('generativelanguage.googleapis.com'));
const wav=()=>{const b=Buffer.alloc(244);b.write('RIFF');b.writeUInt32LE(236,4);b.write('WAVE',8);b.write('fmt ',12);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(16000,24);b.writeUInt32LE(32000,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(200,40);return b.toString('base64');};

test('baseline reproduz cumprimento corrigido preso na clarificação de cavalo',async()=>{const h=harness(original);await h.ask('Localiza CavaloDesconhecido');const {d}=await h.ask('Eu disse: Bom dia, Eva.');assert.match(d.answer,/nome correto|identifiquei/);assert.equal(models(h).length,0);});
test('cumprimento corrigido abandona clarificação e usa a IA com contexto',async()=>{const h=harness();await h.ask('Localiza CavaloDesconhecido');h.plans.push({action:'reply',argument:'',reply:'Bom dia, António. Como corre a manhã?',needsCurrent:false});const {d}=await h.ask('Eu disse: Bom dia, Eva.');assert.match(d.answer,/Bom dia, António/);assert.equal(models(h).length,1);assert.equal(h.state.pending,undefined);assert.equal(d.location,undefined);assert.equal(writes(h).length,0);});
test('mudança de assunto mantém histórico e impede confirmação antiga',async()=>{const h=harness();await h.ask('Regista um saco de pellets na boxe 3 do Pátio Dr. Pedro');assert.equal(h.state.pending.type,'pellets');await h.ask('Podes ajudar-me a escrever uma mensagem?');assert.equal(h.state.pending,undefined);assert.ok(models(h).at(-1).body.contents.some(t=>t.parts.some(p=>p.text?.includes('escrever uma mensagem'))));await h.ask('sim');assert.equal(writes(h).length,0);});
test('conversa natural e seguimento usam uma chamada Gemini por pergunta',async()=>{const h=harness();await h.ask('Bom dia, EVA.');await h.ask('Como estás hoje?');await h.ask('Explica melhor o que disseste');assert.equal(models(h).length,3);const texts=models(h).at(-1).body.contents.flatMap(t=>t.parts.map(p=>p.text));assert.ok(texts.includes('Como estás hoje?'));assert.ok(texts.includes('Explica melhor o que disseste'));assert.ok(models(h).at(-1).body.systemInstruction.parts[0].text.includes('qualquer outro tema'));});
test('Pegasus, Gwen, Remy e Quirona consultam nomes atuais sem IA e sem duplicar catálogo',async()=>{for(const name of ['Pegasus','Gwen','Remy','Quirona']){const h=harness();const {d}=await h.ask('Onde está '+name+'?');assert.equal(d.location.stableName,name);assert.equal(models(h).length,0);assert.equal(h.calls.filter(c=>c.path.endsWith('/eva_patio57_read')).length,1);assert.equal(writes(h).length,0);}});
test('nomes desconhecidos mantêm clarificação e confirmação read-only',async()=>{const h=harness();await h.ask('Localiza CavaloDesconhecido');const {d}=await h.ask('Remy');assert.equal(d.location.stableName,'Remy');assert.equal(writes(h).length,0);});
test('contagem consulta dados atuais e não usa IA',async()=>{const h=harness();const {d}=await h.ask('Quantos cavalos temos no pátio?');assert.match(d.answer,/4 cavalos/);assert.equal(models(h).length,0);});
test('tarefas e marcações mantêm confirmação separada e funcionário obrigatório',async()=>{const h=harness();await h.ask('Quais são as tarefas por concluir?');let {d}=await h.ask('Conclui a tarefa dois');assert.match(d.answer,/Confirma/);assert.equal(writes(h).length,0);({d}=await h.ask('sim'));assert.match(d.answer,/Quem realizou/);assert.equal(writes(h).length,0);await h.ask('Manuel');assert.equal(writes(h).length,0);({d}=await h.ask('Vinicius'));assert.match(d.answer,/Tarefa concluída/);assert.equal(writes(h).length,1);assert.equal(writes(h)[0].body.p_employee,'Vinicius');});
test('pellets na boxe 2 do Dr. Pedro só gravam após sim e zero cancela',async()=>{const h=harness();let {d}=await h.ask('Dar baixa de um saco de pellets na boxe 2 do Dr. Pedro');assert.match(d.answer,/Confirma 1 saco/);assert.equal(h.calls.find(c=>c.path.endsWith('/eva_patio57_pellets')).body.p_patio,'Pátio Dr. Pedro');assert.equal(writes(h).length,0);await h.ask('zero');assert.equal(writes(h).length,0);await h.ask('Dar baixa de um saco de pellets na boxe 2 do Pátio Dr. Pedro');({d}=await h.ask('sim'));assert.match(d.answer,/Registei 1 saco/);assert.equal(writes(h).length,1);});
test('modo de validação read-only não é sobrescrito pela entrada HTTP',async()=>{const h=harness();const {d}=await h.ask('regista dois sacos de pellets na boxe 3 do Pátio Dr. Pedro',{requestEnv:{EVA_READ_ONLY:'true'}});assert.match(d.answer,/apenas consultas/);assert.equal(h.calls.filter(c=>c.path.endsWith('/eva_patio57_pellets')).length,0);});
test('saúde lê apenas o estado registado e não abre localização',async()=>{const h=harness();const {d}=await h.ask('Como está a saúde do Remy?');assert.match(d.answer,/Atenção/);assert.equal(d.health,true);assert.equal(d.location,undefined);assert.equal(writes(h).length,0);});
test('por aparelhar consulta o serviço atual',async()=>{const h=harness();const {d}=await h.ask('Que cavalos estão por aparelhar?');assert.match(d.answer,/Pegasus/);assert.equal(models(h).length,0);});
test('pergunta natural pode escolher ferramenta de montaria sem inventar dados',async()=>{const h=harness();h.plans.push({action:'patio_riding',argument:'hoje',reply:'',needsCurrent:true});const {d}=await h.ask('Quem vai montar hoje?');assert.match(d.answer,/Pessoa de teste/);assert.match(d.answer,/Pegasus/);assert.doesNotMatch(d.answer,/Cancelado|aparelhar/);assert.equal(models(h).length,1);assert.equal(writes(h).length,0);});
test('Gemini distingue quota, chave, permissões e modelo sem repetir pedidos',async()=>{for(const [status,code] of [[400,'AI_REQUEST_INVALID'],[401,'AI_AUTH'],[403,'AI_PERMISSION'],[404,'AI_MODEL_NOT_FOUND'],[429,'AI_RATE_LIMIT']]){const h=harness();h.setStatus(status);const {d}=await h.ask('Como estás hoje?');assert.equal(d.code,code);assert.equal(models(h).length,1);assert.equal(writes(h).length,0);}});
test('JSON inválido e resposta truncada são diagnosticados',async()=>{const h=harness();h.setBadJSON();let {d}=await h.ask('Como estás hoje?');assert.equal(d.code,'AI_RESPONSE_INVALID');const j=harness();j.setFinish('MAX_TOKENS');({d}=await j.ask('Podes explicar?'));assert.equal(d.code,'AI_OUTPUT_LIMIT');});
test('voz reutiliza sessão e catálogo só dentro do mesmo pedido',async()=>{const h=harness();h.setVoice('Onde está o Remy?');const {d}=await h.ask('',{path:'/eva/voice',extra:{audio:wav()}});assert.equal(d.location.stableName,'Remy');assert.equal(h.calls.filter(c=>c.path==='/auth/v1/user').length,1);assert.equal(h.calls.filter(c=>c.path.endsWith('/eva_patio57_read')).length,1);assert.equal(models(h).length,1);h.calls.length=0;await h.ask('Onde está a Gwen?');assert.equal(h.calls.filter(c=>c.path==='/auth/v1/user').length,1);assert.equal(h.calls.filter(c=>c.path.endsWith('/eva_patio57_read')).length,1);});
test('baseline de voz demonstra consultas redundantes removidas',async()=>{const h=harness(original);h.setVoice('Onde está o Remy?');await h.ask('',{path:'/eva/voice',extra:{audio:wav()}});assert.equal(h.calls.filter(c=>c.path==='/auth/v1/user').length,2);assert.equal(h.calls.filter(c=>c.path.endsWith('/eva_patio57_read')).length,3);});
test('sessão inválida e estado adulterado continuam recusados',async()=>{const h=harness();h.setAuth(false);let r=await h.ask('Como estás?');assert.equal(r.response.status,401);h.setAuth(true);await h.ask('tarefas pendentes');r=await h.ask('sim',{state:'x'+h.token().slice(1)});assert.equal(r.response.status,409);assert.equal(writes(h).length,0);});
test('tradução conserva encaminhamento sem operações',async()=>{const h=harness();const {d}=await h.ask('Ativa o tradutor de português para inglês');assert.equal(d.translationMode.enabled,true);assert.equal(writes(h).length,0);assert.equal(models(h).length,0);});
test('interface, captura e rotas protegidas preservam o comportamento anterior',async()=>{const env={EVA_SIGNING_SECRET:'fixture',EVA_GEMINI_LIVE_ENABLED:'true',GEMINI_API_KEY:'fixture'};for(const path of ['/','/voice-browser.js']){const request=()=>new Request(origin+path);assert.equal(await(await worker.fetch(request(),env)).text(),await(await original.fetch(request(),env)).text());}for(const path of ['/eva/tts','/eva/voice']){const req=()=>new Request(origin+path,{method:'POST',headers:{Origin:origin},body:'{}'});assert.equal((await worker.fetch(req(),env)).status,(await original.fetch(req(),env)).status);}});

test('histórico longo em português respeita o limite assinado e continua utilizável',async()=>{const h=harness();for(let i=0;i<10;i++){h.plans.push({action:'reply',argument:'',reply:'çã'.repeat(2000),needsCurrent:false});const r=await h.ask('Podes explicar '+('á'.repeat(1400)));assert.equal(r.response.status,200);assert.ok(h.token().length<20000);}assert.equal((await h.ask('Explica melhor')).response.status,200);});

test('confirmar tarefa comum não conclui nem pede funcionário',async()=>{const h=harness();await h.ask('Quais são as tarefas por concluir?');let {d}=await h.ask('Confirma a tarefa dois');assert.match(d.answer,/Continuará por executar/);assert.equal(writes(h).length,0);({d}=await h.ask('sim'));assert.match(d.answer,/Tarefa confirmada/);assert.doesNotMatch(d.answer,/Quem realizou|^Tarefa concluída/);assert.deepEqual(writes(h).map(c=>c.body.p_action),['confirm_task']);});
test('anular marcação e tarefa exige sim e usa ação distinta',async()=>{for(const n of ['um','dois']){const h=harness();await h.ask('tarefas pendentes');let {d}=await h.ask('Anula a tarefa '+n);assert.match(d.answer,/anular/);assert.equal(writes(h).length,0);await h.ask('não');assert.equal(writes(h).length,0);await h.ask('tarefas pendentes');await h.ask('Anula a tarefa '+n);({d}=await h.ask('sim'));assert.match(d.answer,/anulada/);assert.deepEqual(writes(h).map(c=>c.body.p_action),['cancel']);}});
test('anulação desconhecida ou mudança de assunto não executa tarefa',async()=>{const h=harness();await h.ask('Anula a tarefa dois');assert.equal(writes(h).length,0);await h.ask('tarefas pendentes');await h.ask('Anula a tarefa dois');await h.ask('Bom dia, EVA.');await h.ask('sim');assert.equal(writes(h).length,0);});
test('modo só de leitura bloqueia confirmação e anulação novas',async()=>{for(const text of ['Anula a tarefa dois','Cancela a marcação um','Confirma a tarefa dois']){const h=harness();const {d}=await h.ask(text,{requestEnv:{EVA_READ_ONLY:'true'}});assert.match(d.answer,/apenas consultas/);assert.equal(h.calls.filter(c=>c.path.endsWith('/eva_patio57_task_manage')).length,0);}});
test('primeiro cumprimento por áudio usa IA e nunca clarificação de cavalos',async()=>{const h=harness();h.setVoice('Olá, EVA.');const {d}=await h.ask('',{path:'/eva/voice',extra:{audio:wav()}});assert.match(d.answer,/Estou pronta/);assert.equal(d.location,undefined);assert.equal(h.state.pending,undefined);});

test('sim curto e nomes de funcionários permanecem no pedido assinado mesmo com língua mal identificada',async()=>{
 for(const [spoken,employee] of [['António','António'],['Foi o Vinício','Vinicius'],['Igor','Igor'],['Eu sou o Thiago','Tiago']]){
  const h=harness();
  await h.ask('tarefas pendentes');
  await h.ask('Conclui a tarefa dois');
  h.setVoice('Sim.','en-GB');
  let {d}=await h.ask('',{path:'/eva/voice',extra:{audio:wav()}});
  assert.match(d.answer,/Quem realizou/);
  assert.equal(d.translationMode,undefined);
  assert.equal(writes(h).length,0);
  assert.match(models(h).at(-1).body.systemInstruction.parts[0].text,/resposta curta/);
  h.setVoice(spoken,'en-GB');
  ({d}=await h.ask('',{path:'/eva/voice',extra:{audio:wav()}}));
  assert.match(d.answer,/Tarefa concluída/);
  assert.equal(writes(h).length,1);
  assert.equal(writes(h)[0].body.p_employee,employee);
  assert.match(models(h).at(-1).body.systemInstruction.parts[0].text,/Espera um nome de funcionário/);
 }
});
test('não por voz cancela sem gravar; um estado de voz adulterado é recusado antes de transcrever',async()=>{
 const h=harness();
 await h.ask('tarefas pendentes');await h.ask('Conclui a tarefa dois');
 h.setVoice('Não.','en-GB');
 const {d}=await h.ask('',{path:'/eva/voice',extra:{audio:wav()}});
 assert.equal(d.translationMode,undefined);
 assert.equal(writes(h).length,0);
 const n=models(h).length;
 const r=await h.ask('',{path:'/eva/voice',state:'x'+h.token().slice(1),extra:{audio:wav()}});
 assert.equal(r.response.status,409);
 assert.equal(models(h).length,n);
});

test('candidata: número direto sem leitura anterior prepara e só conclui após sim e funcionário',async()=>{const h=harness();let {d}=await h.ask('Conclui a tarefa 2',{extra:{taskFlow:'direct-v1'}});assert.match(d.answer,/Confirma.*Gwen/);assert.equal(writes(h).length,0);assert.equal(h.calls.filter(c=>c.body.p_action==='list').length,1);({d}=await h.ask('sim'));assert.match(d.answer,/Quem foi o funcionário/);assert.equal(writes(h).length,0);await h.ask('Manuel');assert.equal(writes(h).length,0);({d}=await h.ask('Igor'));assert.match(d.answer,/concluída.*Igor/);assert.equal(writes(h).length,1);assert.equal(writes(h)[0].body.p_employee,'Igor');});
test('candidata: cavalo desconhecido guarda ação, pede nome e prepara quando o nome é esclarecido',async()=>{const h=harness();let {d}=await h.ask('Conclui a tarefa do CavaloDesconhecido',{extra:{taskFlow:'direct-v1'}});assert.match(d.answer,/Qual é o nome do cavalo/);assert.equal(h.state.pending.operation,'complete');({d}=await h.ask('Gwen'));assert.match(d.answer,/Confirma.*Gwen/);assert.equal(writes(h).length,0);await h.ask('não');await h.ask('sim');assert.equal(writes(h).length,0);});
test('candidata: confirmar e cancelar por cavalo mantêm sim separado do funcionário e registo único',async()=>{for(const command of ['Confirma Pegasus','Confirma Gwen','Anula a tarefa da Gwen']){const h=harness();let {d}=await h.ask(command,{extra:{taskFlow:'direct-v1'}});assert.match(d.answer,/Confirma.*(?:Pegasus|Gwen)/);assert.equal(writes(h).length,0);({d}=await h.ask('sim'));assert.match(d.answer,/Quem foi o funcionário/);assert.equal(writes(h).length,0);({d}=await h.ask('Tiago'));assert.match(d.answer,/Registada em nome de Tiago/);assert.equal(writes(h).length,1);assert.equal(writes(h)[0].body.p_employee,'Tiago');await h.ask('sim');assert.equal(writes(h).length,1);}});
test('candidata: comando incompleto e número fora da lista pedem cavalo sem gravação',async()=>{for(const text of ['Conclui','Confirma a tarefa 90']){const h=harness();const {d}=await h.ask(text,{extra:{taskFlow:'direct-v1'}});assert.match(d.answer,/nome do cavalo/);assert.equal(writes(h).length,0);}});

test('candidata: pedido inicial e respostas por voz usam o mesmo fluxo nas três operações',async()=>{for(const command of ['Conclui a tarefa 2','Confirma Pegasus','Anula Gwen']){const h=harness();h.setVoice(command);let {d}=await h.ask('',{path:'/eva/voice',extra:{audio:wav(),taskFlow:'direct-v1'}});assert.match(d.answer,/Confirma/);h.setVoice('Sim.','en-GB');({d}=await h.ask('',{path:'/eva/voice',extra:{audio:wav()}}));assert.match(d.answer,/Quem foi o funcionário/);assert.equal(writes(h).length,0);h.setVoice('Eu sou o Thiago','en-GB');({d}=await h.ask('',{path:'/eva/voice',extra:{audio:wav()}}));assert.match(d.answer,/Registada em nome de Tiago/);assert.equal(d.translationMode,undefined);assert.equal(writes(h).length,1);}});
test('candidata: várias tarefas do mesmo cavalo apresentam apenas escolhas relevantes e esperam seleção',async()=>{rows.push({...rows[1],id:'t3',time:'13:00'});try{const h=harness();let {d}=await h.ask('Conclui Gwen',{extra:{taskFlow:'direct-v1'}});assert.match(d.answer,/várias tarefas/);assert.doesNotMatch(d.answer,/Pegasus/);assert.equal(h.calls.filter(c=>c.body.p_action==='prepare').length,0);({d}=await h.ask('2'));assert.match(d.answer,/Confirma.*13:00/);assert.equal(h.calls.filter(c=>c.body.p_action==='prepare').at(-1).body.p_task_id,'t3');assert.equal(writes(h).length,0);}finally{rows.pop();}});
