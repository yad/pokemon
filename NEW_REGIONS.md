# Reste à faire (régions Paldea, Hisui, Kalos/Luminalia)

Tout est intégré ; `npm run all` régénère et liste les corrections manuelles (`⚠ À CORRIGER`).

## Images

- Lancer une seule fois `npm run migration-asset` pour copier `public/img/` dans
  `assets/img/` (arborescence miroir), sans modifier les images publiques.
- Lancer ensuite `npm run compress-images` pour régénérer `public/img/` depuis ces
  sources. Aucune migration implicite : les outils signalent les sources absentes.
- La migration refuse de se relancer si `assets/img/` existe déjà : elle ne doit pas
  importer les WebP générés comme sources. Ajouter ou remplacer les images dans
  `assets/img/`, pas dans `public/img/`.
- Les PNG/JPEG sont convertis en WebP (qualité 85), sans réduction des dimensions
  ni perte de transparence. Les SVG et autres formats sont copiés tels quels.
  Les sources restent intactes dans `assets/img/`. Chaque ancien PNG/JPEG public
  est supprimé seulement après l'écriture réussie du WebP correspondant.
- Les données du Pokédex sont normalisées en identifiants WebP au chargement, sans
  réécrire tous les JSON sources. Les portraits, cartes, notifications et le
  placeholder PWA utilisent aussi WebP.
- Une image illisible est signalée sans remplacer sa version publique ; les autres
  images sont traitées, puis la commande se termine en échec.
  Des sources de même nom donnant le même WebP (par exemple `1.png` et `1.jpg`)
  sont refusées pour éviter un écrasement.
- Les outils `pokemon-images`, `fakemon`, `resources`, `pokedex` et `check-images`
  utilisent désormais `assets/img/`. Les dossiers `tools/fakemon/` et `tools/offimon/`
  restent les sources de travail des Méga/Gigamax.
- Après les outils (y compris `npm run all`), lancer `npm run compress-images` pour
  publier les images. La compression reste une étape manuelle, à effectuer avant
  de démarrer ou déployer l'application adaptée à WebP.
- `check-images` peut toujours normaliser les sources ; ses originaux avant correction
  restent dans `.img-backup/`.
- `npm run test:images` vérifie la sauvegarde, la compression et la régénération.

### Migration des sauvegardes

- Au chargement, les identifiants PNG/JPEG des champs `img`, `icon` et des listes
  `variants` sont convertis en WebP et enregistrés dans `pkmn-save`.
  Les doublons PNG/WebP d'une même variante sont fusionnés.
- Avant la première conversion, le JSON original est conservé dans
  `pkmn-save-before-webp`. Un échec d'écriture n'efface pas la sauvegarde originale.
- La même conversion est appliquée aux fichiers restaurés et aux anciens codes
  Pokamera. Les équipes et leurs liens conservent leurs clés sans extension.
  Les noms, statistiques, dates et autres données ne sont pas modifiés.
- Après déploiement, recharger également les autres onglets de l'ancienne version.

## Optionnel
- Variantes de taille (Pitrouille, Banshitrouye) et modes de monture (Koraidon, Miraidon) non fournis.

## Mise à jour PWA

- Dans le menu de gauche, « Mettre à jour l'application » recherche une nouvelle
  version, attend son téléchargement puis l'active et recharge la page.
  Une version déjà téléchargée est activée immédiatement.
- Si aucune version n'est disponible, un message le confirme sans recharger.
  Hors ligne ou en cas d'échec, la version actuelle reste active.
- Cette action nécessite une PWA enregistrée (build de production servi en HTTPS
  ou sur localhost). Elle ne supprime ni les sauvegardes ni les caches.
- `npm run test:pwa` vérifie la recherche et l'activation des mises à jour.
- Résilience : une vérification de mise à jour est lancée au retour au premier
  plan, au retour du réseau et toutes les 30 min. Les étapes réseau ont un
  délai maximal, et l'activation recharge la page même si `controllerchange`
  n'arrive jamais.
- « Réparer l'application » (menu, ou bouton « Réparer » dans les bandeaux
  d'erreur) désenregistre le service worker, vide les caches et recharge. Les
  sauvegardes (localStorage) ne sont jamais touchées. Cette réparation se
  déclenche aussi seule si un chunk est introuvable ou si l'app ne démarre pas
  en 15 s sous service worker (une fois par minute au maximum).
- Hébergement conseillé : `Cache-Control: no-cache` sur `service-worker.js`,
  `index.html` et `site.webmanifest`, `immutable` sur `/assets/*`.
