/* IGT Assistant — connaissances limitées au Code du travail RDC et aux questions courantes. */
(()=> {
 'use strict';
 const norm=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const OUT_OF_SCOPE=[
  {re:/\bsmig\b|decret\s*25\s*[\/.-]?\s*22|salaire minimum.*2025/,name:'SMIG 2025'},
  {re:/\bf0[1-7]\b|\bs0[1-3]\b|fiches? de controle/,name:'fiches de contrôle'},
  {re:/decompte final|solde de tout compte|calcul.*preavis|preavis.*calcul|calcul.*conge|conge.*calcul|calcul.*heures? supplementaires?|heures? supplementaires?.*calcul/,name:'calculs spécialisés'},
  {re:/convention\s*(?:oit|n°?\s*\d+)|conventions? oit|organisation internationale du travail.*ratifie/,name:'conventions OIT ratifiées'},
  {re:/\bonem\b|\bdasmo\b|bilan social/,name:'procédures ONEM'},
  {re:/\bproc[eè]s[- ]?verbaux?\b|\bPV\b|mise en demeure|pv de constat/,name:'procès-verbaux'}
 ];
 const stop=new Set(['avec','dans','pour','quoi','comment','quelle','quelles','quel','quels','est','sont','des','les','une','aux','sur','par','que','qui','du','de','la','le','un','et','en','au','ce','cette','mon','ma','mes','vous','moi','expliquer','explique','donne','donner','parle','parler']);
 function outOfScope(q){
  const n=norm(q);
  return OUT_OF_SCOPE.find(item=>item.re.test(n))||null;
 }
 function articleReply(q,db){
  const n=norm(q);
  const exact=n.match(/\barticle\s*(\d{1,3})\b/);
  if(exact){
   const found=db.find(a=>Number(a.numero)===Number(exact[1]));
   if(found)return '**Article '+found.numero+' — Code du travail**\n\n'+String(found.contenu||found.texte||'').slice(0,5200);
   return 'Je ne trouve pas l’article '+exact[1]+' dans la base locale du Code du travail.';
  }
  if(/\b(qu.?est ce que|definition|presente|presentation).{0,35}code du travail\b/.test(n)||n==='code du travail'){
   return 'Le Code du travail est le texte qui encadre les relations professionnelles entre employeurs et travailleurs en République démocratique du Congo. Il fixe notamment les règles relatives au contrat de travail, aux conditions de travail, à la rémunération, à la santé et à la sécurité au travail ainsi qu’aux relations professionnelles. La base juridique consultable ici reprend la Loi n° 015/2002 du 16 octobre 2002 et certaines dispositions modifiées en 2016.';
  }
  if(/convention collective/.test(n)){
   const hits=rankArticles(q,db);
   if(hits.length)return hits.map(a=>'**Article '+a.numero+' — Code du travail**\n'+String(a.contenu||a.texte||'').slice(0,1900)).join('\n\n');
   return 'Une convention collective est un accord négocié entre les représentants des employeurs et ceux des travailleurs pour organiser les conditions de travail dans un secteur ou une entreprise. Elle complète le cadre légal applicable ; elle ne peut pas écarter les dispositions impératives du droit du travail. Précisez le secteur ou la disposition que vous souhaitez comprendre.';
  }
  const hits=rankArticles(q,db);
  if(!hits.length)return 'Je suis IGT Assistant, spécialisé dans le Code du travail en RDC. Reformulez votre question ou indiquez le numéro de l’article concerné pour obtenir une explication ciblée.';
  return hits.map(a=>'**Article '+a.numero+' — '+String(a.titreSection||'Code du travail')+'**\n'+String(a.contenu||a.texte||'').slice(0,2100)).join('\n\n');
 }
 function rankArticles(q,db){
  const words=[...new Set(norm(q).split(/[^a-z0-9]+/).filter(w=>w.length>2&&!stop.has(w)))];
  if(!words.length)return [];
  return db.map(a=>{
   const body=norm((a.titre||'')+' '+(a.categorie||'')+' '+(a.titreSection||'')+' '+(a.contenu||a.texte||''));
   let score=0;
   for(const w of words){if(body.includes(w))score+=w.length>7?3:1;}
   return {a,score};
  }).filter(x=>x.score>0).sort((x,y)=>y.score-x.score||x.a.numero-y.a.numero).slice(0,3).map(x=>x.a);
 }
 function answer(question){
  const q=String(question||'').trim();
  if(!q)return {text:'Posez-moi une question sur le Code du travail en RDC, un article, le contrat de travail ou une notion courante du droit du travail.',confidence:.2};
  const blocked=outOfScope(q);
  if(blocked)return {text:'Je suis IGT Assistant. Mon domaine est le Code du travail en RDC, ses articles, les questions fréquentes et les notions élémentaires du droit du travail. Le sujet « '+blocked.name+' » ne fait pas partie de mes compétences.',confidence:1,source:'périmètre IGT Assistant'};
  const db=Array.isArray(window.CODE_TRAVAIL_DB)?window.CODE_TRAVAIL_DB:[];
  if(!db.length)return {text:'La base du Code du travail est momentanément indisponible. Réessayez après le chargement de la page.',confidence:.1};
  return {text:articleReply(q,db),confidence:.78,source:'base locale du Code du travail RDC'};
 }
 window.IGTAssistantLegalAI={version:'2.0',answer,domain:'Code du travail RDC'};
})();
