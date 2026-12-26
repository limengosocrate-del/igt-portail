/* IGT Assistant — moteur local de secours, périmètre droit du travail RDC. */
(()=> {
 'use strict';
 const norm=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 const greetings=/^(salut|bonjour|bonsoir|bon matin|coucou|hello|hi|bonne soiree|bonne journee)(\s+(igt assistant|assistant))?[!.?\s]*$/i;
 const FAQ=[
 ['code du travail','Le Code du travail est le cadre légal qui organise les relations entre employeurs et travailleurs en RDC. Il traite notamment du contrat, de la rémunération, des conditions de travail, de la santé et sécurité, des relations professionnelles et du contrôle du travail.'],
 ['contrat de travail','Un contrat de travail est une relation dans laquelle une personne fournit un travail sous l’autorité d’un employeur, en contrepartie d’une rémunération. Pour une situation précise, examinez le contrat écrit, les fonctions réellement exercées et les preuves de la relation de travail.'],
 ['contrat écrit','Conservez un exemplaire signé du contrat et vérifiez l’identité des parties, la fonction, le lieu de travail, la rémunération, la durée, la date de début et les conditions particulières. En cas de doute, demandez une vérification au service compétent de l’IGT.'],
 ['cdi','Le contrat à durée indéterminée ne prévoit pas à l’avance une date fixe de fin. Sa rupture doit respecter les règles légales applicables, notamment celles relatives au motif et au préavis.'],
 ['cdd','Le contrat à durée déterminée prévoit une durée ou un terme déterminé. Il faut vérifier les conditions légales de conclusion, de renouvellement et de fin du contrat dans le Code du travail.'],
 ['période essai','La période d’essai permet aux parties d’apprécier la relation professionnelle. Sa validité, sa durée et sa rupture doivent respecter les dispositions légales et les clauses applicables.'],
 ['salaire','Le salaire est la contrepartie du travail. Vérifiez le montant convenu, les éléments de rémunération, la périodicité de paiement et les bulletins ou preuves de versement.'],
 ['bulletin paie','Le bulletin de paie permet de vérifier les éléments de rémunération et les retenues. Conservez-le et comparez-le au contrat, aux présences et aux paiements réellement reçus.'],
 ['smig','Le SMIG est le salaire minimum interprofessionnel garanti fixé par les textes réglementaires en vigueur. Pour le montant applicable, consultez le décret en vigueur et la grille officielle selon la catégorie et l’échelon.'],
 ['heures supplémentaires','Les heures supplémentaires sont les heures prestées au-delà de la durée légale ou conventionnelle applicable. Notez les jours, horaires, autorisations et preuves de présence, puis vérifiez les majorations prévues par le texte applicable.'],
 ['congé annuel','Le congé annuel est un droit du travailleur sous les conditions prévues par la législation. Vérifiez l’ancienneté, les périodes de service, les jours déjà pris et le décompte communiqué par l’employeur.'],
 ['congé maternité','Le congé lié à la maternité est encadré par des dispositions protectrices. Pour connaître la durée, les indemnités et les formalités applicables, consultez les articles pertinents du Code du travail et les textes sociaux en vigueur.'],
 ['maladie','En cas de maladie, informez l’employeur selon les procédures applicables et conservez le certificat médical ainsi que les preuves de transmission. Les effets sur le contrat dépendent des dispositions légales applicables.'],
 ['préavis','Le préavis est le délai qui précède la fin de certaines relations de travail. Sa durée dépend notamment de la catégorie, de l’ancienneté et du motif de rupture. Vérifiez les dispositions du Code et la convention collective applicable.'],
 ['licenciement','En cas de licenciement, demandez une notification écrite précisant le motif et conservez le contrat, les bulletins de paie, les correspondances et les éléments utiles. La régularité s’apprécie au regard des règles applicables et des faits.'],
 ['démission','La démission est une initiative du travailleur. Il est prudent de notifier clairement sa décision par écrit, de conserver une preuve de réception et de vérifier les règles de préavis applicables.'],
 ['décompte final','À la fin du contrat, demandez un décompte détaillé des sommes dues et vérifiez salaire restant, préavis éventuel, congés non pris et autres éléments prévus par la loi ou le contrat. Ne signez pas un document inexact sans demander des explications.'],
 ['certificat travail','À la fin de la relation professionnelle, renseignez-vous sur la délivrance des documents de fin de service prévus par la législation. Vérifiez l’exactitude des dates et des fonctions mentionnées.'],
 ['discrimination','La discrimination au travail doit être examinée au regard des protections prévues par la législation. Documentez les faits, dates, décisions et éventuels témoins, sans diffuser publiquement des données personnelles.'],
 ['harcèlement','En cas de harcèlement présumé, consignez les faits de manière précise, conservez les messages ou documents utiles et sollicitez un canal de signalement approprié. La qualification juridique dépend des faits et des textes applicables.'],
 ['travail enfant','Le travail des enfants est soumis à des règles protectrices et à des interdictions ou restrictions spécifiques. En présence d’un risque, signalez les faits à l’autorité compétente et privilégiez la protection immédiate de l’enfant.'],
 ['travail forcé','Le travail forcé est interdit. Une situation de contrainte, menace ou impossibilité réelle de quitter le travail doit être documentée et signalée aux autorités compétentes.'],
 ['sécurité travail','L’employeur doit prendre les mesures de prévention et de protection prévues par les textes. Identifiez les dangers, consignez les incidents et utilisez les équipements de protection adaptés.'],
 ['accident travail','En cas d’accident, donnez priorité aux secours, informez les responsables selon la procédure, faites constater les faits et conservez les documents médicaux et administratifs.'],
 ['inspection travail','L’Inspection du travail veille à l’application de la législation du travail dans les limites de ses compétences. Elle peut contrôler, informer et conseiller les parties conformément aux textes.'],
 ['inspecteur travail','L’inspecteur du travail exerce les missions et pouvoirs prévus par le Code du travail. Il agit dans le cadre légal et les procédures institutionnelles applicables.'],
 ['plainte','Pour préparer une plainte, indiquez les faits, dates, lieu, identité des parties concernées et démarches déjà entreprises. Joignez uniquement les pièces utiles et conservez une copie du dépôt.'],
 ['dénonciation','Un signalement doit être précis, de bonne foi et distinguer les faits constatés des suppositions. Évitez les accusations publiques et transmettez les éléments aux services habilités.'],
 ['conciliation','La conciliation vise à rechercher une solution amiable dans les cas prévus par la loi. Préparez un résumé chronologique, les demandes de chaque partie et les pièces justificatives.'],
 ['syndicat','Les organisations syndicales participent à la défense des intérêts professionnels dans le cadre de la législation. Pour une question concrète, vérifiez les règles relatives à la liberté syndicale et à la représentation.'],
 ['convention collective','Une convention collective est un accord négocié entre représentants des employeurs et des travailleurs. Elle peut préciser les conditions de travail dans son champ d’application, sous réserve du respect des dispositions impératives.'],
 ['règlement intérieur','Le règlement intérieur organise certaines règles de fonctionnement dans l’entreprise. Il doit respecter la législation du travail et ne peut pas supprimer les droits reconnus aux travailleurs.'],
 ['temps travail','Le temps de travail est encadré par la loi et, le cas échéant, par les dispositions conventionnelles applicables. Vérifiez les horaires, repos, pauses et éventuelles dérogations.'],
 ['repos hebdomadaire','Le repos hebdomadaire est une protection liée à l’organisation du temps de travail. Consultez les dispositions du Code et les règles propres au secteur concerné.'],
 ['travail nuit','Le travail de nuit peut être soumis à des règles spécifiques de durée, de protection et de rémunération. Vérifiez le texte applicable et les horaires réellement prestés.'],
 ['jours fériés','Le travail pendant un jour férié obéit à des règles particulières. Vérifiez le calendrier officiel, les nécessités du service et les compensations prévues par la loi ou la convention.'],
 ['retenue salaire','Toute retenue sur salaire doit avoir une base légale et respecter les limites applicables. Demandez un décompte écrit précisant le motif et le calcul de chaque retenue.'],
 ['avance salaire','Une avance ou un prêt sur salaire doit être documenté. Vérifiez le montant, les modalités de remboursement et la conformité des retenues aux règles légales.'],
 ['logement','Les avantages en nature et indemnités de logement doivent être examinés selon le contrat, les textes réglementaires et les règles de rémunération applicables.'],
 ['transport','Vérifiez si l’indemnité de transport est prévue par le contrat, une convention, un texte réglementaire ou une décision applicable dans votre secteur.'],
 ['cnss','La CNSS gère la sécurité sociale selon les textes qui lui sont applicables. Pour une question d’affiliation ou de cotisations, demandez les preuves d’immatriculation et de versement.'],
 ['onem','L’ONEM intervient dans le domaine de l’emploi selon ses attributions légales. Les formalités et échéances doivent être vérifiées auprès des textes et services officiels à jour.'],
 ['inpp','L’INPP intervient dans la formation professionnelle. Pour une obligation de cotisation ou de déclaration, vérifiez les textes en vigueur et les justificatifs de l’employeur.'],
 ['preuve travail','Les preuves utiles peuvent comprendre contrat, bulletins de paie, relevés horaires, courriels, messages, attestations et documents de service. Conservez les originaux et une chronologie des événements.'],
 ['inspection entreprise','Une entreprise peut préparer un contrôle en tenant disponibles les registres, contrats, bulletins de paie, documents de sécurité et justificatifs sociaux requis par les textes applicables.'],
 ['registre employeur','Le registre et les documents du personnel doivent être tenus conformément aux obligations légales. Vérifiez la liste des documents exigibles selon le secteur et la taille de l’établissement.'],
 ['travailleur étranger','L’emploi d’un travailleur étranger peut être soumis à des autorisations et formalités spécifiques. Vérifiez les titres de travail, les autorisations et les textes en vigueur avant l’engagement.'],
 ['apprenti','L’apprentissage est encadré par des règles particulières visant la formation et la protection de l’apprenti. Vérifiez le contrat, le programme de formation et les conditions de sécurité.'],
 ['stagiaire','Le statut du stagiaire dépend de la nature réelle de l’activité et du cadre de stage. Formalisez les objectifs, la durée, l’encadrement et les conditions d’accueil.'],
 ['droit travailleur','Les droits du travailleur découlent du Code du travail, des textes d’application, du contrat et des conventions applicables. Identifiez la situation précise pour déterminer les dispositions pertinentes.'],
 ['obligation employeur','Les obligations de l’employeur comprennent notamment le respect des règles de rémunération, de sécurité, de durée du travail et des formalités prévues par la loi. Elles varient selon la situation et le secteur.'],
 ['obligation travailleur','Le travailleur doit notamment exécuter ses tâches conformément au contrat et aux règles légales, respecter les consignes licites de sécurité et préserver les biens de l’entreprise.'],
 ['preuve paiement','Conservez les reçus, virements, bulletins de paie et tout document établissant le paiement. En cas d’écart, établissez un tableau des montants attendus et reçus.'],
 ['différend travail','En cas de différend, établissez une chronologie neutre, rassemblez les pièces et formulez clairement la solution recherchée. Vous pouvez demander une orientation auprès du service compétent.'],
 ['droit syndical','Le droit syndical s’exerce dans le cadre des garanties prévues par la législation. Les modalités de représentation et d’activité syndicale doivent être vérifiées dans les textes applicables.'],
 ['sécurité sociale','La sécurité sociale couvre des prestations définies par les textes en vigueur. Vérifiez l’affiliation, les cotisations et les conditions d’ouverture des droits auprès de l’organisme compétent.'],
 ['protection femme','La législation prévoit des protections particulières dans certaines situations liées à la maternité et à la santé. Consultez les dispositions pertinentes selon les faits.'],
 ['égalité rémunération','L’égalité de traitement et les règles contre les discriminations doivent être appréciées au regard de la loi et des critères objectifs de rémunération.'],
 ['délai plainte','Les délais peuvent varier selon la nature de la demande et de la procédure. Agissez rapidement, conservez les preuves de dépôt et demandez confirmation au service compétent.'],
 ['documents inspection','Préparez les documents directement liés à la question : contrat, paie, présence, correspondances, registre et justificatifs sociaux ou de sécurité. La liste exacte dépend du contrôle.'],
 ['article 187','L’article 187 porte sur les missions de l’Inspection du travail dans la version du Code intégrée au portail. Consultez le texte affiché dans la base juridique pour en vérifier la formulation exacte.'],
 ['article 196','Pour répondre correctement à propos de l’article 196, il faut consulter son texte dans la version du Code du travail applicable. Je peux afficher le contenu si l’article est présent dans la base locale; sinon je préfère ne pas inventer sa disposition.'],
 ['question juridique','Pour une réponse juridique fiable, indiquez le pays, le secteur, les faits, les dates et, si possible, le numéro de l’article. Je distinguerai le texte disponible de l’explication générale.'],
 ['conseil employeur','Tenez les documents du personnel à jour, payez les rémunérations dues, prévenez les risques professionnels et informez les travailleurs de leurs droits et obligations. Vérifiez chaque exigence dans les textes applicables.'],
 ['conseil travailleur','Conservez votre contrat et vos bulletins de paie, notez vos horaires, demandez les décisions importantes par écrit et gardez une copie des échanges professionnels.'],
 ['salutation','Bonjour ! 😊 Je vais bien, merci. Et vous ? Je suis IGT Assistant. Je peux vous aider sur le Code du travail en RDC et les notions élémentaires du droit du travail.'],
 ['merci','Avec plaisir ! 😊 N’hésitez pas à poser une autre question sur le droit du travail en RDC.'],
 ['au revoir','Au revoir et excellente journée ! IGT Assistant reste disponible pour vos questions relatives au droit du travail en RDC.'],
 ['aide','Vous pouvez demander : « Que prévoit l’article 196 ? », « Comment fonctionne le préavis ? », « Quels documents préparer pour une inspection ? », « Que faire en cas de salaire impayé ? » ou « Quelle est la différence entre un CDD et un CDI ? ».']
 ];
 const stop=new Set(['avec','dans','pour','quoi','comment','quelle','quelles','quel','quels','est','sont','des','les','une','aux','sur','par','que','qui','du','de','la','le','un','et','en','au','ce','cette','mon','ma','mes','vous','moi','expliquer','explique','donne','donner','parle','parler']);
 function findFAQ(q){
  const n=norm(q); let best=null,bestScore=0;
  for(const [key,value] of FAQ){
   const k=norm(key); let score=n.includes(k)?10:0;
   const words=k.split(' ').filter(w=>w.length>2);
   for(const w of words)if(n.includes(w))score+=1;
   if(score>bestScore){bestScore=score;best={key,value};}
  }
  return bestScore>=2?best:null;
 }
 function articleReply(q,db){
  const n=norm(q);
  const exact=n.match(/\b(?:article|art)\s*(\d{1,3})\b/);
  if(exact){
   const found=db.find(a=>Number(a.numero)===Number(exact[1]));
   if(found)return '**Article '+found.numero+' — Code du travail**\n\n'+String(found.contenu||found.texte||'').slice(0,5200);
   return 'Je ne trouve pas le texte authentique de l’article '+exact[1]+' dans la base locale actuellement chargée. Je préfère ne pas inventer son contenu. Consultez le Code du travail ou transmettez le texte de l’article pour une explication fidèle.';
  }
  const words=[...new Set(n.split(/[^a-z0-9]+/).filter(w=>w.length>2&&!stop.has(w)))];
  const hits=db.map(a=>{const body=norm((a.titre||'')+' '+(a.categorie||'')+' '+(a.titreSection||'')+' '+(a.contenu||a.texte||''));return {a,score:words.reduce((v,w)=>v+(body.includes(w)?(w.length>7?3:1):0),0)}}).filter(x=>x.score>1).sort((a,b)=>b.score-a.score).slice(0,3);
  if(hits.length)return hits.map(x=>'**Article '+x.a.numero+' — '+String(x.a.titreSection||'Code du travail')+'**\n'+String(x.a.contenu||x.a.texte||'').slice(0,1800)).join('\n\n');
  return null;
 }
 function answer(question){
  const q=String(question||'').trim(),n=norm(q);
  if(!q)return {text:'Posez-moi une question sur le Code du travail en RDC ou les notions élémentaires du droit du travail.',confidence:.2};
  if(greetings.test(q))return {text:'Bonjour ! 😊 Je vais bien, merci. Et vous ? Je suis IGT Assistant. Comment puis-je vous aider aujourd’hui ?',confidence:1,source:'conversation'};
  if(/^(merci|merci beaucoup|ok merci|d accord merci)[!.\s]*$/i.test(n))return {text:'Avec plaisir ! 😊 Je reste disponible pour vos questions sur le droit du travail en RDC.',confidence:1,source:'conversation'};
  if(/^(au revoir|a bientot|bonne journee|bonne soiree)[!.\s]*$/i.test(n))return {text:'Au revoir et excellente journée ! À bientôt sur le portail de l’IGT.',confidence:1,source:'conversation'};
  const db=Array.isArray(window.CODE_TRAVAIL_DB)?window.CODE_TRAVAIL_DB:[];
  const article=articleReply(q,db);if(article)return {text:article,confidence:.9,source:'Code du travail local'};
  const faq=findFAQ(q);if(faq)return {text:faq.value,confidence:.76,source:'FAQ IGT'};
  if(/^(aide|que peux tu faire|que pouvez vous faire|exemples de questions)[!.\s]*$/i.test(n))return {text:FAQ.find(x=>x[0]==='aide')[1],confidence:.95,source:'FAQ IGT'};
  return {text:'Je suis IGT Assistant, spécialisé dans le Code du travail en RDC et les notions élémentaires du droit du travail. Je n’ai pas trouvé de réponse suffisamment fiable à cette question. Reformulez-la ou indiquez le numéro de l’article. Pour éviter une réponse juridique inexacte, je ne vais pas inventer une disposition.',confidence:.45,source:'limite de la base locale'};
 }
 window.IGTAssistantLegalAI={version:'3.0',answer,domain:'Code du travail RDC',faqCount:FAQ.length};
})();