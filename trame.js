// The TER oral script, version 9 (free order) as corrected on 12/12, split by speaker. No names: the
// script calls the speakers Personne 1, 2 and 3, and the app's user is Personne 1 (blue).
export const ME = 1;

export const OPENING = { slides: [1, 2], note: "Présenter le groupe, le sujet et le plan en quelques secondes. Ce n'est pas écrit dans la trame : à voir avec le groupe." };

export const CLOSING = { slides: [14], note: "La diapo des références reste affichée pendant les 5 minutes de questions du jury." };

export const PARTS = [
  {
    title: "Point de départ et enjeu",
    duration: "1 min 30",
    slides: [3, 4],
    lines: [
      { who: 1, text: "La santé mentale et le mot « trauma » prennent aujourd'hui beaucoup de place dans les médias et sur les réseaux sociaux. Cette diffusion soulève une question simple : comment les jeunes se représentent-ils le psychotraumatisme, et est-ce que ça change selon leur milieu socio-économique ?" },
      { who: 3, text: "Comme la façon dont on perçoit une souffrance peut jouer sur le recours aux soins pour soi et pour les autres, l'enjeu est concret." },
      { who: 2, text: "Pourtant, les représentations du trauma en population générale restent peu étudiées, et on n'a pas trouvé d'étude en France comparant directement des jeunes de milieux différents sur ce sujet. Notre question de départ — « Comment les jeunes se représentent-ils le psychotraumatisme selon leur milieu socio-économique ? » — manquait donc de précisions sur l'âge, le pays et ce qu'on observe vraiment." },
    ],
  },
  {
    title: "Cadre théorique : concept creep et représentations sociales",
    duration: "2 min",
    slides: [5, 6],
    lines: [
      { who: 2, text: "On s'appuie d'abord sur le concept creep (Haslam, 2016, cité par McGrath & Haslam, 2020) : le mot « trauma » est sorti du cadre clinique pour désigner des situations plus larges et plus courantes. On peut y voir plus d'attention à la souffrance des autres, ou au contraire une sensibilité excessive." },
      { who: 1, text: "On mobilise ensuite la théorie des représentations sociales (Doise, cité par Simonnet-Toussaint et al., 2005 ; Cadogan et al., 2026) : une représentation sociale, c'est un savoir de sens commun partagé qui dépend de la position qu'on occupe dans la société. Les résultats disponibles sont contrastés : chez des adolescents noirs américains de faibles revenus, le trauma renvoie à la pauvreté, au manque d'argent, au quartier, aux violences, aux deuils et au racisme (Henderson, 2019), alors que sur TikTok les vidéos #trauma parlent surtout de couple, de famille ou de signes ordinaires (O'Connor et al., 2025)." },
      { who: 3, text: "Chez des adultes au Royaume-Uni, le diplôme ne prédit pas la note attribuée à 80 situations, contrairement à l'âge et à l'orientation politique (O'Connor et al., 2026). Le milieu jouerait donc peut-être surtout sur la nature des situations jugées traumatiques ; pour leur nombre, la question reste ouverte, car cette étude ne mesure le diplôme que par une seule question (études supérieures ou non)." },
    ],
  },
  {
    title: "Exposition, résilience, littératie et normalisation",
    duration: "2 min 30",
    slides: [7, 8],
    lines: [
      { who: 3, text: "Pour comprendre pourquoi ces représentations peuvent varier selon le milieu, on croise plusieurs facteurs. D'abord, l'exposition : les enfants de milieu modeste sont plus exposés à la précarité, à des logements et des environnements inadaptés et à des tensions familiales, et ces sources de stress s'accumulent (Evans & Kim, 2013). Ce stress chronique perturbe l'autorégulation (Evans & Kim, 2013), et les adolescents qui se situent plus bas dans l'échelle sociale ont un peu moins de résilience (Zhang et al., 2023)." },
      { who: 2, text: "Ensuite, la normalisation : chez des jeunes très exposés à la violence de leur quartier, la violence finirait par paraître normale, comme une forme d'adaptation ; c'est un modèle proposé par Ng-Mak et al. (2002), encore à tester. On retrouve cette banalisation pour les violences verbales entre pairs à l'adolescence (Durif-Varembont et al., 2013), ce qui peut freiner la reconnaissance d'un vécu comme problématique. Il faut aussi distinguer trois étapes qui ne se recoupent pas toujours : être exposé ou souffrir, reconnaître une détresse, et avoir les mots ou la légitimité sociale pour nommer un « trauma »." },
      { who: 1, text: "Enfin, la littératie en santé mentale : savoir reconnaître un trouble et savoir quels traitements peuvent aider (Jorm et al., 1997). Reconnaître ne va pas de soi : en Australie, environ un tiers des gens reconnaissent un TSPT décrit dans une courte histoire (Reavley & Jorm, 2011). Chez des collégiens chinois, une meilleure littératie va avec plus de résilience (Zhang et al., 2023). Suite à la remarque de la prof, plutôt que de ne garder que la normalisation, on relie ces trois dimensions : l'exposition fragilise et nourrit la banalisation, et la littératie aide à reconnaître et nommer la détresse." },
    ],
  },
  {
    title: "Problématique, question de recherche et hypothèses",
    duration: "2 min",
    slides: [9, 10, 11],
    lines: [
      { who: 2, text: "L'enjeu est clair : les jeunes de milieu modeste traversent plus d'épreuves et, si elles leur semblent normales par habitude, risquent de ne pas les reconnaître comme difficiles ni de demander de l'aide. La banalisation des violences du quotidien pourrait accentuer ce risque de ne pas reconnaître sa souffrance et de ne pas consulter." },
      { who: 3, text: "En suivant la remarque de la prof, on regarde ces liens en tenant compte à la fois de la normalisation, de l'exposition et de la littératie en santé mentale. Notre question de recherche porte sur des jeunes adultes de 18 à 25 ans en France : quels liens y a-t-il entre le milieu socio-économique, ce que le mot « trauma » évoque, les situations jugées traumatisantes et la tendance à trouver les épreuves normales, en tenant compte aussi de l'exposition aux épreuves et de la littératie en santé mentale ?" },
      { who: 1, text: "On formule trois hypothèses : H1 (contenu) : association plus fréquente aux conditions extérieures et violences en milieu modeste, et aux relations proches en milieu favorisé ; H2 (seuil) : notes plus basses sur la liste de situations en milieu modeste ; H3 : la normalisation expliquerait une partie de l'écart attendu en H2, en interaction avec l'exposition et le niveau de littératie en santé mentale (qui aide à reconnaître un trouble)." },
    ],
  },
  {
    title: "Dispositif envisagé pour le S6 et éthique",
    duration: "2 min",
    slides: [12, 13],
    lines: [
      { who: 3, text: "Pour le semestre 6, on prévoit un questionnaire anonyme en ligne auprès de 18-25 ans en France, en recrutant aussi hors fac de psycho (BTS, CFA, missions locales, associations) pour varier les milieux." },
      { who: 1, text: "Le questionnaire mesurera le milieu (métier et diplôme des parents, position sociale perçue), les 4 premiers mots évoqués par « trauma » (représentations sociales), une liste de situations notées de 1 à 7 (perceptions), des items de normalisation à part pour ne pas confondre banalisation et définition étroite du trauma, et l'âge comme variable de contrôle — ainsi que des questions brèves de littératie en santé mentale et un repère non intrusif de l'exposition." },
      { who: 2, text: "Côté éthique, cibler les 18-25 ans simplifie l'accord, on ne demande jamais de raconter un vécu traumatique personnel, et on donne des ressources d'aide à la fin (Fil Santé Jeunes pour tous, service de santé universitaire pour les étudiants)." },
    ],
  },
];
