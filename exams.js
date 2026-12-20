// Mock exams, one per real exam, in the order of the exam calendar. Subjects,
// cases and model answers are written for this app from the course content.
//
// An entry without `parts` opens the quiz of the same id, or the subject's full quiz.
// A part draws `draw` questions from its own `questions`, or from the quizzes
// named in `from`.

const ESSAY_RULE = "Dissertation en 2 h, sur papier, sans notes : environ 30 min pour l'analyse et le plan, 1h20 pour rédiger, 10 min pour relire.";
const ESSAY_STEPS = "Procède en deux temps : explique la citation et situe-la, puis discute-la avec les approches vues en cours. Donne tes références (auteur, œuvre, date).";
const CASE_RULE = "Une seule réponse longue, en 1h30, sur papier, sans document : environ 20 min pour analyser le cas, 1 h pour rédiger, 10 min pour relire.";
const CASE_QUESTION = "Quels questionnements professionnels cette situation soulève-t-elle ? Propose ensuite la démarche que tu suivrais pour les éclairer, en t'appuyant sur l'éthique, la posture et les méthodes du psychologue social.";
const OPEN_RULE = "Rédige une réponse d'une quinzaine de lignes sur papier, sans notes : définis, cite les auteurs, donne un exemple.";

export const EXAMS = {
  "cli-examen-1": {
    subject: "cli",
    title: "Examen blanc 1",
    kind: "Dissertation sur une citation, avec une copie rédigée",
    duration: "2 h",
    parts: [{
      format: "written",
      questions: [{
        rule: ESSAY_RULE,
        context: [
          "« Que me manque-t-il vraiment ? Quelque chose de petit, mais sans quoi on ne peut pas vivre. […] C'est sans doute l'évidence naturelle qui me manque. »",
          "Une patiente citée par Blankenburg (1971)",
        ],
        q: "La psychose se réduit-elle à un manque ?",
        steps: ESSAY_STEPS,
        expect: [
          "La citation est située : une patiente schizophrène, citée par Blankenburg (1971), dans l'approche phénoménologique des psychoses.",
          "Les termes sont définis : évidence naturelle (ce qui va de soi au quotidien), psychose, manque ou déficit.",
          "La problématique naît de la citation : la patiente parle d'un manque, mais son récit montre autre chose qu'un simple déficit.",
          "Le plan est annoncé et répond à la problématique, avec des parties et des sous-parties qui progressent.",
          "La lecture déficitaire est présentée : symptômes négatifs, DSM-5, Kraepelin.",
          "Au moins deux approches la discutent : Canguilhem (une autre norme), Griesinger et Freud (le délire, tentative de guérison), Minkowski, Sass et Parnas (trouble du soi).",
          "Chaque notion est définie quand elle sert, avec au moins l'auteur et la date, sans réciter tout le cours.",
          "Le style est universitaire : on argumente au lieu de paraphraser, sans avis personnel ni expression familière.",
          "La conclusion fait la synthèse et répond à la question. L'ouverture (Freud, Lacan) est facultative ; si tu en fais une, développe-la en quelques phrases.",
        ],
        plan: [
          { title: "Introduction", points: ["La citation et son auteur", "Évidence naturelle, déficit : définitions", "Problématique et annonce du plan"] },
          { title: "I. Expliquer : un manque « petit » mais vital", points: ["A. Ce que décrit la patiente : la perte de ce qui va de soi", "B. Le contexte : la phénoménologie, une description en première personne"] },
          { title: "II. Discuter : la tentation de n'y voir qu'un déficit", points: ["A. Classer et mesurer ce qui manque : Kraepelin, les symptômes négatifs, le DSM-5", "B. Les limites de ce regard extérieur : Ey, Canguilhem"] },
          { title: "III. Dépasser : une autre manière d'être au monde", points: ["A. Un trouble du soi, et l'hyperréflexivité qui tente de compenser", "B. Le délire comme tentative de guérison : Griesinger, puis Freud"] },
          { title: "Conclusion", points: ["Réponse : un manque vécu, pas un simple déficit", "Ouverture possible"] },
        ],
        model: [
          "« Que me manque-t-il vraiment ? Quelque chose de petit, mais sans quoi on ne peut pas vivre. » Ces mots sont ceux d'une patiente schizophrène citée par Blankenburg dans son travail sur la perte de l'évidence naturelle (1971). L'évidence naturelle désigne ce qui, au quotidien, va de soi : comprendre une situation, savoir comment se tenir avec les autres, sans avoir à y réfléchir. La patiente parle d'un manque, et la psychiatrie a souvent décrit la psychose dans ces termes : un déficit, c'est-à-dire une fonction diminuée ou perdue. Mais elle interroge aussi ce manque, le décrit, cherche à le nommer. Faut-il alors comprendre la psychose comme un simple défaut, ou comme une autre manière d'être au monde ? Nous expliquerons d'abord cette citation, puis nous présenterons la lecture déficitaire et ses limites, avant de montrer que l'expérience psychotique est aussi une transformation du rapport à soi et une tentative de réponse.",
          "I. Ce qui frappe dans la citation, c'est le contraste entre « quelque chose de petit » et « sans quoi on ne peut pas vivre ». Ce qui manque n'est pas une capacité spectaculaire, comme la mémoire ou le langage. C'est l'arrière-plan discret de l'existence, que l'on ne remarque que lorsqu'il fait défaut. La patiente ajoute qu'elle était « simplement là, mais sans être présente ». Blankenburg y voit une perte de la familiarité et du sens commun : le monde quotidien cesse d'aller de soi, d'où la perplexité.",
          "Cette citation appartient à l'approche phénoménologique. Celle-ci cherche à décrire l'expérience vécue en première personne, en mettant de côté les présupposés. Jaspers, dans sa Psychopathologie générale (1913), avait déjà proposé d'isoler, de décrire et de classer les vécus. Minkowski (1927) parle, lui, d'une perte du contact vital avec la réalité. Dans cette perspective, la plainte de la patiente n'est pas une illustration : c'est le phénomène même qu'il faut comprendre.",
          "II. Pourtant, on peut être tenté de ranger cette plainte du côté du déficit. Kraepelin (1898) décrit une « démence précoce » marquée par une détérioration progressive ; son approche catégorielle est à la base des classifications actuelles. Dans le DSM-5, la schizophrénie est définie par des critères, dont les symptômes négatifs : émoussement affectif, pauvreté du discours, perte de volonté. Cette démarche a une fonction précise : elle permet aux cliniciens de s'accorder, et à la recherche de comparer des groupes. Elle prolonge le geste fondateur de Pinel : observer, nommer, comparer, classer.",
          "Mais elle décrit le patient de l'extérieur, en troisième personne. Elle dit ce que l'on n'observe plus, pas ce qui est vécu. Pour Henri Ey (1960), le diagnostic est une « rencontre », et l'on repère les symptômes moins pour les cataloguer que pour comprendre leur place dans la vie psychique du sujet. Canguilhem va plus loin dans Le Normal et le Pathologique (1943/1966) : le pathologique n'est pas l'absence de norme, mais la présence d'une autre norme. Le malade n'est pas quelqu'un à qui il manque des normes, il est devenu incapable d'en créer de nouvelles selon les situations. Cela éclaire la citation : la patiente a encore « besoin de l'appui dans les choses quotidiennes les plus simples ». Son existence s'est rétrécie, elle ne s'est pas vidée.",
          "III. Les travaux sur le sens de soi permettent de préciser ce qui est touché. Sass et Parnas (2003) distinguent le soi réflexif, celui de l'identité et du récit, et le soi minimal, ou ipséité : le sentiment tacite que mes perceptions et mes pensées sont bien les miennes. Dans la schizophrénie, c'est ce niveau tacite qui serait instable. Le sujet tente alors de compenser par un contrôle permanent, l'hyperréflexivité : il doit réfléchir à ce qui, pour les autres, se fait tout seul. La question même de la patiente, « que me manque-t-il vraiment ? », en est un exemple. Là où un regard extérieur verrait un retrait, il y a une activité intense. L'échelle EASE (Parnas et al., 2005) montre d'ailleurs que ces expériences peuvent être étudiées avec rigueur, même si l'on peut se demander si des items séparés rendent compte d'une expérience globale.",
          "La même question se pose pour le délire, dont la patiente ne parle pas ici, mais qui fait partie des critères de la schizophrénie. Dès le XIXe siècle, Griesinger (1845) y voit un processus et non un état figé : une douleur morale transforme le Moi, l'idée fixe en produit de nouvelles, et lorsque « l'orage mental » cesse, le délire apparaît comme une tentative de guérison. Freud (1911) reprend cette idée à propos de Schreber. Le délire n'est donc pas la preuve d'une pensée qui ferait défaut, il est une construction du sujet face à un monde qui s'est défait. Cette lecture a une limite : Falret et Magnan décrivent des évolutions chroniques, où le délire se fige ou s'appauvrit. Reconnaître une construction n'efface pas la souffrance.",
          "La psychose comporte donc bien un manque, celui de l'évidence qui soutient le quotidien. Mais ce manque est vécu, interrogé et compensé : le réduire à un déficit revient à ne le décrire que de l'extérieur. Canguilhem y reconnaît une autre norme, la phénoménologie un trouble du soi, Griesinger et Freud un travail de reconstruction.",
          "Cette réflexion pourrait se prolonger avec l'étude du langage. Dans L'Inconscient (1915), Freud remarque que, dans la schizophrénie, les mots sont traités comme des choses. Il y voit une tentative de rétablissement : le sujet, qui a perdu le lien aux choses, cherche à le retrouver en passant par les mots. Là encore, ce qui semble n'être qu'un désordre peut se comprendre comme un effort pour renouer avec le monde.",
        ],
        src: "CM1, CM2, CM3 · consignes d'examen du cours",
      }],
    }],
  },

  "cli-examen-2": {
    subject: "cli",
    title: "Examen blanc 2",
    kind: "Dissertation sur une question, avec un plan détaillé",
    duration: "2 h",
    parts: [{
      format: "written",
      questions: [{
        rule: ESSAY_RULE,
        q: "Observer et classer les troubles : est-ce suffisant pour comprendre la psychose ?",
        steps: "Appuie-toi sur les différentes approches vues en cours et donne tes références (auteur, œuvre, date).",
        expect: [
          "Les termes sont définis : observer, classer (nosographie, sémiologie), comprendre, psychose.",
          "La problématique distingue « décrire de l'extérieur » et « comprendre ce que vit le sujet ».",
          "Ce que le classement apporte : Pinel, Esquirol, Kraepelin, le DSM-5.",
          "Ce qu'il laisse de côté : le vécu (Jaspers, Minkowski, Blankenburg), la rencontre (Ey), le sens du délire (Griesinger, Freud).",
          "Une troisième partie qui articule les deux, au lieu de les opposer simplement : par exemple l'échelle EASE.",
          "Un avis nuancé, avec les limites de chaque approche.",
          "Chaque notion est définie quand elle sert, avec au moins l'auteur et la date, sans réciter tout le cours.",
          "Le style est universitaire : on argumente au lieu de paraphraser, sans avis personnel ni expression familière.",
        ],
        plan: [
          { title: "Introduction", points: ["Partir de Pinel : observer, nommer, comparer, classer", "Définir sémiologie, nosographie, comprendre", "Problématique : que saisit-on d'un sujet quand on a nommé son trouble ?"] },
          { title: "I. Observer et classer fonde la psychiatrie", points: ["A. Pinel et Esquirol : la folie devient un objet médical (manie, mélancolie, monomanie)", "B. De Kraepelin au DSM-5 : des catégories et des critères pour s'accorder entre cliniciens"] },
          { title: "II. Mais le classement reste extérieur au sujet", points: ["A. Une catégorie ne dit pas comment le trouble évolue ni ce qu'il cherche à faire : Griesinger, Falret, Lasègue, Magnan", "B. Elle laisse de côté le vécu : Jaspers, Minkowski, Blankenburg", "C. Elle peut figer le patient en objet : Ey et la « rencontre », Foucault et l'autorité du médecin"] },
          { title: "III. Décrire autrement pour comprendre", points: ["A. Donner un sens au délire : Freud et la tentative de guérison, l'histologie et l'anatomie (1916-1917)", "B. Étudier la subjectivité avec rigueur : l'échelle EASE (Parnas et al., 2005) et ses limites", "C. Canguilhem : partir du sujet malade et de ses normes"] },
          { title: "Conclusion", points: ["Classer est nécessaire mais ne suffit pas", "Ouverture possible : le transfert, ou le cas Schreber"] },
        ],
        src: "CM1, CM2, CM3 · consignes d'examen du cours",
      }],
    }],
  },

  "cli-examen-3": {
    subject: "cli",
    title: "Examen blanc 3",
    kind: "Dissertation sur une question, avec un plan détaillé",
    duration: "2 h",
    parts: [{
      format: "written",
      questions: [{
        rule: ESSAY_RULE,
        q: "La folie n'est-elle qu'un écart à la norme ?",
        steps: "Appuie-toi sur les différentes approches vues en cours et donne tes références (auteur, œuvre, date).",
        expect: [
          "Les termes sont définis : folie (un mot qui a une histoire), norme (moyenne, règle sociale ou norme de vie), écart.",
          "La problématique montre qu'il y a plusieurs sens de « norme », donc plusieurs réponses.",
          "La dimension sociale et historique : le Grand Renfermement (Foucault), l'aliénation, le traitement moral.",
          "Canguilhem est expliqué avec précision : normal ≠ moyen, normativité, le pathologique comme autre norme et comme souffrance (pathos).",
          "Le vécu du sujet a sa place : Blankenburg, Minkowski, ou la lettre de Schreber vue en TD.",
          "Les théories abandonnées sont critiquées : Morel et la dégénérescence, qui a nourri l'eugénisme.",
          "Chaque notion est définie quand elle sert, avec au moins l'auteur et la date, sans réciter tout le cours.",
          "Le style est universitaire : on argumente au lieu de paraphraser, sans avis personnel ni expression familière.",
        ],
        plan: [
          { title: "Introduction", points: ["Partir de Foucault : la folie, « l'extérieur liquide et ruisselant de la rocheuse raison »", "Les sens du mot norme : moyenne, règle sociale, norme de vie", "Problématique et plan"] },
          { title: "I. La folie a été pensée comme un écart", points: ["A. Un écart à l'ordre social et moral : le Grand Renfermement, le traitement moral de Pinel", "B. Un écart à un type parfait : Morel et la dégénérescence, théorie abandonnée et dangereuse", "C. Un écart à des critères : l'approche catégorielle du DSM-5"] },
          { title: "II. L'écart ne suffit pas à définir le pathologique", points: ["A. Normal ne veut pas dire moyen : Canguilhem (1943/1966)", "B. Le pathologique est une autre norme et une vie contrariée (pathos), pas un simple écart", "C. Ce qu'on juge fou dépend de l'époque : les trois paradigmes de Lantéri-Laura"] },
          { title: "III. La folie est une expérience qui a sa logique", points: ["A. Un rapport au monde transformé : Minkowski, Blankenburg", "B. Le délire construit une explication : Lasègue, Griesinger, la lettre de Schreber"] },
          { title: "Conclusion", points: ["L'écart se voit de l'extérieur ; la folie se comprend aussi à partir du sujet", "Ouverture possible : pour Freud, la psychose n'est pas un simple déficit"] },
        ],
        src: "CM1, TD1, CM2, CM3 · consignes d'examen du cours",
      }],
    }],
  },

  "soc-examen": {
    subject: "soc",
    title: "Examen blanc",
    kind: "12 questions de QCM et 2 questions à rédiger",
    duration: "1h30",
    note: "Le format n'est pas encore annoncé : QCM ou questions ouvertes. Cet examen blanc entraîne aux deux.",
    parts: [
      {
        format: "single",
        draw: 12,
        questions: [
          { q: "Pour Moscovici, tout acte de communication est à la fois…", options: ["un transfert d'information et l'établissement d'une relation", "un codage et un décodage", "une émission suivie d'une réception", "une persuasion et une résistance"], answer: 0, why: "C'est la formule « information + relation ». Émettre puis recevoir, c'est le schéma de Shannon et Weaver (1949).", src: "CM1" },
          { q: "Ce qui distingue Abric du schéma de Shannon et Weaver, c'est que…", options: ["le message passe par un seul canal", "les deux locuteurs sont émetteurs et récepteurs en même temps", "le récepteur reste passif", "seul le langage compte"], answer: 1, why: "Pour Abric, la communication est une interaction, une transaction où émission et réception sont simultanées, et qui produit une transformation.", src: "CM1" },
          { q: "Chez Austin (1970), accomplir une action en disant quelque chose, c'est l'acte…", options: ["locutoire", "perlocutoire", "illocutoire", "paraverbal"], answer: 2, why: "Locutoire : produire un énoncé qui a un sens. Perlocutoire : produire un effet sur celui qui écoute.", src: "CM1" },
          { q: "Lequel de ces éléments relève du paraverbal ?", options: ["une mimique", "la distance entre deux personnes", "le choix des mots", "le débit de la voix"], answer: 3, why: "Le paraverbal, c'est la voix : hauteur, intensité, timbre, débit, rythme.", src: "CM1" },
          { q: "Donner à une information un autre sens, pour qu'elle colle à ses attitudes, c'est…", options: ["l'interprétation défensive", "la scotomisation", "la négation de l'autorité de la source", "un mécanisme projectif"], answer: 0, why: "La scotomisation consiste à « oublier » l'information ; nier l'autorité de la source, à dévaloriser celui qui parle.", src: "CM1" },
          { q: "Prêter à l'autre une agressivité qu'il n'a pas, pour justifier son refus de communiquer, c'est…", options: ["un effet de statut", "un mécanisme projectif", "un style cognitif", "une résistance à la persuasion"], answer: 1, why: "Le mécanisme projectif consiste à prêter à l'autre ses propres sentiments.", src: "CM1" },
          { q: "Dans le modèle tripartite de l'attitude, « j'aime ce cours » correspond à la dimension…", options: ["cognitive", "comportementale", "affective", "normative"], answer: 2, why: "Cognitive : je pense. Affective : je ressens. Comportementale : je fais.", src: "chapitre 2" },
          { q: "Selon la théorie de la réponse cognitive (Greenwald, 1968), ce qui fait changer d'attitude, c'est surtout…", options: ["le nombre de répétitions du message", "la peur provoquée par le message", "la célébrité de la source", "les pensées que la personne produit face au message"], answer: 3, why: "Pensées favorables : changement. Pensées défavorables : résistance.", src: "chapitre 2" },
          { q: "Dans le modèle ELM, on emprunte la voie centrale quand on est…", options: ["motivé et capable de traiter le message", "distrait mais curieux", "peu impliqué par le sujet", "convaincu par la source"], answer: 0, why: "Il faut les deux conditions. S'il en manque une, on passe par la voie périphérique.", src: "chapitre 2" },
          { q: "Lequel est un indice périphérique ?", options: ["la solidité d'un argument", "la longueur du message", "la cohérence du raisonnement", "la précision des preuves"], answer: 1, why: "L'indice périphérique n'est pas dans l'argumentation : source, longueur, couleur du papier, débit de parole.", src: "chapitre 2" },
          { q: "Chez Petty, Cacioppo et Goldman (1981), quand l'implication est faible, ce qui change l'attitude, c'est…", options: ["la force des arguments", "le besoin de cognition", "la crédibilité de la source", "la peur ressentie"], answer: 2, why: "Implication faible : voie périphérique, la source compte. Implication forte : voie centrale, les arguments comptent.", src: "chapitre 2" },
          { q: "Dans l'expérience de Baker (1999), les personnes à faible besoin de cognition sont surtout persuadées par…", options: ["les statistiques", "les arguments détaillés", "les questions rhétoriques", "le dessin humoristique"], answer: 3, why: "À l'inverse, les personnes à fort besoin de cognition sont persuadées par les arguments.", src: "chapitre 2" },
          { q: "« On peut faire confiance aux avis des experts » est un exemple de…", options: ["traitement heuristique", "traitement systématique", "contrôle du danger", "réponse cognitive défavorable"], answer: 0, why: "Le traitement heuristique applique des règles simples ; le traitement systématique prend en compte toute l'information utile (Chaiken, 1987).", src: "CM3, première partie" },
          { q: "Dans le modèle de Witte (1992), le contrôle du danger…", options: ["consiste à nier sa peur", "mène à accepter le message et à se protéger", "apparaît quand on se sent incapable d'agir", "est un processus émotionnel"], answer: 1, why: "C'est un processus cognitif : on se sent capable de faire face. Nier sa peur, c'est le contrôle de la peur.", src: "TD1" },
          { q: "Que montrent Janis et Feshbach (1953) avec le brossage des dents ?", options: ["plus la peur est forte, plus on est persuadé", "la peur n'a aucun effet", "la peur faible persuade mieux que la peur forte", "seule la source compte"], answer: 2, why: "Une peur forte peut provoquer du rejet. Ces résultats n'ont pas été répliqués ensuite.", src: "TD1" },
          { q: "La menace perçue, chez Witte, réunit…", options: ["l'efficacité et l'auto-efficacité", "la source et le message", "la tension et la dissonance", "la vulnérabilité et la sévérité"], answer: 3, why: "Se sentir vulnérable et trouver la menace sévère. L'efficacité perçue est l'autre versant du modèle.", src: "TD1" },
        ],
      },
      {
        format: "written",
        draw: 2,
        questions: [
          {
            rule: OPEN_RULE,
            q: "Montre comment on passe d'une conception de la communication comme transmission à une conception de la communication comme interaction.",
            expect: [
              "Le schéma de Shannon et Weaver (1949) : un émetteur envoie un message à un récepteur.",
              "Moscovici : information + relation.",
              "Abric : une interaction entre deux locuteurs, en même temps émetteurs et récepteurs, qui produit une transformation.",
              "Au moins un facteur qui joue sur la communication : statut, représentations, contexte, mécanismes de défense.",
              "Un exemple concret, et une phrase de conclusion.",
            ],
            model: [
              "Dans le schéma élémentaire de Shannon et Weaver (1949), communiquer consiste à transmettre : un émetteur envoie un message, un récepteur le reçoit. La communication y est linéaire, et chacun a un rôle fixe.",
              "La psychologie sociale élargit cette vision. Pour Moscovici, tout acte de communication est à la fois un transfert d'information et l'établissement d'une relation. Abric va plus loin : la communication est une interaction qui produit une transformation. Il n'y a plus un émetteur et un récepteur, mais deux locuteurs qui émettent et reçoivent en même temps, dans une influence réciproque.",
              "Prenons un entretien entre un médecin et son patient. Pendant que le médecin explique un traitement, le patient hoche la tête, fronce les sourcils ou se tait. Ces signes sont déjà des messages, qui amènent le médecin à reformuler. Le statut de chacun, l'image qu'il se fait de l'autre et le lieu de l'échange orientent aussi ce qui est dit et compris. On comprend alors la formule « on ne peut pas ne pas communiquer » : même un silence agit sur l'autre. Communiquer n'est donc pas seulement transmettre une information, c'est entrer dans une relation où chacun influence l'autre.",
            ],
            src: "CM1",
          },
          {
            rule: OPEN_RULE,
            q: "Pourquoi un même message peut-il convaincre une personne et pas une autre ? Réponds à l'aide du modèle ELM et d'une expérience du cours.",
            expect: [
              "Persuasion et attitude sont définies.",
              "L'ELM est attribué à Petty et Cacioppo (1986), avec ses deux conditions : être motivé et être capable.",
              "Voie centrale : examen des arguments, changement durable.",
              "Voie périphérique : indices comme la source ou la longueur du message.",
              "Une expérience décrite avec ses variables et son résultat : Petty, Cacioppo et Goldman (1981) ou Baker (1999).",
              "La conclusion répond au « pourquoi ».",
            ],
            model: [
              "La persuasion est un changement des croyances et des attitudes après une exposition à une communication (Petty et Cacioppo, 1986). L'attitude est la tendance à évaluer un objet de façon plus ou moins favorable (Eagly et Chaiken, 1993). Or un même message ne produit pas le même changement chez tous, car il n'est pas traité de la même façon.",
              "Selon le modèle ELM (Petty et Cacioppo, 1986), une personne motivée et capable emprunte la voie centrale : elle examine les arguments. S'ils sont forts, son attitude change durablement ; s'ils sont faibles, elle résiste. Une personne peu impliquée, ou distraite, emprunte la voie périphérique : elle se fie à des indices extérieurs à l'argumentation, comme la crédibilité de la source ou la longueur du texte.",
              "Petty, Cacioppo et Goldman (1981) le montrent avec un message sur la sélection à l'université. Ils font varier l'implication (la sélection aurait lieu dès la rentrée ou dans 5 ans), la crédibilité de la source et la force des arguments. Quand l'implication est forte, c'est la qualité des arguments qui compte. Quand elle est faible, c'est la source.",
              "Un message convainc donc selon la rencontre entre ce qu'il contient et la façon dont la personne le traite. Pour persuader un public peu concerné, une source crédible peut suffire sur le moment, mais un changement durable demande de le rendre motivé et capable d'examiner les arguments.",
            ],
            src: "chapitre 2",
          },
          {
            rule: OPEN_RULE,
            q: "On te demande ton avis sur une campagne de prévention qui ne montre que des images choquantes. Que réponds-tu, à partir des travaux sur l'appel à la peur ?",
            expect: [
              "L'appel à la peur est défini (Witte, 1992).",
              "Le risque d'une peur seule : déni, évitement, rejet du message.",
              "Le modèle de Witte : menace perçue et efficacité perçue.",
              "La différence entre contrôle du danger et contrôle de la peur.",
              "Un appui sur une expérience : Witte (1994) ou Janis et Feshbach (1953).",
              "Une recommandation concrète pour améliorer la campagne.",
            ],
            model: [
              "L'appel à la peur est une stratégie persuasive qui cherche à effrayer pour faire changer les attitudes et adopter les comportements recommandés (Witte, 1992). Une campagne qui ne montre que des images choquantes repose sur cette seule idée : plus on a peur, plus on change. Les recherches invitent à la prudence.",
              "Janis et Feshbach (1953), sur le brossage des dents, trouvaient déjà qu'une peur forte persuadait moins qu'une peur faible, même si ce résultat n'a pas été répliqué. Le modèle de Witte permet de comprendre pourquoi la peur peut échouer. Face au message, la personne évalue la menace (suis-je vulnérable, est-ce grave ?) et l'efficacité (la solution marche-t-elle, suis-je capable de l'appliquer ?). Si elle se sent capable, elle contrôle le danger : elle se protège. Si elle se sent plus menacée que capable, elle contrôle seulement sa peur, par le déni ou l'évitement, et rejette le message.",
              "Dans son expérience de 1994 sur l'usage du préservatif, les meilleurs résultats apparaissent quand la menace et l'efficacité sont toutes les deux fortes.",
              "Je conseillerais donc de garder une menace claire, mais d'y ajouter une recommandation précise et réalisable : un geste simple, un numéro à appeler, un exemple de personne qui y est arrivée. Il faudrait aussi tester la campagne auprès du public visé, car elle fonctionne moins bien chez les personnes déjà très exposées, comme les gros fumeurs.",
            ],
            src: "TD1",
          },
        ],
      },
    ],
  },

  "ppo-examen-1": {
    subject: "ppo",
    title: "Examen blanc 1",
    kind: "Question longue sur un cas, avec une réponse rédigée",
    duration: "1h30",
    parts: [{
      format: "written",
      questions: [{
        rule: CASE_RULE,
        context: [
          "Tu es psychologue social·e du travail. La directrice d'une entreprise de logistique de 180 salariés te contacte. Depuis un an, les arrêts maladie augmentent dans l'équipe de nuit. Elle te demande « une formation à la gestion du stress » pour cette équipe et souhaite que tu lui indiques ensuite « les salariés les plus fragiles ».",
          "Pendant ta première visite, les responsables expliquent que « les jeunes ne tiennent plus le rythme ». Un préparateur de commandes te confie, à la pause, que son chef l'humilie devant les autres. Il te demande de n'en parler à personne.",
        ],
        q: CASE_QUESTION,
        expect: [
          "La demande est analysée avant toute réponse : qui demande, pourquoi, quelle attente, est-ce le vrai problème ?",
          "Le refus de donner des noms est justifié : secret professionnel (principe 2, article 7), consentement (article 9), usage des écrits par des tiers (principe 3).",
          "La confidence est traitée avec discernement : article 17, secret, conseil auprès de pairs, orientation possible.",
          "La posture est interrogée : réflexivité, autonomie face au donneur d'ordre (principe 5), regard critique sur le discours des responsables.",
          "Des notions de psychologie sociale éclairent le cas : attributions causales, identité sociale, niveaux d'analyse de Doise.",
          "Une démarche complète : diagnostic psychosocial, méthodes croisées, restitution, proposition, évaluation.",
          "Les limites des méthodes sont citées : désirabilité sociale, anonymat dans une petite équipe.",
          "Une réponse rédigée et organisée, pas une liste d'articles.",
        ],
        plan: [
          { title: "Introduction", points: ["Résumer la situation en une phrase", "Dire où est la tension : une demande individuelle pour un problème peut-être collectif"] },
          { title: "I. Les questionnements que la situation soulève", points: ["A. Une demande à analyser : formation au stress ou conditions de travail ?", "B. Des enjeux éthiques : les « fragiles », la confidence", "C. Une posture à tenir entre direction, responsables et salariés"] },
          { title: "II. La démarche proposée", points: ["A. Clarifier la demande et fixer le cadre", "B. Établir un diagnostic psychosocial : observation, entretiens, questionnaire, données", "C. Restituer, intervenir, évaluer"] },
          { title: "Conclusion", points: ["Passer de « qui est fragile ? » à « qu'est-ce qui fragilise ? »"] },
        ],
        model: [
          "Une directrice demande une formation à la gestion du stress pour son équipe de nuit, et la liste des salariés les plus fragiles. Derrière cette demande, plusieurs éléments font penser que le problème n'est pas seulement individuel : les arrêts augmentent, les responsables accusent « les jeunes », et un salarié décrit des humiliations. Je présenterai d'abord les questionnements professionnels que cette situation suscite, puis la démarche que je proposerais.",
          "Le premier questionnement porte sur la demande elle-même. Le psychologue ne répond pas à une demande telle qu'elle est formulée : il cherche qui la porte, pourquoi, et si elle correspond au vrai problème. Ici, la direction a déjà choisi la cause (les salariés gèrent mal leur stress) et la solution (une formation). Les responsables font de même lorsqu'ils disent que « les jeunes ne tiennent plus le rythme » : c'est une attribution interne, qui explique un comportement par la personne et laisse de côté la situation, comme le rythme, les horaires ou le management. Reprendre ce discours sans l'interroger reviendrait à le valider.",
          "Le deuxième questionnement est éthique. Donner les noms des salariés « fragiles » serait contraire au Code de déontologie (2021). Le psychologue est tenu au secret professionnel, qui couvre ce qu'on lui confie comme ce qu'il voit, entend ou comprend (article 7), et il recherche le consentement libre et éclairé des personnes (article 9). Le principe 3 lui demande aussi d'envisager l'usage que des tiers pourraient faire de ses écrits : une telle liste pourrait servir à écarter des salariés. Ses conclusions doivent enfin rester contextualisées et non réductrices (article 22).",
          "La confidence du préparateur pose un problème différent. Il demande le silence, mais il décrit une atteinte possible à son intégrité psychique. L'article 17 ne donne pas de réponse automatique : il demande d'évaluer avec discernement la conduite à tenir, dans le respect du secret et de la loi, et permet de prendre conseil auprès de collègues expérimentés. Je ne rapporterais donc pas ses propos à la direction. Je lui proposerais un échange dans un lieu confidentiel, pour évaluer sa situation et l'informer des personnes qu'il peut solliciter, comme le médecin du travail ou les représentants du personnel.",
          "Le troisième questionnement concerne ma posture. Je suis sollicité·e par la direction, mais je travaille avec des salariés qui peuvent me percevoir comme son envoyé·e. La réflexivité consiste à me demander d'où je parle, quels sont mes a priori et quel effet produit ma présence. Le principe 5 rappelle que le psychologue est responsable du choix de ses méthodes et défend son autonomie auprès de ses donneurs d'ordre.",
          "Ma démarche commencerait par un nouvel entretien avec la directrice. J'y expliquerais pourquoi je ne transmettrai aucun nom, et je proposerais de reformuler l'objectif : comprendre ce qui, dans le travail de nuit, favorise les arrêts. Nous fixerions par écrit les objectifs, les étapes, la confidentialité et la forme de la restitution. Les salariés recevraient la même information, pour rendre explicite ce qui reste souvent implicite.",
          "Je réaliserais ensuite un diagnostic psychosocial, c'est-à-dire l'analyse d'une situation et non de personnes. J'observerais le travail de nuit en tenant un carnet de terrain. Je mènerais des entretiens volontaires avec des salariés et des responsables, puis je proposerais un questionnaire anonyme à l'ensemble des équipes, pour comparer la nuit et le jour. J'analyserais aussi les données collectives sur les arrêts. Croiser ces méthodes est nécessaire, car la désirabilité sociale peut conduire les salariés à minimiser leurs difficultés et les responsables à présenter une image favorable. Dans une petite équipe, je veillerais à ce qu'aucun résultat ne permette d'identifier quelqu'un.",
          "Pour l'analyse, les quatre niveaux de Doise (1982) évitent de tout ramener à l'individu : le vécu du stress (intra-individuel), les relations dans l'équipe (interindividuel), les rapports entre chefs et préparateurs ou entre jeunes et anciens (positionnel), et la croyance selon laquelle il faudrait « tenir » (idéologique).",
          "Je présenterais enfin des résultats collectifs à la direction et aux salariés. Selon le diagnostic, l'intervention pourrait porter sur l'organisation des horaires, la formation des responsables ou des temps d'échange sur le travail. Une formation au stress pourrait compléter ces actions, pas les remplacer. Dans l'esprit de la recherche-action de Lewin, il faudrait évaluer les effets quelques mois plus tard, sur les arrêts mais aussi sur le vécu des équipes, et ajuster.",
          "La demande initiale était : « qui est fragile ? ». Le rôle du psychologue social est de la transformer en une autre question : « qu'est-ce qui, dans cette situation, fragilise ? ». C'est à cette condition qu'il peut aider l'organisation tout en respectant les personnes.",
        ],
        src: "CM1, CM2, CM3 · Code de déontologie (2021)",
      }],
    }],
  },

  "ppo-examen-2": {
    subject: "ppo",
    title: "Examen blanc 2",
    kind: "Question longue sur un cas, avec un plan détaillé",
    duration: "1h30",
    parts: [{
      format: "written",
      questions: [{
        rule: CASE_RULE,
        context: [
          "Tu es en stage auprès de la psychologue d'un centre de santé. L'équipe propose des ateliers gratuits aux patients diabétiques du quartier, mais peu de gens viennent. En réunion, tu entends que « ces patients ne sont pas motivés » et que « dans leur culture, on ne fait pas de prévention ».",
          "Le médecin coordinateur te demande de faire passer un questionnaire en salle d'attente « pour montrer que le problème vient d'eux ». Il voudrait que les patients y mettent leur nom, pour pouvoir rappeler ceux qui ne viennent pas.",
        ],
        q: CASE_QUESTION,
        expect: [
          "La demande est analysée : le médecin a déjà la réponse, le questionnaire servirait à la confirmer.",
          "Le discours de l'équipe est interrogé, pas repris : attribution interne, stéréotypes, représentations sociales.",
          "Le recueil nominatif pose problème : confidentialité, consentement libre et éclairé, liberté de refuser sans conséquence sur les soins.",
          "La place de stagiaire est claire : en parler à la psychologue qui encadre, ne pas s'engager seul·e (article 41, principe 4).",
          "La réflexivité : mes propres a priori sur le quartier, la maladie, la « bonne » santé.",
          "Une démarche qui donne la parole aux patients, présents et absents des ateliers.",
          "Plusieurs méthodes croisées, avec leurs limites : désirabilité sociale, barrière de la langue écrite.",
          "Une restitution à l'équipe et une évaluation des changements.",
        ],
        plan: [
          { title: "Introduction", points: ["La situation : des ateliers peu suivis, une explication toute faite", "La tension : on demande une preuve, pas une compréhension"] },
          { title: "I. Les questionnements que la situation soulève", points: ["A. La demande : qui demande, pour quoi faire ? Chercher à « montrer que » n'est pas chercher à comprendre", "B. Le regard sur les patients : attributions causales, stéréotypes, représentations sociales de la maladie et des soignants", "C. L'éthique : anonymat, consentement (article 9), droits des participants si l'on parle de recherche (articles 46 et 48)", "D. Ma posture de stagiaire : réflexivité, limites de mes compétences, rôle de l'encadrante"] },
          { title: "II. La démarche proposée", points: ["A. En parler à la psychologue, puis reformuler la question avec l'équipe : qu'est-ce qui facilite ou freine la venue ?", "B. Observer l'accueil et les ateliers, avec un carnet de terrain", "C. Mener des entretiens avec des patients qui viennent et d'autres qui ne viennent pas, et avec des soignants", "D. Proposer ensuite un questionnaire anonyme et facultatif, construit à partir des entretiens", "E. Analyser avec les niveaux de Doise et le regard ternaire de Moscovici : patient, soignant, maladie"] },
          { title: "III. Restituer et évaluer", points: ["A. Présenter des résultats collectifs, sans désigner de coupables", "B. Construire des changements avec les patients : horaires, lieu, contenu", "C. Évaluer les effets : participation, ressenti, adaptation des pratiques"] },
          { title: "Conclusion", points: ["Passer de « pourquoi ne viennent-ils pas ? » à « à quelles conditions pourraient-ils venir ? »"] },
        ],
        src: "CM1, CM2, CM3 · Code de déontologie (2021)",
      }],
    }],
  },

  neu: {
    subject: "neu",
    title: "Examen blanc",
    kind: "30 questions de QCM, points négatifs",
    duration: "1h30",
  },

  "mep-examen": {
    subject: "mep",
    title: "Examen blanc",
    kind: "40 vrai/faux et 1 question rédigée",
    duration: "2 h",
    parts: [
      { format: "truefalse", from: ["mep-a", "mep-b", "mep-c", "mep-d"], draw: 40 },
      { format: "written", from: ["mep-redac"], draw: 1 },
    ],
  },

  sta: {
    subject: "sta",
    title: "Examen blanc",
    kind: "30 questions de QCM, une seule réponse juste",
    duration: "1 h",
  },

  "ang-blanc": {
    subject: "ang",
    title: "Examen blanc",
    kind: "30 questions de QCM sur un texte et sur les cours",
    duration: "1 h",
  },
};
