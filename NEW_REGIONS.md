# Nouvelles régions : liste exhaustive des ressources à fournir

| Région | Jeu | Pokédex PokéAPI | Espèces |
|---|---|---|---|
| Paldea | Écarlate / Violet | `paldea`, `kitakami`, `blueberry` | 400 + 200 + 243 |
| Luminalia (Kalos) | Légendes Pokémon : Z-A | `lumiose-city`, `hyperspace` | 232 + 132 |

Hisui (univers alternatif) et Champions : **non intégrés** ; `Pokedex.js` ignore ces Pokédex.

## 0. Décisions à me donner

1. ~~Luminalia~~ : **fait, fusionnée dans Kalos** (`Pokedex.js` intègre `lumiose-city` et `hyperspace`, espèces ≤ 898 uniquement). Pas de carte ni de professeur à ajouter.
2. ~~Hisui~~ : non intégré.
3. ~~Badges Luminalia~~ : sans objet (Kalos étendue).
4. ~~Paldea évolution ultime~~ : **`-terastal`** déjà déclaré dans `ultimateEvolutions` (`Config.js`). Toute image `<id>-terastal*.png` devient une variante débloquée par la région Paldea + niveau 80. Fournir les images Téracristal voulues (ex. `1024-terastal`, `1024-stellar`, ou `<id>-terastal-<type>`).
5. Formes à gérer ou ignorer : variantes cosmétiques (§1.4), Méga de Z-A (§1.3).
6. Confirmer les professeurs : Paldea = `turo` (déjà dans `Character.js`), Luminalia = `platane` (Kalos), inchangé.

## 1. Images Pokémon → `public/img/pokemon/`

Format PNG, même style/taille que les existants. Aujourd'hui le dossier s'arrête à `898.png` (906 à 1025 à ajouter).

### 1.1 Nouvelles espèces (120 fichiers `<id>.png`)

906 Poussacha, 907 Matourgeon, 908 Miascarade, 909 Chochodile, 910 Crocogril, 911 Flâmigator, 912 Coiffeton, 913 Canarbello, 914 Palmaval, 915 Gourmelet, 916 Fragroin, 917 Tissenboule, 918 Filentrappe, 919 Lilliterelle, 920 Gambex, 921 Pohm, 922 Pohmotte, 923 Pohmarmotte, 924 Compagnol, 925 Famignol, 926 Pâtachiot, 927 Briochien, 928 Olivini, 929 Olivado, 930 Arboliva, 931 Tapatoès, 932 Selutin, 933 Amassel, 934 Gigansel, 935 Charbambin, 936 Carmadura, 937 Malvalame, 938 Têtampoule, 939 Ampibidou, 940 Zapétrel, 941 Fulgulairo, 942 Grondogue, 943 Dogrino, 944 Gribouraigne, 945 Tag-Tag, 946 Virovent, 947 Virevorreur, 948 Terracool, 949 Terracruel, 950 Craparoi, 951 Pimito, 952 Scovilain, 953 Léboulérou, 954 Bérasca, 955 Flotillon, 956 Cléopsytra, 957 Forgerette, 958 Forgella, 959 Forgelina, 960 Taupikeau, 961 Triopikeau, 962 Lestombaile, 963 Dofin, 964 Superdofin, 965 Vrombi, 966 Vrombotor, 967 Motorizard, 968 Ferdeter, 969 Germéclat, 970 Floréclat, 971 Toutombe, 972 Tomberro, 973 Flamenroule, 974 Piétacé, 975 Balbalèze, 976 Délestin, 977 Oyacata, 978 Nigirigon, 979 Courrousinge, 980 Terraiste, 981 Farigiraf, 982 Deusolourdo, 983 Scalpereur, 984 Fort-Ivoire, 985 Hurle-Queue, 986 Fongus-Furie, 987 Flotte-Mèche, 988 Rampe-Ailes, 989 Pelage-Sablé, 990 Roue-de-Fer, 991 Hotte-de-Fer, 992 Paume-de-Fer, 993 Têtes-de-Fer, 994 Mite-de-Fer, 995 Épine-de-Fer, 996 Frigodo, 997 Cryodo, 998 Glaivodo, 999 Mordudor, 1000 Gromago, 1001 Chongjian, 1002 Baojian, 1003 Dinglu, 1004 Yuyu, 1005 Rugit-Lune, 1006 Garde-de-Fer, 1007 Koraidon, 1008 Miraidon, 1009 Serpente-Eau, 1010 Vert-de-Fer, 1011 Pomdramour, 1012 Poltchageist, 1013 Théffroyable, 1014 Félicanis, 1015 Fortusimia, 1016 Favianos, 1017 Ogerpon, 1018 Pondralugon, 1019 Pomdorochi, 1020 Feu-Perçant, 1021 Ire-Foudre, 1022 Roc-de-Fer, 1023 Chef-de-Fer, 1024 Terapagos, 1025 Pêchaminus.

### 1.2 Formes régionales (4 fichiers) : indispensables

Paldea (4) : `128-paldea-combat-breed`, `128-paldea-blaze-breed`, `128-paldea-aqua-breed` (Tauros), `194-paldea` (Axoloto).

### 1.3 Méga-évolutions Z-A (49 fichiers) : Kalos utilise déjà `-mega` (évolution ultime), donc recommandées

`26-mega-x`, `26-mega-y` (Raichu), `36-mega`, `71-mega`, `121-mega`, `149-mega`, `154-mega`, `160-mega`, `227-mega`, `358-mega`, `359-mega-z`, `398-mega`, `445-mega-z`, `448-mega-z`, `478-mega`, `485-mega`, `491-mega`, `500-mega`, `530-mega`, `545-mega`, `560-mega`, `604-mega`, `609-mega`, `623-mega`, `652-mega`, `655-mega`, `658-mega`, `668-mega`, `670-mega`, `678-male-mega`, `678-female-mega`, `687-mega`, `689-mega`, `691-mega`, `701-mega`, `718-mega`, `740-mega`, `768-mega`, `780-mega`, `801-mega`, `801-original-mega`, `807-mega`, `870-mega`, `952-mega`, `970-mega`, `978-curly-mega`, `978-droopy-mega`, `978-stretchy-mega`, `998-mega`.

### 1.4 Variantes cosmétiques (86 fichiers) : optionnel

Pikachu (casquettes, cosplay, starter), Évoli starter, Dialga/Palkia origine, Bargantua, Amphinobi (Soudure/Ash), Floette éternelle, Pitrouille/Banshitrouye (tailles), Zygarde (10/50/complet), formes Totem, Plumeline (4 styles), Rocabot, Météno (météores et couleurs), Mimiqui, Magearna originale, Nigosier, Salarsen, Bekaglaçon, Morpeko affamé, femelles (`916-female`), Famignol (`925-family-of-three`), Tapatoès (3 plumages), Superdofin (`964-hero`), Nigirigon, Deusolourdo (`982-three-segment`), Mordudor (`999-roaming`), Koraidon et Miraidon (4 modes chacun), Ogerpon (3 masques), Terapagos (`1024-terastal`, `1024-stellar`). Liste complète à régénérer avec le script de comparaison si besoin ; je peux ignorer ces formes si vous ne les fournissez pas.

Placeholder existant : `public/img/placeholder.jpg`. Source possible : sprites de `api-data/data/api/v2/pokemon/<id>/index.json`.

## 2. Cartes → `public/img/maps/`

Fichier : `paldea.png` (Luminalia réutilise `kalos.png`). Même format que `kanto.png`, `galar.png`, etc.

## 3. Portraits → `public/img/characters/` (`<characterCode>.png`)

Obligatoires (professeurs) :
- `turo.png` (Paldea)

Si badges (voir §4) : un portrait par champion. Paldea, 8 arènes : Kata (insecte), Brassius (plante), Iono (électrik), Kofu (eau), Laro (normal), Rhodée/Ryme (spectre), Tully/Tulip (psy), Grusha (glace), avec les codes que vous choisirez (`characterCode`).

## 4. Badges → `tools/Badges.json` + `public/img/badges/<badgeCode>.png`

Par entrée : `badgeLabel`, `badgeCode`, `characterName`, `characterCode`, `characterRegion`, `characterType`.
- Paldea : 8 icônes de badges (insecte, plante, électrik, eau, normal, spectre, psy, glace) + 8 portraits. Les codes en doublon avec les badges existants (`plante`, `eau`…) peuvent être réutilisés.

## 5. Textes de Pokédex FR → `tools/pokedexTexts.json`

Actuellement jusqu'à `898`. À fournir pour :
- les 120 espèces `906`→`1025` ;
- les formes Paldea des Pokémon existants (§1.2), avec le champ `region` correspondant.

Format :

```json
{ "id": 906, "pokemonTexts": [ { "region": "Paldea", "text": "…" } ] }
```

Sans cela, `npm run pokedex` plante. Si je dois générer avec des textes vides, dites-le moi.

Manquent déjà : `808` Meltan et `809` Melmetal (simple avertissement).

## 6. Fichiers de données `tools/`

- `Paldea.json` (types des formes régionales, même schéma que `Galar.json` : `id`, `type1`, `type2`) : je peux les générer depuis `api-data`, rien à fournir.
- `MinLevels.json` : niveaux minimum pour Pokémon sans rencontre (légendaires, fabuleux, Paradoxes, Ogerpon, Koraidon/Miraidon, Terapagos…). À fournir si vous voulez des valeurs précises, sinon je mets des valeurs par défaut (`999` signalé).
- `Mega.json` : seulement si les Méga de §1.3 sont retenues (types).

## 7. Code (rien à fournir, à faire de mon côté)

Dès que §0 est tranché : débrider `tools/Pokedex.js`, régénérer `src/core/pokedex/*`, `src/assets.json` (script à corriger pour macOS), `Config.js` (évolutions ultimes), `Character.js`.

## Checklist

- [ ] Décisions §0
- [ ] 120 images d'espèces (906-1025)
- [ ] 4 formes Paldea
- [ ] 49 Méga (optionnel)
- [ ] Variantes cosmétiques (optionnel)
- [ ] Cartes (1 : Paldea)
- [ ] Portraits : professeurs (2-3) + champions
- [ ] Badges
- [ ] Textes de Pokédex FR
- [ ] Niveaux minimum légendaires / paradoxes
- [x] Couleur du type Stellaire (`Types.js`)
