/* IGT Assistant — interface et conversation temporaire. */
(()=> {
 'use strict';
 const panel=document.getElementById('igt-assistant-panel');
 if(!panel||panel.dataset.igtLegalAssistant==='v4')return;
 panel.dataset.igtLegalAssistant='v4';
 const $=(s,r=panel)=>r.querySelector(s);
 const scroll=$('.igt-assistant-scroll'),messages=$('.igt-assistant-messages'),input=$('.igt-assistant-input'),form=$('.igt-assistant-compose');
 if(!scroll||!messages||!input||!form)return;
 const launcher=document.getElementById('igt-assistant-launcher');
 let conversation=[],busy=false,requestVersion=0;
 const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const format=s=>escape(s).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\n/g,'<br>');
 const add=(role,text,persist=true)=>{
  const node=document.createElement('div');node.className='igt-assistant-message '+(role==='user'?'user':'assistant');
  const body=document.createElement('div');body.className='igt-assistant-message-body';body.innerHTML=format(text);node.appendChild(body);messages.appendChild(node);
  scroll.scrollTop=scroll.scrollHeight;
  if(persist)conversation.push({role,text:String(text)});
  return node;
 };
 const setStatus=()=>{
  const small=$('.igt-assistant-headcopy small');
  if(small)small.textContent='Base juridique locale — Code du travail RDC';
 };
 const clearConversation=()=>{
  requestVersion++;
  conversation=[];busy=false;
  messages.replaceChildren();
  input.value='';input.disabled=false;
  const sendButton=$('[type=submit]',form);if(sendButton)sendButton.disabled=false;
  if('speechSynthesis'in window)window.speechSynthesis.cancel();
  try{localStorage.removeItem('igt_public_assistant_conversation_v3');}catch(_){}
 };
 const closeIfHidden=()=>{if(panel.hidden)clearConversation();};
 $('.igt-assistant-close',panel)?.addEventListener('click',clearConversation);
 launcher?.addEventListener('click',()=>{if(!panel.hidden)clearConversation();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)clearConversation();});
 new MutationObserver(closeIfHidden).observe(panel,{attributes:true,attributeFilter:['hidden']});
 const prompts=[
  'À quoi sert le Code du travail en RDC ?',
  'Explique-moi simplement le contrat de travail.',
  'Que prévoit l’article 187 sur l’Inspection du travail ?',
  'Quelle est la différence entre le Code du travail et une convention collective ?'
 ];
 const suggestions=document.createElement('div');suggestions.className='igt-assistant-suggestions';
 prompts.forEach(prompt=>{const b=document.createElement('button');b.type='button';b.textContent=prompt;b.addEventListener('click',()=>{input.value=prompt;void send();});suggestions.appendChild(b);});
 messages.before(suggestions);
 const send=async()=>{
  const q=input.value.trim();if(!q||busy)return;
  const version=requestVersion;
  input.value='';busy=true;input.disabled=true;
  const sendButton=$('[type=submit]',form);if(sendButton)sendButton.disabled=true;
  add('user',q);
  const pending=add('assistant','IGT Assistant prépare une réponse à partir du Code du travail…',false);
  await Promise.resolve();
  let answer;
  try{
   const engine=window.IGTAssistantLegalAI;
   answer=engine&&typeof engine.answer==='function'?engine.answer(q).text:'La base du Code du travail est momentanément indisponible.';
  }catch(error){console.warn('IGT Assistant : erreur de recherche juridique.',error);answer='Je n’ai pas pu retrouver une réponse dans la base locale du Code du travail. Reformulez votre question ou indiquez le numéro de l’article.';}
  if(version!==requestVersion||panel.hidden){pending.remove();return;}
  pending.remove();add('assistant',answer);
  busy=false;input.disabled=false;if(sendButton)sendButton.disabled=false;input.focus();
 };
 form.addEventListener('submit',event=>{event.preventDefault();event.stopPropagation();event.stopImmediatePropagation();void send();},true);
 messages.replaceChildren();conversation=[];
 setStatus();
 const serviceOrder=[
  {type:'denonciation',icon:'📢',title:'Dénonciation / Signalement',desc:'Signalez de bonne foi des faits précis portant atteinte aux droits, à la santé ou à la sécurité des travailleurs.'},
  {type:'plainte',icon:'📝',title:'Dépôt de plainte en ligne',desc:'Transmettez une plainte relative à une situation de travail ou à une atteinte présumée aux droits professionnels.'},
  {type:'inspection',icon:'🔎',title:'Demande d’une inspection',desc:'Sollicitez une visite de contrôle des conditions de travail, d’hygiène ou de sécurité.'},
  {type:'authentification',icon:'📄',title:'Vérification et authentification de document',desc:'Soumettez un document lié au travail pour examen par le service habilité.'},
  {type:'correspondance',icon:'💬',title:'Demander une consultation',desc:'Obtenez une orientation sur le droit du travail, les relations professionnelles ou les obligations sociales.'}
 ];
 const list=$('.igt-assistant-service-list');
 if(list){list.replaceChildren();serviceOrder.forEach(s=>{const b=document.createElement('button');b.type='button';b.className='igt-assistant-service';b.dataset.assistantService=s.type;b.innerHTML='<span class="service-emoji" aria-hidden="true">'+s.icon+'</span><span><strong>'+escape(s.title)+'</strong><small>'+escape(s.desc)+'</small></span><span class="service-arrow" aria-hidden="true">›</span>';list.appendChild(b);});}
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
