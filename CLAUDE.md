# Wodalu — guide de développement

Application mobile (iOS/Android) et web pour **un** coach et les membres de **sa** box de
cross-training. Dimensionnement : ~200 comptes, ~30 utilisateurs simultanés.

- Nom affiché (App Store / Play Store) : **Wodalu** — sous-titre store : « WOD, scores et
  réservations ». Identifiant d'application : `com.wodalu.app` (à confirmer avant le lot 7).
- Identité visuelle dans l'app : **« KŌA · Wodalu »**, avec le logo de la box réelle du
  owner (KŌA, assets `frontend/public/brand/`). Le nom public reste Wodalu ; KŌA est
  l'identité visuelle choisie par le owner pour sa propre box.
- UI entièrement en français. Création originale : aucun emprunt de code, nom, texte ou
  visuel à une application ou une box **autre que celle du owner**. Le terme « CrossFit »
  n'apparaît **jamais** dans le nom, l'identifiant, ni les visuels (y compris dans les
  assets de marque : le logo source contenait « CROSSFIT », il a été recadré pour ne
  garder que le symbole K et le mot « KŌA » avant intégration — marque déposée CrossFit
  Inc., risque réel même pour une box affiliée).

L'identité (nom, identifiant, sous-titre) est centralisée dans une seule configuration par
plateforme : `backend/src/main/resources/application.yml` (`wodalu.app.*`),
`frontend/src/environments/*` et `frontend/capacitor.config.ts`.

## État actuel du projet (mis à jour 2027-01-02)

Lots du plan initial réalisés : 1 (socle) à 6 (social et TV), puis 6 bis (identité KŌA ·
Wodalu). Le brief KŌA v2 (2026-12-31) a élargi le périmètre hors plan initial : profil
(photo, édition, profil public), abonnements/facturation/paiement Stripe (gated par clé
API), messagerie privée membre ↔ coach. Les lots numérotés 7 à 12 qui suivent dans
l'historique git **ne correspondent plus au plan initial** (qui prévoyait 7 mobile,
8 publication) mais à ce nouveau périmètre staff : 7 socle staff, 8 catalogue/facturation
étendus, 9 équipe & accès + journal d'activité, 10 rapports admin, 11 pipeline d'import
persisté, 12 `scoreKind` complétion/intervalles + snapshot de prescription. **Les lots 7
(mobile, build Capacitor réel sur iOS/Android) et 8 (publication stores) du plan original
n'ont pas encore été entamés.**

Depuis, plusieurs passes de correctifs et de retours utilisateur (non numérotées en lots) :
- Audit qualité, perf (index DB, cache mémoire, correctifs N+1 Hibernate sur `Score`), fix
  NPE sur tout score sans reps (FOR_TIME, LOAD/strength).
- Conformité visuelle stricte au prototype KŌA (jour-strip, dashboard, membres, plus).
- Toasts/snackbar + confirmation (`ConfirmDialogService`/`ToastService`) sur toute action
  métier destructive.
- **Corrections UX du 2027-01-01 (commit `0cfe9d2`)** :
  - Vue coach « Membres » passée en lecture seule (plus d'édition ni d'activation/
    désactivation d'abonnement pour le COACH) ; clic sur une ligne déroule un accordion
    avec une table de PRs condensée (colonnes 5RM/3RM/1RM, une ligne par mouvement).
    L'activation/désactivation du compte reste possible mais uniquement pour l'ADMIN,
    tuckée dans ce même accordion (plus de gros bouton sous le profil).
  - Suppression des liens « Comptes bloqués » / « Mode TV » du profil membre (distincts du
    blocage social entre membres, qui reste inchangé et toujours en base).
  - Suppression de la section « Coaching personnel » / demande de devis du profil.
  - Planning coach/admin refondu : liste de classes → détail (nouvelle route
    `/staff/planning/:id`, composant `ClassDetailComponent`) avec roster des inscrits,
    ajout de participant en accordion (membre via autocomplete client ou drop-in invité via
    nom/prénom, endpoint `addGuest` déjà existant), réservé ADMIN. Le COACH ne peut plus
    créer ni modifier de classe ni gérer les inscrits — uniquement consulter le roster et
    écrire à un adhérent via un bouton message discret. Autorisation resserrée **côté
    serveur** sur `PlanningController`/`ClassTemplateController` : toutes les mutations
    (`create`, `update`, `cancel`, `book-member`, `guests`, ...) exigent désormais
    `hasRole('ADMIN')` (avant : `hasAnyRole('ADMIN','COACH')`) ; les `GET` restent ouverts
    ADMIN+COACH.
  - Fil d'ariane ajouté sur tous les sous-menus de « Plus » (Abonnements, Factures,
    Messages, Réglages) ; lignes de liste sans bouton inline, toute la ligne cliquable.
  - Formulaire de l'éditeur de jour/WOD entièrement réorganisé en accordions (bloc → item →
    séries) pour corriger un débordement horizontal sur mobile (les `<select>` ne
    rétrécissaient pas sous leur largeur de contenu dans un conteneur `flex-wrap` —
    `min-width: auto` par défaut sur les enfants flex) ; champs empilés pleine largeur au
    lieu de mini-champs côte à côte.
- **Corrections UX membre du 2027-01-01 (déployées)** — refonte de la navigation membre,
  détaillée dans la section « Navigation » plus bas. Résumé des changements de code :
  - FAB « + » global du shell supprimé ; ajout de PR/complexe/benchmark/WOD personnalisé
    déplacé sous Profil → bloc « Mes records » → bouton « + » vers `/quick-add`
    (`backTo`/`from` en query param pour le retour).
  - Nouveau feature `features/score-history` (route `/scores`) : reprend l'affichage
    records/benchmarks qui était dans `profile.component`. `features/today/today.component.*`
    et sa route supprimés ; sa logique (day-strip + blocs WOD) fusionnée dans
    `features/planning/planning.component` (Accueil), les sous-composants
    `today/block`, `today/leaderboard`, `today/score-entry` restent en place et sont
    importés depuis `planning`.
  - `BlockComponent` : nouvel input `isPast`, remplace les boutons texte « Saisir mon
    score »/« Voir le classement » par une bande accordéon à picto « + » (score) et une
    icône classement désactivée/grisée tant que le jour sélectionné n'est pas passé
    (`selectedDate() < todayIso`).
  - Fil d'ariane visible (texte, pas juste une flèche) ajouté sur `quick-add`,
    `billing/invoices`, `billing/subscribe`, `messaging/member-thread`,
    `planning/session-detail`, `public-profile`.
  - `session-detail` : titre = date formatée de la classe (plus de « Détails de la
    séance ») ; préfixe « Coach » retiré devant le nom du coach (membre et staff,
    `class-detail` compris) ; `openProfile()` passe `ctx`/`fromLabel` pour un titre et un
    libellé de retour contextuels sur le profil public visité.
  - `public-profile` : affiche la photo de profil (`avatarUrl`) si présente, titre de page
    dynamique via query param `ctx` (repli « Profil »).
  - Vocabulaire « Séance » → « Classe » côté membre.
- **Corrections UX du 2027-01-01, second lot (déployées)** :
  - Saisie de score WOD (`score-entry`, scoreType `LOAD`) : checkbox « réussi » retirée
    (jugée inutile) ; le nombre de reps par série devient éditable (plus seulement la
    charge), utile notamment en Scaled où les reps prescrites peuvent être adaptées.
    `success` reste toujours envoyé à `true` côté client.
  - Leaderboard filtrable par niveau (Rx / Scaled) **combinable** avec le filtre sexe
    (Tous/F/M) — deux rangées de puces indépendantes. Backend : nouveau paramètre
    `levelGroup` (`"RX"` groupe RX_PLUS+RX, `"SCALED"` = Scaled seul) sur
    `GET /api/blocks/{id}/leaderboard` et `GET /api/benchmarks/{id}/leaderboard`
    (`ScoreService.rankAndFilter`), combiné en ET avec le sexe ; la ligne de l'utilisateur
    courant reste toujours visible quel que soit le filtre (règle métier inchangée).
  - Onglet Scores redessiné pour coller au prototype KŌA : carte unique listant les
    mouvements (lignes séparées par un filet, badge icône carré coloré par mouvement),
    chips de RM à 3 lignes (libellé / valeur / date courte type « 12 déc. »), cartes
    benchmark avec icône dans un rond blanc en haut à droite et niveau en pastille.
    Bouton « + Ajouter » par section (Records, Benchmarks), visible même à vide, vers
    `/quick-add?mode=movement|benchmark&from=/scores&fromLabel=Scores`.
  - `quick-add` : le query param `mode` saute directement à l'étape de saisie (plus
    besoin de repasser par la grille de choix) ; le libellé du fil d'ariane de retour est
    maintenant dynamique (`fromLabel`, repli « Profil ») plutôt que figé sur « Profil ».
- **Corrections UX du 2027-01-01, troisième lot (déployées)** :
  - **Correctif de bug de fuseau horaire** dans `core/common/date-format.util.ts` :
    `toIsoDate` utilisait `date.toISOString().slice(0, 10)`, qui convertit en UTC avant de
    tronquer — dans un fuseau en avance sur UTC (`Europe/Zurich`, celui de la box), ça
    décale silencieusement `addDays`/`mondayOf` d'un jour en arrière (minuit local devient
    la veille 23h UTC). Corrigé pour utiliser les composants de date **locaux**
    (`getFullYear`/`getMonth`/`getDate`). Les copies/usages dupliqués de ce même pattern
    bogué (`new Date().toISOString().slice(0, 10)` dans `score-entry`, `quick-add`,
    `day-editor`, `pdf-import`, et un `toIsoDate` dupliqué dans `tv.component`) ont tous
    été remplacés par l'import partagé, maintenant corrigé. Bug pré-existant, découvert en
    testant la nouvelle logique de calendrier ci-dessous.
  - Nouveau composant partagé `core/ui/autocomplete` (`ControlValueAccessor`, compatible
    `[(ngModel)]` et `formControlName`) : remplace les `<select>` à choix long (catalogue
    de mouvements/complexes/benchmarks) par un champ texte avec suggestions filtrées.
    Appliqué à `quick-add` (mouvement/complexe/benchmark + substitution), `score-entry`
    (substitution) et `day-editor` (mouvement/complexe/benchmark du bloc). Les `<select>`
    à choix courts et fermés (format, type de score, rôle, type de classe, jour de
    semaine, niveau Rx/Scaled, option de paiement…) restent des `<select>` natifs —
    délibérément non convertis, le problème ne concernait que les longues listes.
  - Accueil (`planning.component`) réorganisé : la rubrique « Réserve ton prochain WOD »
    (réservations à venir sous forme de cartes, ou CTA si aucune) passe en première
    position tout en haut, le calendrier descend en seconde position. Le calendrier est
    désormais une fenêtre **glissante de 7 jours ancrée sur aujourd'hui** (plus de semaine
    lundi-dimanche) : navigation arrière bloquée avant aujourd'hui (bouton « ‹ » grisé),
    swipe tactile gauche/droite supporté (`onTouchStart`/`onTouchEnd`, seuil 40px). Le WOD
    du jour sélectionné est précédé du titre « Programme du dd.MM.yyyy ».
  - `day-editor` : champ « Titre » du bloc rendu optionnel (plus de `Validators.required`)
    et masqué pour les types `WARMUP`/`FINISHER` (jamais de nom de WOD sur ces blocs).
  - `score-entry`, scoreType `LOAD` : les reps par série ne sont éditables **qu'en
    Scaled** (en Rx elles restent du texte fixe, conformément à la prescription) ; la
    charge reste toujours éditable (jamais prescrite dans le modèle de données). Volume
    total cumulé (Σ reps × charge) affiché juste au-dessus du bouton « Enregistrer mon
    score ». Niveau **Rx+ retiré** des choix (`score-entry` et `quick-add` benchmark) —
    jugé inutile : une modification du WOD classe simplement en Scaled. `Level.RX_PLUS`
    reste dans l'énum et les règles de classement serveur (compatibilité des scores déjà
    saisis), seul le choix dans l'UI de saisie disparaît.
- **Corrections UX du 2027-01-01, quatrième lot (déployées)** :
  - Deux composants extraits de `planning.component` pour être partagés entre Accueil et
    la réservation, et garantir un visuel strictement identique entre les deux écrans :
    - `features/planning/day-calendar` : le calendrier (week-nav + day-strip + swipe,
      fenêtre glissante ancrée sur aujourd'hui) — `[publishedDates]`/`[scoredDates]`
      optionnels pour les puces de statut (Accueil uniquement), `(selectedDateChange)` /
      `(weekRangeChange)` en sortie.
    - `features/planning/slot-card` : la carte de créneau (date / titre / type / statut /
      avatars / « Voir la classe ›» vers `session-detail`), construite à partir d'un DTO
      `SlotCardData` commun auquel `MyBooking` (Accueil) et `Slot` (réservation) sont
      mappés côté composant parent.
  - Accueil (`planning.component`) : titre de la première rubrique repassé à
    « Mes réservations » ; le petit « + » a été remplacé par un bandeau
    « Réserve ton prochain WOD » pleinement cliquable (icône + libellé dans un seul lien,
    toujours visible, pas seulement à vide) vers `/planning/browse`.
  - `browse-slots` (réservation, `/planning/browse`) entièrement refondu : reprend le même
    `day-calendar` qu'Accueil et affiche les créneaux du **jour sélectionné uniquement**
    (plus de groupement par semaine) sous forme de `slot-card`. La réservation/annulation
    inline et le détail du roster ont été retirés de cet écran — ils se font désormais en
    passant par « Voir la classe › » vers `session-detail`, qui les gérait déjà ; évite la
    duplication de cette logique entre deux écrans.
  - `BlockComponent` : le bouton classement porte maintenant un libellé « Classement » à
    côté du picto trophée (`.block__icon-btn--labelled`), le bouton timer reste icône seule.
- **Corrections UX du 2027-01-01, cinquième lot (déployées)** :
  - Redirection après action : `quick-add` navigue vers `/scores` après l'enregistrement
    d'un PR/complexe/benchmark/WOD personnalisé (l'étape « ajouter une photo » post-
    sauvegarde a été retirée à cette occasion — incompatible avec une redirection
    immédiate ; la photo reste possible depuis `score-entry`, qui ne change pas de page).
    `session-detail` navigue vers `/planning` après réserver/annuler une réservation. Les
    toasts sont rendus au niveau racine (`app.component`) donc restent visibles après la
    navigation.
  - `score-history` : date des chips de RM au format **dd.MM.yy** (`formatDisplayDateShortYear`
    dans `date-format.util`) plutôt que « 12 déc. » qui se faisait tronquer dans la chip.
    Le reste de l'app garde dd.MM.yyyy ; seule la carte de créneau (`slot-card`, ex-
    « Mes réservations ») garde son affichage propre (jour + mois en gros, inchangé).
  - `slot-card` : badge « Confirmé » → « **Inscrit** » en vert
    (`.slot-card__status--booked`) ; le lien texte « Voir la classe › » remplacé par un
    simple bouton flèche (`.slot-card__link`, chevron seul, `aria-label` conservé).
  - `day-calendar` : `previousWeek()`/`nextWeek()` (flèche ou swipe, même code) sélectionnent
    désormais automatiquement le premier jour de la nouvelle semaine affichée.
  - `browse-slots` : les créneaux dont l'heure est déjà passée sont filtrés (plus jamais
    affichés), y compris pour le jour courant — avant, seul un badge « Créneau passé » les
    distinguait sans les masquer.
  - `session-detail` affiche désormais, sous le détail de la classe, le **programme du jour**
    de la classe (même rendu que le calendrier d'Accueil : titre « Programme du dd.MM.yyyy »
    + `app-block` par bloc, `isPast` dérivé de la date du créneau) — la saisie de score et
    le classement y sont donc accessibles directement, pas seulement depuis Accueil.
- **Corrections UX du 2027-01-02, sixième lot (déployées)** :
  - PR de complexe en libre-service : la dropdown de complexe pré-existant (catalogue
    coach, `GET /api/complexes`) n'avait pas de sens pour un membre qui vient de faire une
    combinaison de mouvements ad hoc. Nouveau endpoint **ouvert à tout membre authentifié**
    `POST /api/complexes/find-or-create` (`FindOrCreateComplexRequest.movementIds`, min 2,
    reps fixées à 1 par mouvement) qui retrouve un complexe existant par signature
    (`Complex.computeSignature`, désormais package-private pour être réutilisée par
    `ComplexService.findOrCreate`) ou en crée un avec un nom auto-généré (noms des
    mouvements joints par « + »). La création/modification/suppression d'un complexe
    nommé par le coach (`POST`/`PUT`/`DELETE /api/complexes`) reste `ADMIN`/`COACH` comme
    avant — seul ce nouvel endpoint de détection/création ad hoc est ouvert aux membres.
    Côté `quick-add`, le mode « complexe » devient une chaîne de sélecteurs de mouvement
    (même autocomplete que le PR simple) avec un « + » entre chaque étape, un lien
    « + Ajouter un mouvement » pour en rajouter, et un bouton « × » pour en retirer
    (minimum 2 mouvements) ; à l'enregistrement : `findOrCreateComplex` puis
    `addComplexPr` sur l'id retourné. **Limite connue, signalée à l'utilisateur, pas
    encore traitée** : une fois enregistré, un PR de complexe n'apparaît nulle part dans
    l'onglet Scores (`PublicProfile` n'a pas de section dédiée aux complexes, seulement
    `records` par mouvement et `benchmarks`) — à construire si demandé.
  - `BlockComponent` : nouvel input `isFuture`. La bande « Mon score » est masquée pour un
    jour dans le futur (`selectedDate > todayIso` / `slot.date > TODAY_ISO`) — on ne peut
    saisir un score que pour aujourd'hui ou un jour déjà passé, jamais à l'avance. Branché
    depuis `planning.component` (`isSelectedDayFuture`) et `session-detail`
    (`isSlotDayFuture`). Le bouton classement garde sa règle séparée (passé strict
    uniquement, via `isPast`).
  - `session-detail` : le bouton réserver/annuler est descendu après le programme du jour
    (auparavant entre la liste des participants et le programme).
  - Redirection post-action confirmée : l'ajout d'une photo au score reste possible
    **uniquement depuis `score-entry`** (saisie de score d'un WOD publié, qui ne change pas
    de page) — `quick-add` (PR/complexe/benchmark/WOD personnalisé) redirige immédiatement
    vers `/scores`, donc n'offre plus cette étape (cf. lot précédent). La photo est composée
    en fond d'écran avec le score en filigrane par-dessus (`composeScoreWatermark` :
    dégradé sombre en bas de l'image, titre + valeur + niveau écrits en blanc par-dessus).
- **Corrections UX du 2027-01-02, septième lot (déployées)** — refonte majeure de l'ajout
  de score et nettoyage de la navigation :
  - **`quick-add` supprimé en tant que page/route séparée.** Les 4 formulaires (PR
    mouvement, PR complexe, benchmark, WOD personnalisé) sont désormais des accordions
    **inline dans `score-history`** (`/scores`), un par catégorie déjà affichée, ouverts
    par un bouton « + Ajouter » (devient « Fermer ») directement dans l'en-tête de
    section — plus de sous-page, plus de lien « Changer le type ». `openSection` (signal)
    remplace l'ancien `mode` ; à la sauvegarde, la section se referme, le profil est
    rafraîchi sur place (pas de redirection, on est déjà sur Scores) et le toast s'affiche.
  - **Agrégat profil étendu** pour que les PRs de complexe et les scores de WOD
    personnalisé soient enfin visibles (ils ne l'étaient nulle part avant) :
    `PublicProfileDto` gagne `complexRecords` (`LiftRecordRepository.findAllByUser_IdAndComplexIsNotNull`,
    même logique de regroupement best-par-reps que les records de mouvement) et
    `customScores` (`ScoreRepository.findAllByUser_IdAndCustomTitleIsNotNullOrderByPerformedOnDesc`,
    dédupliqué par `customTitle` en gardant la plus récente entrée, même logique que les
    benchmarks). Nouveau DTO `ComplexRecordGroupDto` ; `customScores` réutilise `ScoreDto`
    tel quel (porte déjà `customTitle`/`customFormat`).
  - Profil : section « Mes records » retirée (tout se passe dans Scores désormais).
    Abonnement simplifié : plus de gestion d'achat/renouvellement par le membre — liste
    des offres en lecture seule (`billingService.plans()`) + bouton « Contacter KŌA pour
    un abonnement » vers `/messages`. Écran `/billing/subscribe` et `billingService.subscribeMe`
    supprimés (le flux de vente/renouvellement côté staff, `member-billing`, est
    inchangé). Bouton « Revenir à la gestion du club » retiré du bas du profil.
  - **Lien de bascule de vue** dans la barre du haut (`brand-bar`, à côté de l'avatar,
    jamais ailleurs) : le shell membre affiche désormais « Vue coach » ou « Vue admin »
    (selon le rôle) vers `/staff`, uniquement si `ADMIN`/`COACH` ; le shell staff
    renomme son lien existant « Mode adhérent » → « Vue adhérent » pour la cohérence du
    vocabulaire.
  - Timer retiré du bloc WOD (`BlockComponent` et tout le module `core/timer`
    supprimés) — jugé inutile.
  - Niveau Rx/Scaled dans le formulaire benchmark : passé d'un `<select>` à des boutons
    segmentés (même motif que `score-entry`) pour supprimer une divergence visuelle.
    `customFormat` (FOR_TIME/AMRAP/EMOM/TABATA) passé à `app-autocomplete` pour la même
    raison. **Portée assumée** : seuls les `<select>` côté membre ont été uniformisés ;
    les écrans staff/coach (`day-editor`, `planning-admin`, `class-detail`, `team`,
    `reports`, `member-billing`) gardent des `<select>` natifs — non traités faute de
    demande explicite sur ce périmètre, à confirmer si le owner le souhaite aussi.
- **Corrections UX du 2027-01-02, huitième lot (déployées)** — uniformisation des dropdown
  staff/coach (suite du lot précédent) + correctif de bug sur l'édition de score et sur le
  classement :
  - **Bug d'édition de score corrigé** : `score-entry` ne rechargeait jamais le score déjà
    enregistré pour le bloc (`GET /api/blocks/{id}/scores/me` existait côté backend mais
    n'était jamais appelé) — en pratique, rouvrir le formulaire après une première saisie
    affichait des champs vides, et ré-enregistrer **écrasait silencieusement** les valeurs
    déjà saisies par des valeurs par défaut/nulles au lieu de les modifier. `ScoreDto`
    gagne un champ `sets` (nouveau `ScoreSetDto` : `blockItemId`/`setNumber`/`reps`/
    `loadKg`), absent jusqu'ici alors que c'est la seule donnée qui permet de reconstruire
    l'état exact d'un score LOAD déjà soumis. `score-entry.component.ts` appelle désormais
    `myScoreForBlock` au chargement et préremplit tous les types de score
    (FOR_TIME/AMRAP/LOAD/REPS/CALORIES/COMPLETION/INTERVAL_*) à partir du score existant ;
    le bouton affiche « Modifier mon score » au lieu de « Enregistrer mon score » dès
    qu'un score existe.
  - **Bug de date corrigé** : `performedOn` était systématiquement envoyé avec la date du
    jour réelle (`toIsoDate(new Date())`) au moment de la sauvegarde, sans lien avec le
    jour du programme réellement affiché — scorer un jour passé (permis depuis un lot
    précédent) tagait donc le score avec la mauvaise date. Nouvel input requis `day` sur
    `BlockComponent`/`ScoreEntryComponent`, alimenté par la date sélectionnée du calendrier
    (`planning.component`) ou la date du créneau (`session-detail.component`), utilisé
    comme `performedOn` à la sauvegarde.
  - **Classement à jour dès aujourd'hui** : le bouton classement et la saisie de score
    avaient deux règles de disponibilité différentes (`isPast` strictement avant
    aujourd'hui pour le classement, `isFuture` pour la saisie) — un score du jour même
    n'apparaissait donc jamais dans son propre classement. Les deux sont unifiées sur
    `isFuture` (disponible aujourd'hui et dans le passé, jamais à l'avance) ; `isPast`
    supprimé de `BlockComponent`.
  - **Podium** : les 3 premiers rangs du classement (`leaderboard.component`) affichent
    désormais une icône de médaille à la place du numéro de rang, avec un fond teinté
    or/argent/bronze par rangée ; basé sur `entry.rank` (gère correctement les ex aequo).
  - Dropdown staff/coach restants uniformisés selon la règle établie au lot précédent
    (2 options → `.segment`, 3+ → `app-autocomplete`) : `reports` (filtre type de classe,
    la valeur « Toutes » devient l'état vide/effacé de l'autocomplete plutôt qu'une option
    dédiée), `member-billing` (formule d'abonnement → autocomplete, en filtrant les offres
    « tarif sur demande » qui n'étaient de toute façon pas sélectionnables ; mode de
    paiement mensuel/en une fois → segment).

### État du déploiement (VPS Oracle Cloud)
Commit `642b18b` déployé et vérifié en production (`http://152.67.67.103`, conteneur
`wodalu-preview`) le 2027-01-02 : conteneur redémarré, `Started WodaluApplication` confirmé
dans les logs, accueil en `curl` OK (200), endpoint de login répondant correctement
(`ProblemDetail` 401 propre sur mauvais identifiants — pas de test avec les vrais
identifiants, jamais committés). Le conteneur `wodalu-preview` n'étant pas géré par
`docker-compose.app.yml` (lancé manuellement en `docker run`, sans Caddy ni HTTPS — `DOMAIN`
vide dans `~/app/.env`), l'a recréé à la main cette fois : `docker run -d --name
wodalu-preview --restart unless-stopped --memory 700m -p 80:8080 --env-file
~/app/.env -e DB_PORT=5432 -e DB_NAME=wodalu -e DB_USER=wodalu -e
UPLOAD_DIR=/app/uploads -v wodalu_uploads_data:/app/uploads wodalu-app:latest` (ajout d'un
volume nommé pour les uploads, absent jusqu'ici). Procédure de transfert d'image utilisée
(à reproduire tant qu'un build à froid sur `wodalu-app-vps` n'est pas souhaité) :
`git push` → `git pull` sur la VM (`~/app`) → build Docker local `--platform linux/amd64` →
`docker save wodalu-app:latest | gzip | ssh ... "gunzip | sudo docker load"` →
`docker stop/rm/run` du conteneur `wodalu-preview` → attendre `Started WodaluApplication`
dans les logs → smoke test `curl` (accueil + login).

Comptes de test créés en production le 2027-01-01 (mots de passe communiqués à l'oral/au
owner, **jamais committés ici** conformément à « aucun secret dans le dépôt ») :
- `coach@wodalu.test` — ADMIN, compte bootstrap via `ADMIN_EMAIL`/`ADMIN_PASSWORD`. Mot de
  passe simplifié le 2027-01-01 via le flux « mot de passe oublié » existant
  (`POST /api/auth/reset-codes` puis `/api/auth/reset-password`), sans redémarrage de
  conteneur ni édition de `ADMIN_PASSWORD` sur la VM.
- `admin2@wodalu.test` — ADMIN, créé via une invitation `role=ADMIN` (seul un ADMIN peut
  inviter un ADMIN ou un COACH, `InviteController`).
- `membre1@wodalu.test` — MEMBER, créé via une invitation `role=MEMBER`.

### Prochaines étapes possibles
Lot 7 (mobile, `npx cap sync` + build iOS/Android réel) et lot 8 (publication stores) du
plan initial, toujours pas commencés. Aucune autre demande du owner en attente à ce jour.

## Structure du monorepo

```
/backend                 Spring Boot (API /api + service des assets Angular)
/frontend                Angular + Capacitor
Dockerfile               multi-stage : build Angular -> build Maven -> jar d'exécution
docker-compose.yml       PostgreSQL + application, pour le développement local (une seule machine)
docker-compose.db.yml    PostgreSQL seul, pour la VM dédiée à la base en production
docker-compose.app.yml   application + reverse proxy Caddy (HTTPS auto), pour la VM applicative
Caddyfile                config Caddy, domaine via la variable DOMAIN
```

Le jar embarque le build Angular : **même origine** pour le web, API sous `/api`, fallback
SPA vers `index.html` pour toute route inconnue hors `/api`.

## Stack (versions vérifiées le 2026-12-28)

### Backend
| Composant | Version | Note |
|---|---|---|
| Java | 21 (LTS) | `openjdk 21.0.8` installé |
| Spring Boot | 4.2.1 | parent BOM |
| Maven | 3.9.11 | wrapper `mvnw` versionné |
| PostgreSQL | 18 | driver `org.postgresql:postgresql` géré par le BOM |
| Flyway | géré par le BOM Spring Boot | migrations versionnées |
| Apache PDFBox | 3.0.8 | extraction de texte (import), génération de PDF (factures) |
| SDK Java Anthropic | `com.anthropic:anthropic-java:3.27.0` | import PDF, côté serveur uniquement |
| SDK Java Stripe | `com.stripe:stripe-java:35.0.0` | paiement, côté serveur uniquement, gated par `STRIPE_SECRET_KEY` |

Modules Spring : `web`, `security`, `data-jpa`, `validation`, `actuator`, `cache`
(cache en mémoire `ConcurrentMapCacheManager`, pas de magasin externe — données statiques
ou rarement modifiées uniquement : thème de la box, catalogue des mouvements).

### Frontend
| Composant | Version | Note |
|---|---|---|
| Angular | 22.3.4 | standalone, zoneless, SCSS |
| Angular CLI | 22.3.2 | |
| Node | 24.x | `v24.24.0` installé |
| Capacitor | 9.2.1 | arbitré : la 9 est la stable actuelle, tous les plugins sont en 9.x |
| Firebase Cloud Messaging | via `@capacitor/push-notifications` 9.x | push désactivable |

## Commandes

```bash
# Backend
cd backend && ./mvnw spring-boot:run            # API seule sur :8080 (profil dev)
cd backend && ./mvnw clean verify               # compile + vérifie
cd backend && ./mvnw flyway:info                # état des migrations

# Frontend
cd frontend && npm install
cd frontend && npm start                        # :4200, proxy /api -> :8080
cd frontend && npm run build                    # build de production

# Environnement local complet
docker compose up -d db                         # PostgreSQL seul (dev courant)
docker compose up --build                       # application complète en conteneur

# Mobile (lot 7)
cd frontend && npm run build && npx cap sync
npx cap open ios | npx cap open android
```

Vérification : on lance réellement l'application et on interroge l'API avec `curl`.
Pas de tests automatisés sauf demande explicite.

## Variables d'environnement

| Variable | Rôle | Défaut |
|---|---|---|
| `DB_HOST` / `DB_PORT` / `DB_NAME` / `DB_USER` / `DB_PASSWORD` | connexion PostgreSQL | valeurs du `docker-compose.yml` local |
| `JWT_SECRET` | signature des access tokens | — (requis) |
| `DATA_ENCRYPTION_KEY` | clé AES-256-GCM pour `body_weight` | — (requis) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | premier ADMIN créé s'il n'existe pas | — |
| `ADMIN_PASSWORD_RESET` | `true` réinitialise le mot de passe ADMIN au démarrage | `false` |
| `ANTHROPIC_API_KEY` | import PDF ; absente = import masqué | — |
| `ANTHROPIC_MODEL` | modèle d'extraction | `claude-sonnet-5` (arbitré) |
| `APP_TIMEZONE` | fuseau par défaut de la box | `Europe/Zurich` |
| `UPLOAD_DIR` | répertoire externe des fichiers uploadés (avatars) | `./uploads` (`/app/uploads` en conteneur) |
| `STRIPE_SECRET_KEY` | paiement en ligne ; absente = paiement masqué (facture + PDF restent disponibles) | — |
| `STRIPE_WEBHOOK_SECRET` | vérification de signature du webhook Stripe | — |
| `DOMAIN` | nom de domaine pour le certificat HTTPS (Caddy, VPS uniquement) | — (requis en prod) |

Aucun secret dans le dépôt. Aucun token ni donnée personnelle dans les logs.

## Conventions backend

- Packages **par fonctionnalité** : `auth`, `user`, `movement`, `program`, `pdfimport`,
  `score`, `social`, `planning`, `notification`. Un package commun `config` / `common`
  pour l'infrastructure transverse.
- Injection **par constructeur** uniquement, jamais par champ.
- DTO en `record`. Aucune entité JPA exposée par un contrôleur.
- `if` / `else` toujours avec accolades. Pas de ternaires imbriqués. Streams quand ils
  restent lisibles.
- Erreurs via `@RestControllerAdvice` + `ProblemDetail`.
- `spring.jpa.hibernate.ddl-auto=validate`, `open-in-view=false`, pas de N+1
  (`@EntityGraph` ou `join fetch`), toutes les listes paginées.
- Autorisations vérifiées **côté serveur sur chaque endpoint**, propriété de la ressource
  comprise. Un `program_day` en `DRAFT` est invisible des membres, API comprise.
- Charges stockées en **kg** (converties à l'affichage), instants en **UTC**, fuseau de la
  box configurable, changement d'heure géré.
- Migrations Flyway : `V<n>__description_courte.sql`, jamais modifiées après application.

### Appels à l'API Claude (import PDF uniquement)
- Toujours via le SDK Java officiel, jamais en HTTP brut, jamais côté client.
- Sortie structurée par `output_config.format` + schéma JSON (jours > blocs > items >
  séries, avec `source_text`, `page` et ambiguïtés par bloc).
- **Vérifier `stop_reason` avant de lire `content`** (`refusal`, `max_tokens`).
- Document en entrée : bloc `document` base64 pour un PDF, bloc `image` pour JPEG/PNG.
- Aucune donnée de membre n'est envoyée à l'API. Le document est traité comme des
  **données**, jamais comme des instructions.
- Un seul import traité à la fois (contrainte mémoire de la VM).

## Conventions frontend

- Composants **standalone**, `ChangeDetectionStrategy.OnPush`, chargés paresseusement.
- Un fichier `xy.routes.ts` par feature, à côté du dossier du composant.
- Trois fichiers séparés par composant : `xy.component.ts` / `.html` / `.scss`.
- Nommage : `xy.model.ts` (interfaces exportées), `xy.enum.ts`, `xy.service.ts`.
- Control flow moderne : `@if`, `@for`, `@switch`. Le résultat d'un `async` est stocké :
  `@if (vm$ | async; as vm)` puis réutilisé dans les sous-blocs.
- RxJS déclaratif : pas de `subscribe` explicite évitable, pas de `any` évitable.
- TypeScript **sans** mode strict.
- Un seul appel API agrégé pour l'écran Aujourd'hui.
- États **vide / chargement / erreur** partout ; squelettes de chargement ; réactions
  optimistes avec retour arrière en cas d'échec.
- Respect de « réduire les animations », safe areas, cibles tactiles 44 px minimum,
  contraste AA, thèmes sombre et clair.

### Navigation
Révisée le 2027-01-01 suite aux retours utilisateur (divergence assumée par rapport au
prototype KŌA d'origine sur ce point précis — le reste du prototype fait toujours foi).
3 onglets en bas : **Accueil** (`/planning`, écran par défaut), de haut en bas : (1) titre
« Mes réservations » + bandeau pleinement cliquable « Réserve ton prochain WOD » vers
`/planning/browse`, puis la liste des réservations à venir du membre (cartes), jamais de
créneaux passés ; (2) le calendrier, fenêtre glissante de 7 jours **ancrée sur aujourd'hui**
(plus de semaine lundi-dimanche, pas de navigation vers le passé, swipe tactile) + le WOD
du jour sélectionné sous le titre « Programme du dd.MM.yyyy » (ex-contenu de `/scores`).
`/planning/browse` (réservation d'un nouveau créneau) reprend le même calendrier et affiche
les créneaux du jour sélectionné (et non plus groupés par semaine) sous la même carte que
celles d'Accueil. **Scores** (`/scores`) n'est plus un calendrier mais un bookmark
exclusif de l'historique des PRs/benchmarks/complexes/WOD personnalisés de l'utilisateur
pour lui-même, organisé en 4 catégories (Records personnels, Complexes, Benchmarks, WOD
personnalisés), chacune avec son propre bouton « + Ajouter » qui ouvre un **formulaire en
accordion directement sur place** (plus de page `/quick-add` séparée, supprimée — voir
journal de corrections ci-dessus) ; **Profil** (`/profile`, identité, coordonnées privées,
abonnement en lecture seule/factures/contact owner) ne contient plus aucun ajout de record
(tout se passe dans Scores) ni aucune gestion d'achat d'abonnement ni de retour vers la
gestion du club (remplacé par le lien de bascule de vue dans la barre du haut, voir
journal). Le FAB global « + » du shell a été supprimé (lot précédent). Le détail d'une
classe réservée
(`/planning/session/:id`) reste un écran accessible en profondeur depuis Accueil ; son
titre affiche la date (dd.MM.yyyy) de la classe plutôt qu'un libellé générique, et le
classement du bloc WOD n'est consultable que si le jour sélectionné dans le calendrier est
passé (bouton grisé sinon) — en pratique peu atteignable depuis Accueil tant que celui-ci
n'autorise pas la navigation vers le passé (voir ci-dessus), point non soulevé par le owner
à ce stade. L'ancienne route `/today` a été supprimée (plus rien ne la référençait). Toutes les pages
de second niveau portent désormais un fil d'ariane visible (« ‹ Profil », « ‹ Accueil », …)
au lieu d'une simple flèche muette, et la consultation du profil public d'un membre affiche
sa photo ainsi qu'un titre contextuel (« Classe du dd.MM.yyyy ») reflétant l'écran d'où l'on
vient. Le fil social du lot 6 (likes/commentaires entre membres) reste en base mais n'est
pas exposé dans la navigation principale : le brief KŌA liste explicitement le « réseau
social » comme non demandé à ce stade.

### Design
Fidèle au prototype KŌA : **bleu dominant** partout (en-têtes, boutons pleins, cartes,
navigation active), pas seulement en accent. Bleus de référence :
`--color-koa-blue-500: #2466A8` (principal), `--color-koa-blue-700: #174A83` (profond),
fond clair `#F4F7FB`, blanc. Surfaces blanches arrondies, hiérarchie claire, grands
chiffres. Photos de participants et avatars petits et ronds (32-40px). Cartes de benchmarks
colorées par mouvement/benchmark pour distinguer sans perdre l'identité bleu/blanc.
Message de record : « Imua ! Nouveau record ».

## Rôles

| Rôle | Portée |
|---|---|
| `ADMIN` | tout, y compris les rôles et les réglages de la box (le coach principal) |
| `COACH` | programmation, import, planning, inscriptions, modération |
| `MEMBER` | réservation, scores, social, son propre profil |

## Règles métier de référence

Les règles numérotées (scores et records 1-4, charge conseillée 5-8, planning 9-11, social
et notifications 12-13) font foi et sont rappelées dans le code uniquement là où le calcul
est non évident. Points à ne jamais contourner :

- `sort_value` est calculé **côté serveur**, jamais envoyé par le client.
- Leaderboard : `RX_PLUS` > `RX` > `SCALED`, puis `sort_value` décroissant, ex aequo au
  même rang. La ligne de l'utilisateur courant reste toujours visible.
- Charge conseillée : arrondi au 2,5 kg le plus proche (5 lb en livres). Sans historique,
  on affiche la charge Rx et « pas encore de référence » — on n'invente jamais une valeur.
  Contrôle de référence : 100 kg x 5 donne 105 kg pour 3 reps et 100 kg pour 5 reps.
- Un complexe n'alimente jamais le 1RM d'un mouvement seul.
- Réservation : transaction avec verrou sur le créneau, liste d'attente avec rang explicite.
- Rien d'importé n'est publié sans validation du coach. Un jour qui a déjà des scores
  n'est jamais écrasé.
- Un utilisateur bloqué disparaît du fil, des commentaires et des leaderboards de celui qui
  l'a bloqué.

## Sécurité

- Inscription par code d'invitation. Mot de passe 12 caractères minimum, BCrypt.
- Access token JWT 15 min, gardé **en mémoire** côté client. Refresh token opaque 30 jours,
  rotatif, seul son hash est stocké ; réutilisation détectée = famille entière révoquée.
- Stockage du refresh token : Keychain / Keystore sur mobile, `sessionStorage` sur le web
  avec CSP stricte.
- `body_weight` chiffré en AES-256-GCM (`AttributeConverter`, IV aléatoire par valeur).
  Visible uniquement par son propriétaire.
- Aucune collecte de date de naissance, adresse, téléphone ou donnée médicale.
- Limitation des tentatives : login, inscription, refresh, code de réinitialisation, et
  nombre d'imports par jour.
- CORS limité à `capacitor://localhost` et `https://localhost`.
- Mot de passe oublié : code à usage unique généré par le coach, valable 1 h. Aucun e-mail
  automatique n'est envoyé par l'application.

## Déploiement

Auto-hébergement sur Oracle Cloud Always Free plutôt qu'une plateforme managée (Render
écarté : ~17,50 $/mois pour ce volume, jugé non indispensable face à un tier gratuit).
Conséquence directe : c'est nous qui gérons les serveurs, pas un PaaS.

Topologie à **2 VM** (`VM.Standard.E2.1.Micro`, x86_64, 1 Go de RAM chacune) plutôt qu'une
seule VM `VM.Standard.A1.Flex` (ARM) : la capacité Always Free ARM sur la région Zurich
s'est révélée indisponible (des centaines de tentatives automatiques sur plusieurs heures,
erreur `Out of host capacity`). Avec seulement 1 Go par VM, impossible de faire tenir
PostgreSQL + l'application + Caddy ensemble ; d'où la séparation :

- **`wodalu-db-vps`** : PostgreSQL seul (`docker-compose.db.yml`), port 5432 ouvert
  uniquement depuis le CIDR interne du VCN (jamais depuis l'internet public).
- **`wodalu-app-vps`** : application + Caddy (`docker-compose.app.yml`), `DB_HOST` pointe
  vers l'IP privée de `wodalu-db-vps`. Caddy obtient son certificat HTTPS automatiquement
  via Let's Encrypt (nom de domaine dans `DOMAIN`).
- Déploiement/mise à jour : `git pull` puis sur chaque VM
  `docker compose -f docker-compose.db.yml up --build -d` (VM base) ou
  `docker compose -f docker-compose.app.yml up --build -d` (VM app). Pas de CI/CD pour
  l'instant (pas indispensable à ce stade).
- `wodalu-app-vps` (1 Go RAM, x86_64) est trop faible pour un premier build Angular+Maven à
  froid (plusieurs dizaines de minutes, cache BuildKit vide). Solution de repli en cas de
  build qui traîne : construire l'image en local (même architecture x86_64) avec
  `docker build -t wodalu-app:latest .`, la transférer avec
  `docker save wodalu-app:latest | gzip | ssh ... "docker load"`, puis lancer
  `docker compose -f docker-compose.app.yml up -d` sur la VM — le champ `image:` du service
  fait que Compose réutilise l'image déjà chargée au lieu de la reconstruire. Une fois le
  cache BuildKit réchauffé sur la VM, les builds incrémentaux suivants sont rapides et
  peuvent à nouveau se faire directement dessus.
- Swap ajouté sur `wodalu-app-vps` (2 Go, fichier `/swapfile`) : sans lui, le build à froid
  sature la RAM et peut faire planter la VM (observé en pratique).
- Ports exposés publiquement : seulement 80/443 (Caddy, sur `wodalu-app-vps`) et 22 (SSH,
  sur les deux VM), via les security lists OCI **et** le pare-feu local (`iptables`,
  préconfiguré par Oracle pour ne laisser passer que SSH — à ouvrir explicitement pour
  80/443/5432). `app` (8080) ne publie que sur `127.0.0.1` de sa VM.
- `mem_limit` fixé sur chaque conteneur (400 Mo PostgreSQL, 700 Mo application, 100 Mo
  Caddy) : sur 1 Go par VM, `-XX:MaxRAMPercentage` doit avoir une limite de cgroup réelle
  pour calculer un tas JVM raisonnable.
- Toutes les images Docker utilisées (node, maven, eclipse-temurin, postgres, caddy) sont
  multi-architecture : aucune adaptation du Dockerfile nécessaire selon l'architecture CPU.
- Sauvegardes : pas de sauvegarde managée (contrairement à un PaaS) — à mettre en place
  nous-mêmes (`pg_dump` planifié) avant d'avoir de vraies données de membres.

## Méthode de travail

Le développement avance **par lots** (1 socle, 2 programmation, 3 scores et records,
4 import PDF, 5 planning, 6 social et TV, 7 mobile, 8 publication).

Un lot = code qui compile + vérification réelle (application lancée, `curl`) + commit +
résumé court. On attend le « OK » avant d'enchaîner sur le lot suivant.

Le lot 1 va jusqu'au **déploiement vérifié sur les VM Oracle Cloud** : dépôt poussé sur
GitHub, les deux VM provisionnées, `docker compose ... up --build -d` lancé sur chacune,
certificat HTTPS obtenu, parcours d'authentification rejoué en `curl` contre le domaine
public.

Pas de commentaire superflu, pas de dépendance ni d'abstraction inutile. Si une option
n'est pas indispensable, on ne l'ajoute pas.

## Abonnements, facturation et paiement (ajouté 2026-12-31, brief KŌA v2)

Sorti du « hors périmètre » initial — demandé explicitement par le owner. Catalogue figé
(CHF, tarifs fournis par le owner, ne jamais en inventer) : KOA 01 (1×209), KOA 03
(3×199 ou 579 en une fois), KOA 06 (6×189 ou 1099), KOA 12 (12×179 ou 2049), KOA Open GYM
(12×89 ou 999) ; KOA PT12/PT3/PT6 restent « tarif sur demande » (bouton vers la messagerie
owner), jamais de prix inventé. Montants stockés en centimes (rappen) entiers. Facture =
entité propre avec copie figée des conditions tarifaires au moment de la commande (une
évolution du catalogue ne modifie jamais une facture déjà émise). Aucune donnée de carte
bancaire collectée ni stockée par l'application ; paiement via un prestataire tiers
(webhooks signés, vérification serveur, idempotence stricte sur commandes/paiements).
Un abonnement déjà actif n'est jamais écrasé par un nouvel achat : le nouveau contrat est
programmé après la fin du précédent.

## Hors périmètre (toujours exclu)

Contrôle d'accès, check-in par QR, multi-box, chat entre membres, réseau social affiché
(le fil du lot 6 reste en base, non exposé en navigation), nutrition, vidéos, badges,
génération de WOD par IA, import CSV, classement global, liste d'attente de messagerie,
notifications push, smartwatch, recommandations d'entraînement.
