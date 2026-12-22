// Mock exams, one per real exam, in the order of the exam calendar. Subjects,
// cases and model answers are written for this app from the course content, on the
// model of the latest past paper when there is one.
//
// An entry without `parts` opens the quiz of the same id, or the subject's full quiz.
// A part draws `draw` questions from its own `questions`, or from the sessions
// named in `from`.

import { CASE_QUESTION, ESSAY_TASK, essaySubject } from "./quizzes.js";

const ESSAY_RULE = "Dissertation en 2 h, sur papier, sans notes : environ 30 min pour l'analyse et le plan, 1h20 pour rédiger, 10 min pour relire.";
const CASE_RULE = "Une seule réponse longue, en 1h30, sur papier, sans document : environ 20 min pour analyser le cas, 1 h pour rédiger, 10 min pour relire.";

export const EXAMS = {
  "cli-examen-1": {
    subject: "cli",
    title: "Examen blanc 1",
    kind: "Dissertation sur une citation du CM3, avec une copie rédigée",
    duration: "2 h",
    parts: [{
      format: "written",
      questions: [{
        rule: ESSAY_RULE,
        context: [
          "« Anne, elle, ne peut pas faire autrement que se questionner à son propos et souffre de cet effort conscient, réalisant une forme d'aliénation schizophrénique par excès de réflexivité. Alors qu'elle devrait plutôt agir sans se questionner autant, Anne éprouve un épuisement à être, ce que Blankenburg appelle asthénie transcendantale. Considérées de façon isolée, ces plaintes semblent banales, peu spécifiques. Mais comprises dans leur globalité, elles reflètent un trait essentiel de l'expérience schizophrénique. »",
          "« À son propos » renvoie au monde quotidien, que la phrase précédente dit d'habitude évident pour nous.",
          "CERMOLACCE, M., MARTIN, B., NAUDIN, J. (2016). Approche phénoménologique en psychiatrie. EMC Psychiatrie, 37-080-A-30, p. 3.",
        ],
        q: essaySubject("l'approche phénoménologique", "une approche aliéniste étudiée en cours (Griesinger, Falret ou Kraepelin)"),
        steps: ESSAY_TASK,
        expect: {
          pass: [
            "L'introduction situe la citation dans son texte, une lecture obligatoire : l'article de Cermolacce, Martin et Naudin (2016), qui présente Blankenburg et sa patiente Anne (La perte de l'évidence naturelle, 1971).",
            "La problématique naît des mots de la citation, par exemple : si Anne souffre d'un excès de réflexion, peut-on encore décrire la schizophrénie comme un manque ? Le plan annoncé y répond.",
            "Les trois idées de la citation sont dans l'argumentation : un excès de réflexivité, vécu comme un effort ; un épuisement à être (l'asthénie transcendantale) ; des plaintes banales une par une, mais qui prennent sens dans leur globalité.",
            "Les notions sont définies à chaque usage, avec au moins l'auteur et la date : évidence naturelle et sens commun (Blankenburg, 1971), hyperréflexivité et soi minimal (Sass et Parnas, 2003), contact vital (Minkowski).",
            "La lecture déficitaire est présentée puis discutée : les symptômes négatifs, les critères du DSM-5. « Négatif » ne veut pas dire déficit.",
            "Le propos porte sur la schizophrénie, comme la citation, et pas sur la psychose en général.",
            "Le style est universitaire : on argumente au lieu de paraphraser ou d'énumérer, sans avis personnel ni expression familière.",
            "La conclusion fait la synthèse et répond à la problématique, puis propose une ouverture développée en quelques phrases.",
          ],
          more: [
            "La « spécificité du non-spécifique » : ce n'est pas un signe isolé qui compte, mais une figure d'ensemble. Le lien est fait avec l'approche typologique et le trouble générateur de Minkowski.",
            "La comparaison du texte avec l'épochè : le philosophe suspend l'évidence volontairement, la personne schizophrène lutte pour garder ce qui lui reste de familier.",
            "L'EASE (Parnas et al., 2005) : on peut étudier ces expériences avec méthode, mais des items séparés risquent de perdre la globalité dont parle la citation.",
            "Canguilhem : le pathologique est une autre norme, plus étroite, pas une absence de norme.",
          ],
        },
        errors: [
          "Dire qu'Anne « pense trop » : le problème est de ne pas pouvoir ne pas y penser, dans des moments qui ne le demandent pas.",
          "Confondre l'asthénie transcendantale avec une simple fatigue ou une dépression.",
          "Confondre le trouble du soi minimal avec une mauvaise image de soi.",
          "Réciter le CM3 auteur par auteur sans partir des mots de la citation.",
          "Une problématique sans rapport direct avec la citation.",
          "Une ouverture réduite au nom d'un auteur en une ou deux lignes.",
        ],
        plan: [
          { title: "Introduction", points: ["Situer : l'article de Cermolacce et al. (2016), Blankenburg et sa patiente Anne", "Définir évidence naturelle, réflexivité, schizophrénie", "Problématique : un excès de réflexion peut-il être un manque ? Annonce du plan"] },
          { title: "I. Un effort là où les autres n'en font pas", points: ["A. Ce qui va de soi ne va plus de soi : l'évidence naturelle (Blankenburg, 1971)", "B. S'interroger sans pouvoir s'arrêter : l'hyperréflexivité et l'épuisement à être"] },
          { title: "II. Un regard extérieur n'y verrait qu'un déficit", points: ["A. Classer par critères : Kraepelin (1898), le DSM-5, les symptômes négatifs", "B. Des plaintes « banales » prises une par une : ce que la liste de signes laisse échapper"] },
          { title: "III. Comprendre l'expérience dans sa globalité", points: ["A. Un trouble du soi minimal, que l'hyperréflexivité compense (Sass et Parnas, 2003)", "B. Une figure d'ensemble plutôt qu'une somme de signes : Minkowski, l'EASE et ses limites"] },
          { title: "Conclusion", points: ["Synthèse : la perte de l'évidence n'est pas un vide, c'est un travail épuisant", "Ouverture mesurée : Griesinger (1845) et le délire comme tentative de guérison"] },
        ],
        model: [
          "Dans leur article « Approche phénoménologique en psychiatrie » (2016), Cermolacce, Martin et Naudin présentent le travail de Blankenburg à partir d'une de ses patientes, Anne. Celle-ci dit avoir perdu l'évidence naturelle, c'est-à-dire ce qui, au quotidien, va de soi : comprendre une situation, savoir comment se tenir avec les autres, sans y réfléchir. La citation en décrit l'envers : privée de cette évidence, Anne « ne peut pas faire autrement que se questionner » et s'épuise dans cet effort. La schizophrénie, psychose chronique marquée par une désorganisation, est pourtant souvent décrite par ce qui manque au patient. Comment comprendre qu'un excès de réflexion soit au cœur d'un trouble que l'on définit par des déficits ? Nous expliquerons d'abord l'effort dont parle la citation. Nous verrons ensuite pourquoi un regard extérieur risque de n'y voir qu'un manque. Nous montrerons enfin que ces plaintes ne prennent sens que dans une expérience globale, celle d'un trouble du soi.",
          "I. La citation oppose deux façons d'être au monde. D'ordinaire, nous agissons sans nous interroger sur ce qui nous entoure. Anne, elle, doit y réfléchir. Blankenburg (1971) nomme perte de l'évidence naturelle cette disparition d'un arrière-plan que l'on ne remarque que lorsqu'il fait défaut. Il la relie au sens commun, cette capacité de comprendre le monde, les autres et soi-même de façon immédiate. Anne le dit avec ses mots : il lui manque « quelque chose de petit, mais sans quoi on ne peut pas vivre ». Ce qui est touché n'est ni la mémoire ni l'intelligence, mais la familiarité du quotidien.",
          "Cette perte n'est pas vécue passivement. Le texte parle d'un « effort conscient » et d'un « excès de réflexivité ». On peut le rapprocher de l'hyperréflexivité, la tendance à s'observer et à s'interroger sur ce qui devrait aller de soi. Le problème n'est pas d'avoir des pensées profondes, mais de ne pas pouvoir ne pas les avoir, au moment d'accomplir un geste simple. De là vient l'« épuisement à être », que Blankenburg appelle asthénie transcendantale : la personne doit reconstruire sans cesse, par la pensée, ce qui est donné aux autres. Les auteurs soulignent un paradoxe : le philosophe suspend volontairement ses évidences pour les examiner, alors que la personne schizophrène lutte pour préserver ce qu'il lui reste de familier.",
          "II. Vu de l'extérieur, le même tableau peut pourtant se lire comme un déficit. Kraepelin (1898) décrit une « démence précoce » marquée par une détérioration progressive, et son approche catégorielle est à la base des classifications actuelles. Le DSM-5 retient parmi ses critères les symptômes négatifs, c'est-à-dire des manifestations en moins par rapport à l'expérience habituelle : émotions peu exprimées, manque d'élan. Un clinicien pourrait y ranger le retrait et la fatigue d'Anne. Cette démarche a son utilité : elle permet aux cliniciens de s'accorder, et à la recherche de comparer des groupes.",
          "Elle a aussi une limite, que la citation désigne avec précision : « considérées de façon isolée, ces plaintes semblent banales, peu spécifiques ». Prises une à une, elles feraient penser à de l'angoisse ou à une dépression. Une liste de signes indépendants, qui ont tous le même poids, laisse donc échapper l'essentiel. Elle décrit en troisième personne ce que l'on n'observe plus, sans dire ce que la personne vit. Le terme « négatif » devient alors trompeur : là où l'observateur note une absence, Anne fournit un effort considérable. Canguilhem (1943/1966) aide à le formuler : le pathologique n'est pas l'absence de norme, mais une autre norme, plus étroite. La vie d'Anne est rétrécie, elle n'est pas vide.",
          "III. Il faut donc comprendre ces plaintes « dans leur globalité ». Sass et Parnas (2003) proposent de situer le trouble au niveau du soi minimal, ou ipséité : le sentiment tacite que mes perceptions, mes gestes et mes pensées sont bien les miens. Ce niveau se distingue du soi réflexif, celui de l'identité et de l'image de soi. Dans la schizophrénie, c'est le premier qui serait instable, et l'hyperréflexivité viendrait compenser cette instabilité par un contrôle permanent. L'excès de réflexion et la perte de l'évidence ne s'opposent plus : ce sont les deux faces d'une même transformation.",
          "Cette idée d'une figure d'ensemble se trouve déjà chez Minkowski. Pour lui, les symptômes renvoient à un trouble générateur, la perte du contact vital avec la réalité, qui modifie la personnalité entière. Blankenburg parle de son côté d'une « spécificité du non-spécifique » : des plaintes ordinaires dessinent, ensemble, une expérience qui ne l'est pas. L'échelle EASE (Parnas et al., 2005) montre que ces vécus peuvent être explorés avec méthode, dans un entretien semi-structuré de cinq domaines. Mais elle soulève une difficulté : en découpant l'expérience en 57 items, ne risque-t-on pas de perdre la globalité que défend la citation ? La rigueur demande ici de tenir ensemble la précision des signes et le sens de l'ensemble.",
          "La citation permet donc de déplacer le regard porté sur la schizophrénie. Anne n'est pas définie par ce qui lui manque, mais par le travail épuisant qu'elle fournit pour habiter un monde qui ne va plus de soi. Une lecture par critères reste utile pour s'accorder sur un diagnostic. Elle ne suffit pas à comprendre une expérience dont les signes, isolés, paraissent banals.",
          "Cette réflexion pourrait se prolonger du côté des aliénistes. Dès 1845, Griesinger décrit le délire comme un processus : une douleur morale transforme le Moi, une idée fixe en produit d'autres, et l'angoisse s'apaise. Le délire peut alors se lire comme une tentative de guérison. Anne ne délire pas dans ce passage, et les deux expériences ne se confondent pas. Mais, dans les deux cas, ce que l'on prend pour un simple désordre est aussi une façon de répondre à un monde devenu étranger.",
        ],
        src: "CM3 · Cermolacce, Martin et Naudin (2016), lecture obligatoire · sur le modèle du sujet et des lignes de correction 2025-2026",
      }],
    }],
  },

  "cli-examen-2": {
    subject: "cli",
    title: "Examen blanc 2",
    kind: "Dissertation sur une citation du CM1, avec un plan détaillé",
    duration: "2 h",
    parts: [{
      format: "written",
      questions: [{
        rule: ESSAY_RULE,
        context: [
          "« La séméiologie psychiatrique représente cette part de l'examen psychiatrique qui renvoie à un savoir ; elle lui tient donc lieu de connaissance objective, en l'absence de données issues d'examens paracliniques. Bien qu'empreinte de la subjectivité des deux protagonistes de la relation médecin-malade, elle fait l'objet d'un certain consensus […]. »",
          "KAPSAMBELIS, V. (2012). « Séméiologie psychiatrique ». Dans Manuel de psychiatrie clinique et psychopathologique de l'adulte. Paris, PUF, p. 41.",
        ],
        q: essaySubject("les approches sémiologique et aliéniste", "une approche phénoménologique étudiée en cours (Jaspers, Minkowski ou Blankenburg)"),
        steps: ESSAY_TASK,
        expect: {
          pass: [
            "L'introduction situe la citation dans son texte, une lecture obligatoire : le chapitre de Kapsambelis (2012) sur la séméiologie, l'étude des signes des troubles mentaux.",
            "La problématique naît des mots de la citation, par exemple : comment un savoir marqué par la subjectivité peut-il tenir lieu de connaissance objective ? Le plan annoncé y répond.",
            "Les trois idées de la citation sont dans l'argumentation : la sémiologie est un savoir ; elle remplace les examens que la psychiatrie n'a pas (« paracliniques » : prise de sang, imagerie) ; elle porte la subjectivité du médecin et du malade, mais obtient un consensus.",
            "Les notions sont définies à chaque usage, avec au moins l'auteur et la date : signe, symptôme, syndrome, sémiologie, nosologie.",
            "L'histoire de ce savoir est mobilisée pour argumenter : Pinel (observer, nommer, comparer, classer), Esquirol, Falret, Kraepelin.",
            "Le lien est fait avec la psychose : par exemple le délire, décrit par ses thèmes, ses mécanismes et sa systématisation.",
            "Le style est universitaire : on argumente au lieu de paraphraser ou d'énumérer, sans avis personnel ni expression familière.",
            "Le plan prévoit une conclusion qui fait la synthèse, et une ouverture développée en quelques phrases, pas un simple nom d'auteur.",
          ],
          more: [
            "La « valeur de reconnaissance » (Lantéri-Laura, cité par Kapsambelis) : pour le patient, sa souffrance a des mots.",
            "Ey (1960) : l'examen est une « rencontre », et l'on repère les symptômes pour comprendre leur place dans la vie du sujet plus que pour les cataloguer.",
            "Bercherie (2004) : ce savoir s'organise sur l'indice de non-compréhension de l'observateur, donc son regard fait partie du résultat.",
            "La comparaison de Kapsambelis avec le solfège : indispensable pour lire la partition, insuffisant pour l'interpréter.",
          ],
        },
        errors: [
          "Lire « tient lieu de connaissance objective » comme « est objective » : la citation dit qu'elle la remplace, faute d'examens.",
          "Opposer objectif et subjectif comme deux camps, alors que la citation les tient ensemble.",
          "Confondre signe (observé par le clinicien) et symptôme (décrit par le patient), ou sémiologie et nosologie.",
          "Dérouler les aliénistes dans l'ordre chronologique sans les relier à la citation.",
          "Une problématique sans rapport direct avec la citation.",
          "Une ouverture réduite au nom d'un auteur en une ou deux lignes.",
        ],
        plan: [
          { title: "Introduction", points: ["Situer : Kapsambelis (2012), la sémiologie dans l'examen psychiatrique", "Définir sémiologie, signe, symptôme, objectif", "Problématique : un savoir né de deux subjectivités peut-il être fiable ? Annonce du plan"] },
          { title: "I. Un savoir construit pour s'accorder", points: ["A. Observer, nommer, comparer, classer : Pinel, puis Esquirol et la monomanie", "B. Falret et Kraepelin (1898) : suivre l'évolution pour distinguer les maladies ; le consensus actuel (DSM-5)"] },
          { title: "II. Un savoir qui porte la trace de ceux qui le font", points: ["A. Le regard du médecin : l'indice de non-compréhension (Bercherie, 2004)", "B. La parole du malade : une expérience, et une valeur de reconnaissance (Lantéri-Laura)"] },
          { title: "III. Du catalogue à la rencontre", points: ["A. Comprendre la place du symptôme dans la vie du sujet : Ey (1960), l'exemple du délire", "B. Le solfège ne fait pas la musique : ce que la sémiologie permet, et ce qu'elle ne dit pas"] },
          { title: "Conclusion", points: ["Synthèse : un accord entre cliniciens, pas une mesure indépendante d'eux", "Ouverture mesurée : Minkowski ou Blankenburg, décrire le vécu en première personne (CM3)"] },
        ],
        modelTitle: "Un exemple d'introduction",
        model: [
          "En médecine, une prise de sang ou une radiographie peut confirmer ce que l'examen laisse supposer. En psychiatrie, ces preuves manquent. Dans le chapitre « Séméiologie psychiatrique » du Manuel de psychiatrie clinique et psychopathologique de l'adulte (2012), Kapsambelis montre ce qui en prend la place : la séméiologie, c'est-à-dire l'étude des signes par lesquels un trouble se manifeste. Elle « tient lieu de connaissance objective », mais elle reste « empreinte de la subjectivité des deux protagonistes de la relation médecin-malade ». Le signe est relevé par un clinicien, le symptôme est raconté par un patient. La citation ne tranche pas entre objectif et subjectif : elle décrit un savoir qui repose sur un accord, un « consensus ».",
          "Comment un savoir né de la rencontre de deux subjectivités peut-il servir de connaissance objective des psychoses, et que laisse-t-il de côté ? Nous verrons d'abord que les aliénistes ont construit ce savoir pour pouvoir s'accorder sur ce qu'ils observaient. Nous montrerons ensuite qu'il garde la trace du regard du médecin et de la parole du malade. Nous verrons enfin qu'il ne prend son sens que dans une rencontre, où le symptôme est compris avant d'être catalogué.",
        ],
        src: "CM1, CM2 · Kapsambelis (2012), lecture obligatoire · sur le modèle du sujet et des lignes de correction 2025-2026",
      }],
    }],
  },

  "cli-examen-3": {
    subject: "cli",
    title: "Examen blanc 3",
    kind: "Dissertation sur une citation du CM1, avec un plan détaillé",
    duration: "2 h",
    parts: [{
      format: "written",
      questions: [{
        rule: ESSAY_RULE,
        context: [
          "« […] le concept de normal n'est pas un concept d'existence, susceptible en soi de mesure objective. Ensuite, […] le pathologique doit être compris comme une espèce du normal, l'anormal n'étant pas ce qui n'est pas normal, mais ce qui est un autre normal. »",
          "CANGUILHEM, G. (1943/1966). Le normal et le pathologique, chapitre 5 « Physiologie et pathologie ». Paris, PUF, 2023, p. 177.",
        ],
        q: essaySubject("l'approche épistémologique (Canguilhem, Foucault)", "une approche aliéniste étudiée en cours (Pinel, Griesinger ou Morel)"),
        steps: ESSAY_TASK,
        expect: {
          pass: [
            "L'introduction situe la citation dans son texte, une lecture obligatoire : Canguilhem, Le normal et le pathologique (1943/1966), au début du chapitre 5, où il se demande de quoi la physiologie est la science.",
            "La problématique naît des mots de la citation, par exemple : si l'anormal est « un autre normal », la folie peut-elle encore se définir comme un écart à la norme ? Le plan annoncé y répond.",
            "Les trois idées de la citation sont dans l'argumentation : le normal ne se mesure pas en soi ; le pathologique fait partie du normal au lieu de s'y opposer ; l'anormal est un autre normal.",
            "Les sens du mot norme sont distingués : la moyenne (courbe de Gauss), la règle sociale, la norme de vie d'un individu.",
            "Les notions sont définies à chaque usage, avec au moins l'auteur et la date : normatif, pathologique, folie, psychose.",
            "La citation parle de la vie et du corps : le passage à la folie est justifié, par exemple avec les malades de Goldstein ou l'aphasique de Jackson, cités par Canguilhem.",
            "Le style est universitaire : on argumente au lieu de paraphraser ou d'énumérer, sans avis personnel ni expression familière.",
            "Le plan prévoit une conclusion qui fait la synthèse, et une ouverture développée en quelques phrases, pas un simple nom d'auteur.",
          ],
          more: [
            "Des exemples pris dans le texte : Napoléon et son pouls à 40, la bonne d'enfants que sa tension basse ne gêne qu'à la montagne, le genou malade décrit par Nélaton.",
            "Une limite est posée : « un autre normal » ne veut pas dire que tout se vaut. La norme du malade est inférieure, elle ne supporte plus le changement, et il en souffre (pathos).",
            "Foucault : la frontière entre raison et folie a une histoire, du Grand Renfermement à l'asile.",
            "La lettre de Schreber (TD1) : un délire construit, qui a sa logique, et qui n'est pas une simple absence de raison.",
          ],
        },
        errors: [
          "Faire dire à Canguilhem que la maladie n'existe pas, ou que tout est normal.",
          "Confondre normal et moyen.",
          "Remplacer « un autre normal » par « une absence de norme » : c'est l'inverse de la citation.",
          "Parler de la maladie en général sans revenir à la folie et à la psychose.",
          "Une problématique sans rapport direct avec la citation.",
          "Une ouverture réduite au nom d'un auteur en une ou deux lignes.",
        ],
        plan: [
          { title: "Introduction", points: ["Situer : Canguilhem (1943/1966), le début du chapitre « Physiologie et pathologie »", "Définir normal, anormal, pathologique", "Problématique : la folie est-elle un écart à la norme, ou une autre norme ? Annonce du plan"] },
          { title: "I. Le normal ne se mesure pas en soi", points: ["A. La moyenne ne dit pas qui est malade : Napoléon, la bonne d'enfants", "B. La norme sociale non plus : le Grand Renfermement (Foucault), une frontière qui a une histoire"] },
          { title: "II. L'anormal est « un autre normal »", points: ["A. Le malade garde une norme : Goldstein et le milieu rétréci, l'aphasique de Jackson, « privation et remaniement »", "B. Le délire a sa logique : la lettre de Schreber (TD1), une approche non déficitaire de la psychose"] },
          { title: "III. Un autre normal, mais pas n'importe lequel", points: ["A. Une norme plus étroite : l'incapacité d'être normatif", "B. Une souffrance dont l'individu est juge : le pathos, « ce sont les malades qui appellent le médecin »"] },
          { title: "Conclusion", points: ["Synthèse : l'écart se voit de l'extérieur, le pathologique se juge à partir du sujet", "Ouverture mesurée : Morel et la dégénérescence, quand la folie devient un écart à un type parfait (CM2), théorie abandonnée"] },
        ],
        modelTitle: "Un exemple d'introduction",
        model: [
          "Au début du chapitre « Physiologie et pathologie » du Normal et le pathologique (1943, rééd. 1966), Georges Canguilhem, philosophe et médecin, se demande de quoi la physiologie est la science. On répondrait volontiers : des lois de la vie normale. Il refuse cette réponse, car le normal n'est pas une chose que l'on pourrait mesurer en soi. Il en tire une formule qui surprend : l'anormal n'est pas « ce qui n'est pas normal », mais « ce qui est un autre normal ». Une norme est une règle qui organise la vie. Le malade n'en est donc pas privé : il vit selon une autre. Or la folie a longtemps été pensée comme un écart, à la raison, à la moyenne ou à l'ordre social.",
          "Si l'anormal est un autre normal, que devient la frontière entre la folie et la normalité, et comment penser la psychose sans nier la souffrance de celui qui la vit ? Nous verrons d'abord que ni la moyenne ni la règle sociale ne suffisent à définir le normal. Nous montrerons ensuite que le pathologique, et le délire en particulier, suit ses propres normes. Nous verrons enfin que cette autre norme reste plus étroite, et que c'est le sujet qui en est juge.",
        ],
        src: "CM1, TD1 · Canguilhem (1943/1966), lecture obligatoire · sur le modèle du sujet et des lignes de correction 2025-2026",
      }],
    }],
  },

  "soc-examen": {
    subject: "soc",
    title: "Examen blanc",
    kind: "18 questions de QCM et 1 question à rédiger",
    duration: "1h30",
    note: "Format annoncé le 12 décembre : 18 questions de type QCM et une question ouverte, sur les trois premiers cours. Le nombre de réponses justes par question n'est pas précisé : ici, une seule.",
    parts: [
      { format: "single", from: ["soc-a", "soc-b", "soc-c"], draw: 18 },
      { format: "written", from: ["soc-a", "soc-b", "soc-c"], draw: 1 },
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
      { format: "truefalse", from: ["mep-a", "mep-b", "mep-c", "mep-d", "mep-e"], draw: 40 },
      { format: "written", from: ["mep-b", "mep-c", "mep-d"], draw: 1 },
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
