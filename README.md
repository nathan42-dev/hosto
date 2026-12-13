# Gestion des urgences — tableau de bord temps réel (démo / formation)

Même principe que le système de spectacle : un **téléphone de régie** qui pilote plusieurs **écrans**, synchronisés en direct via Firebase Realtime Database, hébergés sur GitHub Pages.

| Page | Rôle |
|---|---|
| `control.html` | **Régie (téléphone)** : arrivées, tri, statuts, boxes, tension, pré-alerte, messages, alerte, unités |
| `board.html` | **Tableau général** (grand écran du service) : indicateurs + listes attente / soins / attente de lit |
| `medecin.html` | **Poste médical** : prochain patient + gros minuteur + file d'attente |
| `lits.html` | **Boxes & lits** : occupation, nettoyage, hors service, lits d'aval |
| `attente.html` | **Salle d'attente (public)** : numéros appelés uniquement, aucune donnée de santé |
| `base.html` | **Base patients** : recherche, filtres, fiche détaillée, statistiques, export CSV |

Code d'accès de la régie et de la base : `URGENCES` (à changer dans `config.js`).

## Mise en route
1. Déposez tous les fichiers à la racine du dépôt GitHub Pages (ou dans un sous-dossier).
2. Dans Firebase → Realtime Database → Règles, ajoutez le nœud `urgences` (voir `database.rules.json`). Si vos règles « mode test » ont expiré (30 jours), la lecture/écriture est refusée.
3. Ouvrez `control.html`, choisissez l'unité (une unité « Urgences adultes » est créée au premier lancement) puis **Ouvrir**.
4. Ouvrez les autres pages sur les écrans, cliquez une fois sur « Activer le son » (exigé par les navigateurs).

## Fonctionnement (équivalences avec le système spectacle)
- **Spectacle → Unité** : boxes, délais cibles par niveau de tri, contacts. « Ouvrir » charge l'unité **sans effacer aucun patient**.
- **Statut du concert → Niveau de tension** : normal / tension / saturation / plan blanc, + **suspendre les admissions** et **fermer l'unité**.
- **Mode automatique des scènes → Prochain patient** : la file des patients « attente médecin » est triée par **échéance** (heure du tri + délai max du niveau), puis niveau, puis heure d'arrivée. Un Tri 1 passe immédiatement ; un Tri 5 qui attend depuis très longtemps finit par passer devant un Tri 4 récent. **📌 Prochain** force un patient (mode manuel) ; **🤖 Mode automatique** reprend la main de l'ordre automatique.
- **Gros minuteur** (poste médical) : temps restant avant le délai cible du prochain patient ; devient rouge et négatif une fois dépassé.
- **Standby / GO → Pré-alerte d'arrivée** (SMUR, pompiers) avec décompte et son.
- **Annonce → Message à l'équipe** ; **Alerte d'urgence → Plan blanc / incendie / agression / afflux**, avec son bouton « Lever l'alerte ».
- **Salle d'attente** : appel « N° 042 → Box 3 » déclenché quand un box est attribué ou via « 📣 Rappeler ».

## Base de données patients
Tous les passages restent enregistrés dans Firebase (`urgences/patients`), avec numéro journalier (compteur atomique), horodatages d'arrivée / tri / début de soins / sortie, box, devenir et notes. La page `base.html` permet de :
- chercher par n° de passage, réf. interne, motif, note, devenir ;
- filtrer par période, niveau de tri, statut, devenir, unité ;
- ouvrir une **fiche** avec chronologie, modifier réf. et note, ou supprimer un passage (confirmation) ;
- voir des **statistiques** (nombre de passages, délai médian arrivée → soins, durée médiane, répartition par tri) ;
- **exporter en CSV** (séparateur `;`, compatible Excel, protégé contre l'injection de formules).

L'écran n'affiche que les 200 passages les plus récents correspondant à la recherche ; le CSV exporte tout le résultat. Pour de très gros volumes (plusieurs dizaines de milliers de passages), il faudra une vraie base avec requêtes côté serveur.

## ⚠ Limites importantes — à lire avant tout usage réel
- **Ceci est une démo / un outil de formation, pas un dispositif médical.** Le niveau de tri est **saisi par le soignant** ; l'outil ne fait que trier une file d'attente et n'aide à aucune décision clinique.
- **Délais cibles : valeurs par défaut indicatives, à valider avec le protocole de votre établissement** (modifiables dans l'onglet *Unités*). Défauts utilisés : Tri 1 immédiat, 2 : 20 min, 3A : 30 min, 3B : 60 min, 4 : 120 min, 5 : 240 min. Les niveaux 2, 3B, 4 et 5 correspondent à des valeurs retrouvées dans la littérature ; **le délai du 3A (30 min) n'a pas pu être confirmé** et le délai arrivée → tri (10 min) est aussi un choix par défaut. L'échelle FRENCH (SFMU) est la référence : consultez sa version en vigueur.
- **Pas de données nominatives.** Les patients sont identifiés par un **numéro de passage**. Le champ « réf. interne » est prévu pour des initiales ou un n° de dossier, jamais un nom complet.
- **Pas de vraie sécurité.** Le code d'accès est vérifié dans le navigateur et les règles Firebase du `database.rules.json` sont **ouvertes** : n'importe qui connaissant l'URL de la base peut lire et écrire. C'est acceptable pour une démo avec des données fictives, **pas** pour de vraies données de santé.
- **Usage réel = autre cadre** : hébergement certifié HDS, authentification individuelle, droits par rôle, journal d'audit, durées de conservation, analyse RGPD / information des patients. Rien de cela n'est fourni ici.

## Tests réalisés
- Une trentaine de vérifications unitaires de la logique (`shared.js`) : ordre de la file, absence de « famine », mode manuel, indicateurs, boxes, recherche, CSV, statistiques.
- Test de bout en bout dans un navigateur (Chrome) avec un Firebase simulé : 27 vérifications (arrivées, tri, file, box, sortie, tension, pré-alerte, message, écrans, salle d'attente sans donnée de santé, recherche, fiche, export, suppression, persistance), répété 10 fois sans échec.
- **Non testé** : connexion au vrai Firebase (le sandbox n'y a pas accès) — vérifiez les règles et la config de votre projet.
