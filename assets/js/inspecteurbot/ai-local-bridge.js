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

 ['abandon poste','Une absence prolongée ou un départ non expliqué ne doit pas être qualifié automatiquement. L’employeur doit établir les faits et appliquer la procédure prévue par les textes et les règles internes licites.'],
 ['absence injustifiée','Conservez les justificatifs et informez rapidement l’employeur de la raison de l’absence. Les conséquences dépendent des circonstances, des preuves et des dispositions applicables.'],
 ['retard travail','Les retards doivent être appréciés au regard des horaires communiqués, des circonstances et du règlement licite de l’entreprise. Conservez les relevés et demandez un décompte précis si une sanction est envisagée.'],
 ['sanction disciplinaire','Une sanction disciplinaire doit respecter les règles légales et les garanties de procédure applicables. Demandez la notification écrite et conservez votre réponse ainsi que les pièces justificatives.'],
 ['mutation','Une mutation doit être appréciée selon le contrat, les fonctions, le lieu de travail et les limites du pouvoir de direction de l’employeur. Demandez les motifs et les conditions par écrit.'],
 ['transfert entreprise','En cas de transfert ou changement d’employeur, les effets sur les contrats et les droits des travailleurs dépendent des conditions prévues par la législation. Il faut examiner les actes et la situation réelle.'],
 ['fermeture entreprise','En cas de fermeture, les droits des travailleurs dépendent du motif, de la procédure et de la situation juridique de l’entreprise. Rassemblez les notifications et documents de paie.'],
 ['faillite employeur','Si l’employeur cesse ses activités ou devient insolvable, conservez les preuves des sommes dues et renseignez-vous auprès des autorités et organismes compétents sur les démarches possibles.'],
 ['salaire impayé','Établissez les mois concernés, les montants attendus et les paiements reçus. Adressez une demande écrite à l’employeur et conservez contrat, bulletins et preuves bancaires. Vous pouvez demander une orientation à l’IGT.'],
 ['prime','Une prime peut découler du contrat, d’une convention collective, d’un texte ou d’un usage applicable. Vérifiez ses conditions d’attribution, sa périodicité et les preuves de paiement antérieures.'],
 ['gratification','La gratification dépend de sa base juridique et des conditions prévues. Vérifiez le contrat, la convention collective, les décisions internes et les pratiques constantes de l’entreprise.'],
 ['indemnité','Une indemnité doit être identifiée selon sa nature et son fondement : loi, règlement, contrat ou convention collective. Demandez le détail du calcul et les pièces de référence.'],
 ['protection grossesse','Une travailleuse enceinte bénéficie de protections prévues par la législation. Les mesures applicables dépendent notamment de la santé, du poste et des dispositions légales relatives à la maternité.'],
 ['allaitement','Les droits liés à l’allaitement et aux pauses correspondantes doivent être vérifiés dans les dispositions du Code du travail et les textes d’application en vigueur.'],
 ['repos journalier','Les périodes de repos journalier et les pauses sont régies par les règles sur le temps de travail et les dispositions particulières applicables au secteur. Vérifiez les horaires réellement pratiqués.'],
 ['travail dimanche','Le travail dominical peut être soumis à des conditions et compensations particulières. Vérifiez le régime de l’établissement, les autorisations éventuelles et les dispositions applicables.'],
 ['lieu travail','Le lieu de travail et ses éventuelles modifications doivent être examinés à partir du contrat, des fonctions et des règles légales. Demandez une notification écrite en cas de changement important.'],
 ['formation professionnelle','La formation professionnelle peut être organisée par l’employeur ou des organismes spécialisés. Précisez l’objectif, le bénéficiaire, les coûts et les engagements éventuels avant de signer.'],
 ['apprentissage contrat','Le contrat d’apprentissage doit préciser le cadre de formation et respecter les exigences légales de protection. Vérifiez l’identité du maître d’apprentissage, la durée et les objectifs.'],
 ['sous traitance','La sous-traitance ne dispense pas les entreprises de respecter les obligations légales envers les travailleurs. Il faut identifier l’employeur réel, les contrats et les responsabilités prévues par les textes.'],
 ['entreprise privée','Les entreprises privées sont assujetties aux dispositions du droit du travail applicables à leur activité. Les obligations précises dépendent notamment de l’effectif, du secteur et des textes spéciaux.'],
 ['établissement public','Les règles applicables au personnel d’un établissement public peuvent dépendre du statut de l’agent et de la nature de la relation. Il faut distinguer le régime du travail salarié et le statut public.'],
 ['travail domestique','Le travail domestique peut relever de dispositions spécifiques du droit du travail. Formalisez les conditions d’emploi, la rémunération, le repos et les tâches confiées.'],
 ['travail temporaire','Le recours au travail temporaire ou à un service privé de placement doit respecter les conditions légales et les autorisations applicables. Vérifiez les contrats et les responsabilités des intervenants.'],
 ['accident trajet','Un accident survenu pendant un trajet peut relever d’un régime particulier selon les circonstances et les textes applicables. Déclarez rapidement les faits et conservez les preuves du trajet et les documents médicaux.'],
 ['maladie professionnelle','Une maladie professionnelle nécessite une évaluation médicale et administrative selon les règles de sécurité sociale et de santé au travail. Conservez les certificats et les éléments sur l’exposition professionnelle.'],
 ['équipement protection','Les équipements de protection doivent être adaptés aux risques et aux tâches. L’employeur doit organiser la prévention et les travailleurs doivent suivre les consignes de sécurité.'],
 ['comité sécurité','Les structures de prévention et de sécurité au travail doivent fonctionner conformément aux textes applicables. Vérifiez leur existence, leurs missions, les procès-verbaux et le suivi des recommandations.'],
 ['médecine travail','La médecine du travail contribue à la prévention et à la surveillance de la santé des travailleurs. Les modalités de suivi dépendent des textes, des risques et de l’organisation de l’entreprise.'],
 ['preuve harcèlement','Conservez les messages, courriels, dates, comptes rendus et noms de témoins éventuels. Notez les faits de façon objective et utilisez un canal de signalement sûr.'],
 ['saisir igt','Pour saisir l’IGT, utilisez le formulaire approprié du portail, décrivez clairement les faits et joignez les pièces utiles. Gardez la référence de dépôt pour le suivi de la demande.']


 ['temps partiel','Le travail à temps partiel doit être examiné selon le contrat et les dispositions légales applicables. Vérifiez les heures convenues, la rémunération, les repos et les conditions de modification.'],
 ['contrat suspendu','La suspension du contrat interrompt temporairement certaines obligations sans nécessairement mettre fin à la relation de travail. Le motif et les effets doivent être vérifiés dans les textes applicables.'],
 ['force majeure','La force majeure suppose une appréciation stricte des circonstances et de ses effets sur l’exécution du contrat. Ne concluez pas automatiquement à une rupture sans examiner les conditions légales.'],
 ['décès travailleur','En cas de décès d’un travailleur, les sommes restant dues et les formalités sont traitées selon les dispositions légales et sociales applicables. Les ayants droit doivent se rapprocher des services compétents.'],
 ['retraite','Le départ à la retraite doit être examiné selon l’âge, la carrière, le régime de sécurité sociale et les dispositions en vigueur. Vérifiez les documents de carrière et les droits auprès de l’organisme compétent.'],
 ['travail dangereux','Les travaux dangereux peuvent faire l’objet d’interdictions, de restrictions ou de protections particulières. Identifiez le risque et consultez les textes applicables au secteur et au poste.'],
 ['inspection inopinée','Les modalités d’une visite inopinée relèvent des pouvoirs légaux de l’Inspection du travail. Les agents doivent agir dans le respect de leur compétence et des procédures institutionnelles.'],
 ['procès verbal','Un procès-verbal doit rapporter des faits personnellement constatés ou des déclarations clairement attribuées, avec dates, lieux et pièces examinées. Le fondement légal et les suites doivent être vérifiés par l’agent habilité.'],
 ['mise en demeure','Une mise en demeure doit être fondée sur un texte applicable, identifier les manquements constatés et respecter les exigences de compétence et de procédure. Elle doit être vérifiée par le service habilité avant notification.'],
 ['version code travail','La version du Code du travail doit être identifiée avec ses modifications et textes d’application. Pour une décision, vérifiez toujours la publication officielle la plus récente et la date d’entrée en vigueur.']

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