/* IGT Assistant — interface et conversation. */
(()=> {
 'use strict';
 const panel=document.getElementById('igt-assistant-panel');
 if(!panel||panel.dataset.igtLegalAssistant==='v5')return;
 panel.dataset.igtLegalAssistant='v6';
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
   const local=engine&&typeof engine.answer==='function'?await Promise.resolve(engine.answer(q)):{text:'Je suis spécialisé dans le Code du travail en RDC et les notions élémentaires du droit du travail.',confidence:0};
   let answer=local?.text||'Je ne dispose pas d’une réponse suffisamment fiable pour cette question.';
   const isConversationReply=local?.source==='conversation';
   const isExactArticle=/(?:article|art\.?)[ \t]*\d{1,3}/i.test(q);
   if(!isConversationReply&&!isExactArticle){
    const db=Array.isArray(window.CODE_TRAVAIL_DB)?window.CODE_TRAVAIL_DB:[];
    const normalize=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    const words=normalize(q).split(/[^a-z0-9]+/).filter(w=>w.length>3);
    const relevant=db.map(a=>{const body=String(a.titre||'')+' '+String(a.titreSection||'')+' '+String(a.contenu||a.texte||'');const n=normalize(body);return {a,score:words.reduce((v,w)=>v+(n.includes(w)?1:0),0)};}).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,4);
    const knowledge=relevant.map(x=>'Article '+(x.a.numero||'')+' — '+(x.a.titreSection||x.a.titre||'Code du travail')+'\n'+String(x.a.contenu||x.a.texte||'')).join('\n\n').slice(0,12000);
    const history=conversation.slice(-8).map(m=>({role:m.role,content:m.text}));
    const response=await fetch('https://icymfsvbuandgvrhwmaw.supabase.co/functions/v1/igt-public-assistant',{
     method:'POST',
     headers:{'Content-Type':'application/json','apikey':'sb_publishable_ehMQbO5ac2-9RSdiOmxKJw_yPw2ES7z'},
     body:JSON.stringify({question:q,history,knowledge_context:knowledge}),
     signal:AbortSignal.timeout(75000)
    });
    const payload=await response.json().catch(()=>({}));
    if(response.ok&&typeof payload.answer==='string'&&payload.answer.trim())answer=payload.answer.trim();
    else if(payload.error)console.warn('IGT Assistant IA : relais local activé.',payload.code||response.status);
   }
   if(version!==requestVersion||panel.hidden){pending.remove();return;}
   pending.remove();add('assistant',answer);
  }catch(error){console.warn('IGT Assistant : erreur de recherche.',error);if(version===requestVersion&&!panel.hidden){pending.remove();add('assistant',window.IGTAssistantLegalAI?.answer(q)?.text||'Je suis spécialisé dans le Code du travail en RDC et les notions élémentaires du droit du travail.');}}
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
 const style=document.createElement('style');style.id='igt-assistant-reference-fp-style-v6';style.textContent=`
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