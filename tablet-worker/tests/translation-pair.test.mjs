import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker.mjs';

const origin='https://eva.invalid';
const languages={
 'en-GB':'Hello, how are you?',
 'fr-FR':'Bonjour, comment allez-vous ?',
 'es-ES':'Hola, ¿cómo estás?',
 'de-DE':'Hallo, wie geht es dir?',
 'uk-UA':'Привіт, як справи?',
 'ru-RU':'Здравствуйте, как дела?',
 'zh-CN':'你好，你好吗？'
};
const translations={
 'pt-PT':'Olá, como está?',
 'en-GB':'Hello, how are you?',
 'fr-FR':'Bonjour, comment allez-vous ?',
 'es-ES':'Hola, ¿cómo estás?',
 'de-DE':'Hallo, wie geht es dir?',
 'uk-UA':'Привіт, як справи?',
 'ru-RU':'Здравствуйте, как дела?',
 'zh-CN':'你好，你好吗？'
};
test('todas as línguas fazem língua ouvida → português → mesma língua, incluindo autodeteção de russo',async()=>{
 const saved=globalThis.fetch;
 let source,original,wrongTarget=false;
 const calls=[];
 globalThis.fetch=async(url,init={})=>{
  const path=new URL(String(url)).pathname;
  if(path==='/auth/v1/user')return Response.json({id:'translation-pair-fixture'});
  const body=JSON.parse(init.body);
  if(path.endsWith('/eva_patio57_read'))return Response.json([]);
  assert.ok(path.endsWith(':generateContent'),'O tradutor nunca chama operações.');
  calls.push(body);
  const target=body.generationConfig.responseJsonSchema.properties.target?.enum[0];
  const result=target
   ? {translation:translations[target],target:wrongTarget?'en-GB':target}
   : {original,detectedLanguage:source,clarification:'',exitTranslator:false};
  return Response.json({candidates:[{content:{parts:[{text:JSON.stringify(result)}]}}]});
 };
 const ask=async(pair,text,history=[])=>{
  const r=await worker.fetch(new Request(origin+'/eva/translate',{method:'POST',
   headers:{Origin:origin,Authorization:'Bearer a.b.c','Content-Type':'application/json'},
   body:JSON.stringify({pair,text,history})}),{GEMINI_API_KEY:'fixture'});
  return {r,d:await r.json()};
 };
 try{
  for(const [foreign,phrase] of Object.entries(languages)){
   source=foreign;original=phrase;
   const first=await ask({from:'pt-PT',to:'en-GB'},phrase);
   assert.equal(first.r.status,200);
   assert.equal(first.d.translation.target,'pt-PT');
   assert.equal(first.d.translationMode.to,foreign);
   assert.equal(first.d.answer,translations['pt-PT']);
   const pair={from:'pt-PT',to:first.d.translationMode.to};
   source='pt-PT';original='Olá, como está?';
   const second=await ask(pair,original,[{role:'user',text:phrase},{role:'model',text:JSON.stringify({source:foreign,target:'pt-PT',answer:first.d.answer})}]);
   assert.equal(second.r.status,200);
   assert.equal(second.d.translation.target,foreign);
   assert.equal(second.d.speechLanguage,foreign);
   assert.equal(second.d.translationMode.to,foreign);
   assert.equal(second.d.answer,translations[foreign]);
   assert.deepEqual(calls.at(-1).generationConfig.responseJsonSchema.properties.target.enum,[foreign]);
  }
  wrongTarget=true;source='pt-PT';original='Olá, como está?';
  const refused=await ask({from:'pt-PT',to:'ru-RU'},original);
  assert.equal(refused.r.status,503);
  assert.equal(refused.d.answer,undefined);
 }finally{globalThis.fetch=saved;}
});
