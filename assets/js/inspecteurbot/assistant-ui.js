/* IGT Assistant — interface et conversation. */
(()=> {
 'use strict';
 const panel=document.getElementById('igt-assistant-panel');
 if(!panel||panel.dataset.igtLegalAssistant==='v5')return;
 panel.dataset.igtLegalAssistant='v5';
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
  scroll.scrollTop=scroll.scrollHeight;if(persist)conversation.push({role,text:String(text)});return node;
 };
 const setStatus=()=>{const small=$('.igt-assistant-headcopy small');if(small)small.innerHTML='<i class="igt-assistant-online"></i>en ligne';};
 const clearConversation=()=>{
  requestVersion++;conversation=[];busy=false;messages.replaceChildren();input.value='';input.disabled=false;
  const sendButton=$('[type=submit]',form);if(sendButton)sendButton.disabled=false;
  if('speechSynthesis'in window)window.speechSynthesis.cancel();
  try{localStorage.removeItem('igt_public_assistant_conversation_v3');}catch(_){}
 };
 const closeIfHidden=()=>{if(panel.hidden)clearConversation();};
 $('.igt-assistant-close',panel)?.addEventListener('click',clearConversation);
 launcher?.addEventListener('click',()=>{if(!panel.hidden)clearConversation();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)clearConversation();});
 new MutationObserver(closeIfHidden).observe(panel,{attributes:true,attributeFilter:['hidden']});
 const prompts=['Que prévoit l’article 196 du Code du travail ?','Explique-moi simplement le contrat de travail.','Que faire en cas de salaire impayé ?','Quels documents préparer pour une inspection du travail ?'];
 const suggestions=document.createElement('div');suggestions.className='igt-assistant-suggestions';
 prompts.forEach(prompt=>{const b=document.createElement('button');b.type='button';b.textContent=prompt;b.addEventListener('click',()=>{input.value=prompt;void send();});suggestions.appendChild(b);});
 messages.before(suggestions);
 const send=async()=>{
  const q=input.value.trim();if(!q||busy)return;
  const version=requestVersion;input.value='';busy=true;input.disabled=true;
  const sendButton=$('[type=submit]',form);if(sendButton)sendButton.disabled=true;
  add('user',q);const pending=add('assistant','IGT Assistant prépare une réponse…',false);
  try{
   const engine=window.IGTAssistantLegalAI;
   const result=engine&&typeof engine.answer==='function'?await Promise.resolve(engine.answer(q)):{text:'La base de connaissances de l’IGT Assistant est momentanément indisponible.'};
   if(version!==requestVersion||panel.hidden){pending.remove();return;}
   pending.remove();add('assistant',result?.text||'Je ne dispose pas d’une réponse suffisamment fiable pour cette question.');
  }catch(error){console.warn('IGT Assistant : erreur de recherche.',error);if(version===requestVersion&&!panel.hidden){pending.remove();add('assistant','Je n’ai pas pu traiter cette question. Réessayez ou indiquez le numéro de l’article concerné.');}}
  if(version!==requestVersion)return;
  busy=false;input.disabled=false;if(sendButton)sendButton.disabled=false;input.focus();
 };
 form.addEventListener('submit',event=>{event.preventDefault();event.stopPropagation();event.stopImmediatePropagation();void send();},true);
 messages.replaceChildren();conversation=[];setStatus();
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
 if(parent&&serviceCards.length){serviceCards.sort((a,b)=>order.indexOf(a.querySelector('[data-igt-request]')?.dataset.igtRequest)-order.indexOf(b.querySelector('[data-igt-request]')?.dataset.igtRequest));serviceCards.forEach(card=>{const type=card.querySelector('[data-igt-request]')?.dataset.igtRequest;if(type&&!card.querySelector('.igt-service-symbol')){const icon=document.createElement('div');icon.className='igt-service-symbol';icon.setAttribute('aria-hidden','true');icon.textContent=iconByType[type]||'📌';card.prepend(icon);}parent.appendChild(card);});}
 const announce=$('[data-assistant-latest-title]');if(announce){const post=document.querySelector('#actualites #feed .post');const title=post?.querySelector('.postBody h3')?.textContent?.trim();if(title)announce.textContent=title;}
 const style=document.createElement('style');style.id='igt-assistant-reference-fp-style-v5';style.textContent=`
 #igt-assistant-panel .igt-assistant-welcome{font-size:16px!important;line-height:1.55!important;padding:18px 18px!important;max-width:96%!important}
 #igt-assistant-panel .igt-assistant-service{min-height:70px!important;padding:12px 14px!important;border-radius:17px!important;gap:13px!important}
 #igt-assistant-panel .igt-assistant-service .service-emoji{width:50px!important;height:50px!important;flex-basis:50px!important;font-size:25px!important}
 #igt-assistant-panel .igt-assistant-service strong{font-size:16px!important;line-height:1.35!important}
 #igt-assistant-panel .igt-assistant-service small{font-size:13px!important;line-height:1.4!important}
 #igt-assistant-panel .igt-assistant-input{font-size:16px!important}
 #igt-assistant-panel .igt-assistant-headcopy strong{font-size:21px!important}
 #igt-assistant-panel .igt-assistant-headcopy small{font-size:15px!important}
 #igt-assistant-panel .igt-assistant-online{background:#22c55e!important;animation:igtAssistantOnlinePulse 1.5s ease-out infinite!important}
 @media(max-width:520px){#igt-assistant-panel .igt-assistant-service{min-height:68px!important;padding:10px 11px!important}#igt-assistant-panel .igt-assistant-service strong{font-size:15px!important}#igt-assistant-panel .igt-assistant-service small{font-size:12px!important}}
 `;
 document.head.appendChild(style);
})();