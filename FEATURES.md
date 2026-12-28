# Features et améliorations UI/UX

> Analyse statique du projet `pokemon` (React/MUI). Les recommandations sont priorisées pour fiabiliser et clarifier l’existant avant d’ajouter de nouvelles mécaniques. Il s’agit d’une revue du code, pas d’un audit visuel des écrans ni d’une campagne de tests d’exécution.

## Points forts à préserver

- Profils recherchables avec progression et confirmations avant suppression.
- Rencontres déterministes, déblocages régionaux, variantes, évolutions et Parc Safari quotidien.
- Taux de capture et quantités de Poké Balls visibles, avec rechargement temporisé.
- Équipes régionales multiples, réordonnancement au clavier, défis partageables et replays déterministes.
- Migration WebP des sauvegardes, copies de sécurité techniques et gestion PWA hors ligne/mises à jour.

## Features à ajouter

| Priorité | Feature | Concrètement |
|---|---|---|
| **Haute** | **Sauvegarde récupérable** | Détecter les échecs d’écriture dans `localStorage`, proposer une récupération en cas de données corrompues et ne pas démarrer silencieusement sur un profil vide. Voir [src/core/Saves.js](src/core/Saves.js#L15-L33). |
| **Haute** | **Import de sauvegarde explicite** | Avant restauration, afficher le profil source et proposer **Fusionner** ou **Remplacer**, avec une copie de sécurité de l’état actuel. Actuellement, l’import fusionne puis recharge sans explication claire ([src/App.SaveHandler.js](src/App.SaveHandler.js#L31-L88)). |
| **Moyenne** | **Pokamera sans caméra** | Saisie manuelle du code ou import d’une image QR, avec gestion explicite du Parc Safari et des régions verrouillées ([src/components/Pokamera/Pokamera.js](src/components/Pokamera/Pokamera.js#L50-L70)). |

## Améliorations UI/UX

| Priorité | Amélioration | Détail |
|---|---|---|
| **Haute** | **Feedback de sauvegarde et d’import** | Messages de succès/erreur visibles, notamment pour l’export, la restauration et les échecs d’écriture. |
| **Haute** | **Navigation et accessibilité** | URLs stables pour les fiches et combats, retour navigateur fiable, libellés distincts pour les boutons du pied de page et cibles tactiles d’au moins 44 px. Tous les boutons du footer ont actuellement `aria-label="next"` ([src/components/Footer/Footer.js](src/components/Footer/Footer.js#L37-L56)). |
| **Haute** | **Responsive mobile** | Remplacer les positions absolues des cartes et des indicateurs d’évolution par des dispositions `flex`/`grid`. Les positions fixes peuvent déborder sur petit écran ([src/components/Pokemon/Pokemon.js](src/components/Pokemon/Pokemon.js#L150-L202)). |
| **Moyenne** | **Mouvements réduits** | Appliquer `prefers-reduced-motion` aux cartes, équipes, captures et combats, pas seulement à certains écrans. |

## Ordre de mise en œuvre recommandé

1. **Protection des sauvegardes et feedback** : éviter toute perte ou corruption silencieuse des données.
2. **Navigation, accessibilité et responsive** : rendre les interactions principales utilisables et compréhensibles sur mobile et au clavier.
3. **Pokamera sans caméra** : proposer une alternative au scan pour les codes QR et les régions verrouillées.

Je ne commencerais pas par ajouter de nouvelles régions ou mécaniques avant d’avoir fiabilisé et clarifié l’existant.
