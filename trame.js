// The TER oral script, version 9 (free order) as corrected on 12/12, with the references worded to be
// said aloud (17/12), split by speaker. No names: the script calls the speakers Personne 1, 2 and 3,
// and the app's user is Personne 1 (blue).
export const ME = 1;

export const OPENING = { slides: [1, 2], note: "Présenter le groupe, le sujet et le plan en quelques secondes. Ce n'est pas écrit dans la trame : à voir avec le groupe." };

export const CLOSING = { slides: [14], note: "La diapo des références reste affichée pendant les 5 minutes de questions du jury." };

export const PARTS = [
  {
    title: "Point de départ et enjeu",
    duration: "1 min 30",
    slides: [3, 4],
    lines: [
      { who: 1, text: "La santé mentale et le mot « trauma » prennent aujourd'hui beaucoup de place dans les médias et sur les réseaux sociaux. On s'est donc demandé comment les jeunes se représentent le psychotraumatisme, et si ça change selon leur milieu socio-économique." },
      { who: 3, text: "La façon dont on perçoit une souffrance peut jouer sur le recours aux soins, pour soi comme pour les autres." },
      { who: 2, text: "Pourtant, les représentations du trauma en population générale restent peu étudiées, et on n'a pas trouvé d'étude en France qui compare directement des jeunes de milieux différents. Notre question de départ manquait donc de précisions : sur l'âge, sur le pays, et sur ce qu'on observe vraiment." },
    ],
  },
  {
    title: "Cadre théorique : concept creep et représentations sociales",
    duration: "2 min",
    slides: [5, 6],
    lines: [
      { who: 2, text: "On s'appuie d'abord sur le concept creep, présenté par Haslam en 2016, puis repris par McGrath et Haslam en 2020. Selon eux, le mot « trauma » est sorti du cadre clinique pour désigner des situations plus larges et plus courantes. On peut y voir plus d'attention à la souffrance des autres, ou au contraire une sensibilité excessive." },
      { who: 1, text: "On mobilise ensuite la théorie des représentations sociales, avec Doise, repris par Simonnet-Toussaint et ses collègues en 2005, et plus récemment avec Cadogan et ses collègues en 2026. Une représentation sociale, c'est un savoir de sens commun partagé qui dépend de la position qu'on occupe dans la société. Les résultats disponibles sont contrastés. Henderson, en 2019, montre que chez des adolescents noirs américains de faibles revenus, le trauma renvoie à la pauvreté, au manque d'argent, au quartier, aux violences, aux deuils et au racisme. Alors que sur TikTok, selon O'Connor et ses collègues en 2025, les vidéos #trauma parlent surtout de couple, de famille ou de signes ordinaires." },
      { who: 3, text: "Dans une autre étude, en 2026, O'Connor et ses collègues montrent que chez des adultes au Royaume-Uni, le diplôme ne prédit pas la note attribuée à 80 situations, contrairement à l'âge et à l'orientation politique. Le milieu jouerait donc peut-être surtout sur la nature des situations jugées traumatiques ; pour leur nombre, on ne peut pas trancher, car cette étude ne mesure le diplôme qu'avec un seul item (études supérieures ou non)." },
    ],
  },
  {
    title: "Exposition, résilience, littératie et normalisation",
    duration: "2 min 30",
    slides: [7, 8],
    lines: [
      { who: 3, text: "Pour comprendre pourquoi ces représentations peuvent varier selon le milieu, on croise plusieurs facteurs. D'abord, l'exposition. Evans et Kim, en 2013, expliquent que les enfants de milieu modeste sont plus exposés à la précarité, à des logements et des environnements inadaptés et à des tensions familiales, et que ces sources de stress s'accumulent. Ce stress chronique perturbe l'autorégulation. Et selon Zhang et ses collègues, en 2023, les adolescents qui se situent plus bas dans l'échelle sociale ont un peu moins de résilience." },
      { who: 2, text: "L'exposition peut aussi jouer autrement, par la normalisation : chez des jeunes très exposés à la violence de leur quartier, celle-ci finirait par paraître normale, comme une forme d'adaptation. C'est un modèle proposé par Ng-Mak et ses collègues en 2002, encore à tester. On retrouve cette banalisation pour les violences verbales entre pairs à l'adolescence, comme le montrent Durif-Varembont et ses collègues en 2013. Ça peut freiner la reconnaissance d'un vécu comme problématique. Il faut aussi distinguer trois étapes qui ne se recoupent pas toujours : être exposé ou souffrir, reconnaître une détresse, et avoir les mots ou la légitimité sociale pour nommer un « trauma »." },
      { who: 1, text: "Reste la littératie en santé mentale, c'est-à-dire, selon Jorm et ses collègues en 1997, savoir reconnaître un trouble et savoir quels traitements peuvent aider. Reconnaître ne va pas de soi : en Australie, Reavley et Jorm montrent en 2011 qu'environ un tiers des gens reconnaissent un TSPT décrit dans une courte histoire. Chez des collégiens chinois, d'après Zhang et ses collègues en 2023, une meilleure littératie va avec plus de résilience. Plutôt que de ne garder que la normalisation, on prend ces trois pistes ensemble : l'exposition fragilise et nourrit la banalisation, et la littératie aide à reconnaître et nommer la détresse." },
    ],
  },
  {
    title: "Problématique, question de recherche et hypothèses",
    duration: "2 min",
    slides: [9, 10, 11],
    lines: [
      { who: 2, text: "Le risque, c'est que les jeunes de milieu modeste, qui traversent plus d'épreuves, finissent par les trouver normales : ils ne les reconnaîtraient pas comme difficiles et ne demanderaient pas d'aide. La banalisation des violences du quotidien pourrait renforcer ce risque." },
      { who: 3, text: "On regarde donc ces liens en tenant compte à la fois de la normalisation, de l'exposition et de la littératie en santé mentale. Notre question de recherche porte sur des jeunes adultes de 18 à 25 ans en France : quels liens y a-t-il entre le milieu socio-économique, ce que le mot « trauma » évoque, les situations jugées traumatisantes et la tendance à trouver les épreuves normales, en tenant compte aussi de l'exposition aux épreuves et de la littératie en santé mentale ?" },
      { who: 1, text: "Première hypothèse, sur le contenu : en milieu modeste, le mot « trauma » évoquerait plus souvent les conditions extérieures et les violences, et en milieu favorisé, les relations proches. Deuxième hypothèse, sur le seuil : en milieu modeste, les situations de la liste recevraient des notes plus basses sur l'échelle de 1 à 7, de « pas du tout » à « extrêmement traumatisant » ; autrement dit, il faudrait un événement plus grave pour parler de trauma. Troisième hypothèse : la normalisation expliquerait une partie de cet écart, en interaction avec l'exposition et le niveau de littératie en santé mentale, qui aide à reconnaître un trouble." },
    ],
  },
  {
    title: "Dispositif envisagé pour le S6 et éthique",
    duration: "2 min",
    slides: [12, 13],
    lines: [
      { who: 3, text: "Pour le semestre 6, on prévoit un questionnaire anonyme en ligne auprès de 18-25 ans en France, en recrutant aussi en dehors des études de psychologie (BTS, CFA, missions locales, associations) pour varier les milieux." },
      { who: 1, text: "Le questionnaire mesurera le milieu, avec le métier et le diplôme des parents et la position sociale perçue. On demandera les quatre premiers mots qui viennent à l'esprit en entendant « trauma », puis de noter de 1 à 7 une liste de situations. Des items de normalisation, posés à part, éviteront de confondre banalisation et définition étroite du trauma. On ajoutera quelques questions de littératie en santé mentale, une mesure non intrusive de l'exposition, et l'âge comme variable de contrôle." },
      { who: 2, text: "Pour l'éthique, interroger des majeurs simplifie le consentement. On ne demande jamais de raconter un vécu traumatique personnel, et on donne des ressources d'aide à la fin : Fil Santé Jeunes pour tous, et le service de santé universitaire pour les étudiants." },
    ],
  },
];
