# Features et améliorations UI/UX

> Recommandations priorisées pour fiabiliser et clarifier l’existant avant d’ajouter de nouvelles mécaniques. Il s’agit d’une revue du code, pas d’un audit visuel des écrans ni d’une campagne de tests d’exécution.

## Points forts à préserver

- Profils recherchables avec progression et confirmations avant suppression.
- Rencontres déterministes, déblocages régionaux, variantes, évolutions et Parc Safari quotidien.
- Taux de capture et quantités de Poké Balls visibles, avec rechargement temporisé.
- Équipes régionales multiples, réordonnancement au clavier, défis partageables et replays déterministes.
- Migration WebP des sauvegardes, copies de sécurité techniques et gestion PWA hors ligne/mises à jour.

## Features à ajouter

| Priorité | Feature | Concrètement |
|---|---|---|
| **P0** | **Sauvegarde récupérable** | Détecter les échecs d’écriture dans `localStorage`, proposer une récupération en cas de données corrompues et ne pas démarrer silencieusement sur un profil vide. Voir [src/core/Saves.js](src/core/Saves.js#L15-L33). |
| **P0** | **Import de sauvegarde explicite** | Avant restauration, afficher le profil source et proposer **Fusionner** ou **Remplacer**, avec une copie de sécurité de l’état actuel. Préserver l’historique des captures, la progression de Ligue et les clés de recharge lors d’un import ancien. |
| **P1** | **Sac à dos et fin d’aventure** | Afficher le compte à rebours des recharges directement dans le sac, signaler les stocks faibles, mettre à jour les quantités pendant la consultation et indiquer l’heure de la prochaine rencontre lorsqu’il n’y a plus de Pokémon. |
| **P1** | **Performance** | Utiliser le lazy loading pour les écrans Battle et Stats, optimiser les images et réduire le bundle principal, actuellement très volumineux. |
| **P2** | **Notifications robustes** | Persister la planification entre les redémarrages du service worker, permettre une fréquence par profil et étudier Background Sync ou Push pour les notifications différées. |
| **P2** | **Mode entraînement de Ligue** | Permettre de rejouer les adversaires sans bloquer la progression, avec un historique des victoires, défaites et égalités. |
| **P2** | **Mécanique Stellaire complète** | Actuellement neutre et simplifiée ; ajouter les boosts consécutifs si tu veux une parité avec les jeux. |
| **P2** | **Comparaison de Pokémon** | Comparer rareté, types, captures, évolutions et variantes pour faciliter le choix d’une équipe. |
| **P2** | **Objectifs et défis personnels** | Proposer des objectifs de collection, les variantes manquantes, la progression par type et des récompenses. |
| **P2** | **Onboarding et aide** | Créer un premier parcours pour un nouveau profil et expliquer les captures, les types et les déblocages. |

## Améliorations UI/UX

| Priorité | Amélioration | Détail |
|---|---|---|
| **P0** | **Feedback de sauvegarde et d’import** | Messages de succès/erreur visibles, notamment pour l’export, la restauration et les échecs d’écriture. |
| **P0** | **Navigation et accessibilité** | URLs stables pour les fiches et combats, retour navigateur fiable, libellés distincts pour les boutons du pied de page et cibles tactiles d’au moins 44 px. Tous les boutons du footer ont actuellement `aria-label="next"` ([src/components/Footer/Footer.js](src/components/Footer/Footer.js#L37-L56)). |
| **P0** | **Responsive mobile** | Remplacer les positions absolues des cartes et des indicateurs d’évolution par des dispositions `flex`/`grid`. Les positions fixes peuvent déborder sur petit écran ([src/components/Pokemon/Pokemon.js](src/components/Pokemon/Pokemon.js#L150-L202)). |
| **P1** | **Mouvements réduits** | Appliquer `prefers-reduced-motion` aux cartes, équipes, captures et combats, pas seulement à certains écrans. |

## Ordre de mise en œuvre recommandé

1. **Protection des sauvegardes et feedback** : éviter toute perte ou corruption silencieuse des données.
2. **Navigation, accessibilité et responsive** : rendre les interactions principales utilisables et compréhensibles sur mobile et au clavier.
3. **Sac à dos, recharges et performance** : améliorer le suivi quotidien et alléger l’application.
4. **Notifications robustes** : fiabiliser la planification et les choix de fréquence.
5. **Nouvelles fonctionnalités** : mode entraînement, Stellaire, comparaison, objectifs et onboarding.

Je ne commencerais pas par ajouter de nouvelles régions ou mécaniques avant d’avoir fiabilisé et clarifié l’existant.
