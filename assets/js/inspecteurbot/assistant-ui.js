/* IGT Assistant — moteur InspecteurBot-2.0, sans annuaire du personnel. */
(()=> {
 'use strict';
 const panel=document.getElementById('igt-assistant-panel');
 if(!panel||panel.dataset.inspecteurbotIntegrated==='v3')return;
 panel.dataset.inspecteurbotIntegrated='v3';
 const $=(s,r=panel)=>r.querySelector(s);
 const scroll=$('.igt-assistant-scroll'),messages=$('.igt-assistant-messages'),input=$('.igt-assistant-input'),form=$('.igt-assistant-compose');
 if(!scroll||!messages||!input||!form)return;
 const STORAGE='igt_public_assistant_conversation_v3';
 const MAX_HISTORY=60;
 let conversation=[],busy=false,attached=null,readAloud=false;
 try{conversation=JSON.parse(localStorage.getItem(STORAGE)||'[]');if(!Array.isArray(conversation))conversation=[];}catch(_){conversation=[];}
 const save=()=>{try{localStorage.setItem(STORAGE,JSON.stringify(conversation.slice(-MAX_HISTORY)));}catch(e){console.warn('Historique IGT Assistant non sauvegardé',e);}};
 const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const format=s=>escape(s).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\x60([^\x60]+)\x60/g,'<code>$1</code>').replace(/\n/g,'<br>');
 const add=(role,text,ts=Date.now(),persist=true)=>{
  const node=document.createElement('div');node.className='igt-assistant-message '+(role==='user'?'user':'assistant');
  const body=document.createElement('div');body.className='igt-assistant-message-body';body.innerHTML=format(text);node.appendChild(body);
  const tools=document.createElement('div');tools.className='igt-assistant-message-tools';
  const copy=document.createElement('button');copy.type='button';copy.textContent='⧉ Copier';copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(String(text));copy.textContent='✓ Copié';setTimeout(()=>copy.textContent='⧉ Copier',1300);}catch(_){copy.textContent='Copie indisponible';}});
  tools.appendChild(copy);
  if(role!=='user'){const speak=document.createElement('button');speak.type='button';speak.textContent='🔊 Lire';speak.addEventListener('click',()=>speakText(text));tools.appendChild(speak);}
  node.appendChild(tools);messages.appendChild(node);scroll.scrollTop=scroll.scrollHeight;
  if(persist){conversation.push({role,text:String(text),ts});conversation=conversation.slice(-MAX_HISTORY);save();}
  return node;
 };
 const speakText=text=>{if(!('speechSynthesis'in window))return;window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(String(text));u.lang='fr-FR';window.speechSynthesis.speak(u);};
 const setStatus=(label,online)=>{
  const small=$('.igt-assistant-headcopy small');
  if(!small)return;
  small.innerHTML='<i class="igt-assistant-online"></i>'+label;
  const dot=small.querySelector('.igt-assistant-online');
  if(dot)dot.style.background=online?'#22c55e':'#e0a52b';
 };
 const showWelcome=()=>{conversation.forEach(m=>add(m.role,m.text,m.ts,false));};
 const toolsBar=document.createElement('div');toolsBar.className='igt-assistant-toolbar';
 toolsBar.innerHTML='<button type="button" data-ib-new>＋ Nouvelle conversation</button><button type="button" data-ib-export>⇩ Exporter</button><button type="button" data-ib-attach>📎 Joindre</button><button type="button" data-ib-voice>🎙 Dictée</button><button type="button" data-ib-read>🔊 Lecture : OFF</button><input type="file" data-ib-file hidden accept=".txt,.md,.csv,.json,.html,.htm,.xml,.log,.yaml,.yml,.pdf,.docx">';
 scroll.insertBefore(toolsBar,messages);
 const fileInput=$('[data-ib-file]');
 $('[data-ib-new]').addEventListener('click',()=>{if(!confirm('Commencer une nouvelle conversation ?'))return;conversation=[];save();messages.replaceChildren();if('speechSynthesis'in window)window.speechSynthesis.cancel();});
 $('[data-ib-export]').addEventListener('click',()=>{
  const content=['=== CONVERSATION IGT ASSISTANT / INSPECTEURBOT IA ===','',...conversation.map(m=>'['+new Date(m.ts).toLocaleString('fr-FR')+'] '+(m.role==='user'?'UTILISATEUR':'ASSISTANT')+':\n'+m.text+'\n')].join('\n');
  const blob=new Blob([content],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='conversation-igt-assistant-'+new Date().toISOString().slice(0,10)+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 });
 $('[data-ib-attach]').addEventListener('click',()=>fileInput.click());
 fileInput.addEventListener('change',async()=>{
  const file=fileInput.files&&fileInput.files[0];if(!file)return;
  if(file.size>2*1024*1024){alert('Le document dépasse la limite de 2 Mo.');fileInput.value='';return;}
  try{
   let content='',ext=(file.name.split('.').pop()||'').toLowerCase();
   if(ext==='pdf'){
    if(!window.pdfjsLib)throw new Error('Le lecteur PDF est indisponible. Réessayez avec une connexion Internet.');
    pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    const pdf=await pdfjsLib.getDocument({data:await file.arrayBuffer()}).promise,parts=[];
    for(let n=1;n<=Math.min(pdf.numPages,25);n++){const page=await pdf.getPage(n),data=await page.getTextContent();parts.push(data.items.map(x=>x.str||'').join(' '));}
    content=parts.join('\n\n');
   }else if(ext==='docx'){
    if(!window.mammoth)throw new Error('Le lecteur Word est indisponible. Réessayez avec une connexion Internet.');
    content=(await mammoth.extractRawText({arrayBuffer:await file.arrayBuffer()})).value||'';
   }else content=await file.text();
   if(!content.trim())throw new Error('Aucun texte lisible trouvé dans le document.');
   attached={name:file.name,text:content.slice(0,18000)};
   let chip=$('[data-ib-attachment]');if(!chip){chip=document.createElement('div');chip.dataset.ibAttachment='';toolsBar.after(chip);}
   chip.textContent='📎 '+file.name+' — document prêt à analyser';
   const remove=document.createElement('button');remove.type='button';remove.textContent='Retirer ×';remove.onclick=()=>{attached=null;chip.remove();};chip.appendChild(remove);
  }catch(e){alert(e.message||'Impossible de lire ce document.');}
  fileInput.value='';
 });
 $('[data-ib-voice]').addEventListener('click',()=>{
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){alert('La reconnaissance vocale n’est pas prise en charge par ce navigateur.');return;}
  const rec=new SR();rec.lang='fr-FR';rec.interimResults=false;rec.maxAlternatives=1;
  const button=$('[data-ib-voice]');button.textContent='🎙 Écoute…';
  rec.onresult=e=>{input.value=(input.value+' '+e.results[0][0].transcript).trim();input.focus();};
  rec.onerror=e=>alert('Reconnaissance vocale : '+(e.error||'indisponible'));
  rec.onend=()=>button.textContent='🎙 Dictée';rec.start();
 });
 $('[data-ib-read]').addEventListener('click',()=>{readAloud=!readAloud;$('[data-ib-read]').textContent=readAloud?'🔊 Lecture : ON':'🔊 Lecture : OFF';if(!readAloud&&'speechSynthesis'in window)window.speechSynthesis.cancel();});
 const personnelQuery=q=>{
  const text=String(q||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  return /\b(annuaire|matricule|liste des agents|liste du personnel|personnel de l.?igt|recherche.*agent|agent.*igt|agents? affectes|coordonnees.*agent|nom complet.*agent|agent.*nom|telephone.*agent|adresse.*agent)\b/.test(text);
 };
 const localAnswer=(q,history,documentContext)=>{
  if(personnelQuery(q))return 'Je ne peux pas consulter ni communiquer les informations individuelles des agents de l’IGT depuis cet assistant public. Ces données restent exclusivement dans InspecteurBot-2.0 et son annuaire numérique sécurisé.';
  const engine=window.InspecteurBotLocalAI;
  if(engine&&typeof engine.answer==='function'){try{const result=engine.answer(q,{history,documentText:documentContext?.text,fileName:documentContext?.name});if(result&&result.text)return String(result.text);}catch(e){console.warn('Moteur local InspecteurBot indisponible',e);}}
  if(window.AI_CORE&&typeof window.AI_CORE.ask==='function'){try{return String(window.AI_CORE.ask(q,{conversation:history}).text||'');}catch(e){console.warn(e);}}
  return 'Le moteur local InspecteurBot est en cours de chargement. Réessayez dans quelques secondes.';
 };
 const callCloud=async(q,history,documentContext)=>{
  const client=window.igtSupabaseClient||window.db;
  if(!client?.functions?.invoke)throw new Error('Service IA distant non initialisé');
  const body={question:q,history:history.slice(-10).map(m=>({role:m.role==='user'?'user':'assistant',content:String(m.text||'').slice(0,3000)}))};
  if(documentContext)body.document_context='Document joint : '+documentContext.name+'\n\n'+documentContext.text;
  const {data,error}=await client.functions.invoke('inspecteurbot-ai',{body});
  if(error||!data)throw error||new Error('Aucune réponse du service IA');
  const answer=String(data.answer||data.reponse||data.text||'').trim();
  if(!answer)throw new Error(data.error||'Réponse IA vide');
  return answer;
 };
 const send=async()=>{
  const q=input.value.trim();if((!q&&!attached)||busy)return;
  if(personnelQuery(q)){input.value='';add('user',q||'Demande sur l’annuaire');add('assistant',localAnswer(q,conversation,attached));attached=null;$('[data-ib-attachment]')?.remove();return;}
  const userText=q||(attached?'Analyse le document joint et présente ses points importants.':'');const doc=attached;
  input.value='';busy=true;input.disabled=true;$('[type=submit]',form).disabled=true;
  add('user',userText+(doc?'\n📎 Document joint : '+doc.name:'')); 
  const pending=add('assistant','InspecteurBot IA analyse votre demande…',Date.now(),false);
  let answer='';const prior=conversation.slice(-12);
  try{answer=await callCloud(userText,prior,doc);setStatus('en ligne',true);}
  catch(error){console.info('Réponse distante indisponible ; utilisation du moteur local InspecteurBot.',error);setStatus('mode local',false);answer=localAnswer(userText,prior,doc)+'\n\nℹ️ Réponse produite par le moteur local InspecteurBot-2.0. Vérifiez les références juridiques dans les textes officiels avant toute décision.';}
  pending.remove();add('assistant',answer);attached=null;$('[data-ib-attachment]')?.remove();
  if(readAloud)speakText(answer);
  busy=false;input.disabled=false;$('[type=submit]',form).disabled=false;input.focus();
 };
 form.addEventListener('submit',event=>{event.preventDefault();event.stopPropagation();event.stopImmediatePropagation();void send();},true);
 showWelcome();
 const serviceOrder=[
  {type:'denonciation',icon:'📢',title:'Dénonciation / Signalement',desc:'Signalez de bonne foi des faits précis portant atteinte aux droits, à la santé ou à la sécurité des travailleurs.'},
  {type:'plainte',icon:'📝',title:'Dépôt de plainte en ligne',desc:'Transmettez une plainte relative à une situation de travail ou à une atteinte présumée aux droits professionnels.'},
  {type:'inspection',icon:'🔎',title:'Demande d’une inspection',desc:'Sollicitez une visite de contrôle des conditions de travail, d’hygiène ou de sécurité.'},
  {type:'authentification',icon:'📄',title:'Vérification et authentification de document',desc:'Soumettez un document lié au travail pour examen par le service habilité.'},
  {type:'correspondance',icon:'💬',title:'Demander une consultation',desc:'Obtenez une orientation sur le droit du travail, les relations professionnelles ou les obligations sociales.'}
 ];
 const list=$('.igt-assistant-service-list');
 if(list){list.replaceChildren();serviceOrder.forEach(s=>{const b=document.createElement('button');b.type='button';b.className='igt-assistant-service';b.dataset.assistantService=s.type;b.innerHTML='<span class="service-emoji" aria-hidden="true">'+s.icon+'</span><span><strong>'+escape(s.title)+'</strong><small>'+escape(s.desc)+'</small></span><span class="service-arrow" aria-hidden="true">›</span>';list.appendChild(b);});}
 const suggestions=document.createElement('div');suggestions.className='igt-assistant-suggestions';
 const prompts=[
  'Présente les principales missions de l’Inspection Générale du Travail en RDC.',
  'Explique-moi l’article 187 du Code du travail.',
  'Aide-moi à préparer un procès-verbal de contrôle du travail.',
  'Comment vérifier le SMIG applicable à une période de paie ?'
 ];
 prompts.forEach(prompt=>{const b=document.createElement('button');b.type='button';b.textContent=prompt;b.addEventListener('click',()=>{input.value=prompt;void send();});suggestions.appendChild(b);});
 messages.before(suggestions);
 const serviceCards=Array.from(document.querySelectorAll('#services .service-tile'));
 const order=['denonciation','plainte','inspection','authentification','correspondance'];
 const iconByType={denonciation:'📢',plainte:'📝',inspection:'🔎',authentification:'📄',correspondance:'💬'};
 const parent=serviceCards[0]?.parentElement;
 if(parent&&serviceCards.length){
  serviceCards.sort((a,b)=>order.indexOf(a.querySelector('[data-igt-request]')?.dataset.igtRequest)-order.indexOf(b.querySelector('[data-igt-request]')?.dataset.igtRequest));
  serviceCards.forEach(card=>{const type=card.querySelector('[data-igt-request]')?.dataset.igtRequest;if(type&&!card.querySelector('.igt-service-symbol')){const icon=document.createElement('div');icon.className='igt-service-symbol';icon.setAttribute('aria-hidden','true');icon.textContent=iconByType[type]||'📌';card.prepend(icon);}parent.appendChild(card);});
 }
 const announce=$('[data-assistant-latest-title]');if(announce){const post=document.querySelector('#actualites #feed .post');const title=post?.querySelector('.postBody h3')?.textContent?.trim();if(title)announce.textContent=title;}
})();
