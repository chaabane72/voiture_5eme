# chaabane_robot

Extension MakeCode en français pour le robot K-bit (Keyestudio KS0426) et la carte micro:bit.

## Installer l'extension

1. Sur GitHub, créer un dépôt **public** nommé `chaabane_robot`.
2. Cliquer sur « uploading an existing file », déposer les fichiers `pxt.json`, `main.ts`, `test.ts` et `README.md`, puis valider avec « Commit changes ».
3. Dans MakeCode, ouvrir un projet, cliquer sur **Extensions**, puis coller l'adresse du dépôt : `https://github.com/VOTRE_PSEUDO/chaabane_robot`
4. Cliquer sur l'extension : la catégorie **Robot** apparaît.

## Exemple : suivre une ligne noire

```blocks
basic.forever(function () {
    if (chaabaneRobot.ligne(CouleurSol.Noir, CouleurSol.Noir)) {
        chaabaneRobot.deplacer(MouvementRobot.Avance, 50)
    } else if (chaabaneRobot.ligne(CouleurSol.Noir, CouleurSol.Blanc)) {
        chaabaneRobot.deplacer(MouvementRobot.PivoteGauche, 50)
    } else if (chaabaneRobot.ligne(CouleurSol.Blanc, CouleurSol.Noir)) {
        chaabaneRobot.deplacer(MouvementRobot.PivoteDroite, 50)
    } else {
        chaabaneRobot.arreter()
    }
})
```

## Deux sortes de capteurs d'obstacle

- **Capteurs infrarouges** (gauche et droit) : ils répondent seulement oui ou non.
- **Capteur à ultrasons** (les deux « yeux » devant) : il mesure la distance en centimètres.

## Tourner ou pivoter ?

- **avance / recule en tournant** : le robot fait un virage. La roue du côté choisi va deux fois moins vite.
- **pivote** : le robot tourne sur place. Une roue avance, l'autre recule.

## Exemple : s'arrêter devant un obstacle

```blocks
basic.forever(function () {
    if (chaabaneRobot.obstacleProche(10)) {
        chaabaneRobot.arreter()
        chaabaneRobot.allumer(CouleurLed.Rouge)
    } else {
        chaabaneRobot.deplacer(MouvementRobot.Avance, 50)
        chaabaneRobot.allumer(CouleurLed.Vert)
    }
})
```

## Exemple : piloter avec la télécommande

```blocks
basic.forever(function () {
    if (chaabaneRobot.toucheTelecommande(ToucheTelecommande.Haut)) {
        chaabaneRobot.deplacer(MouvementRobot.Avance, 60)
    } else if (chaabaneRobot.toucheTelecommande(ToucheTelecommande.Bas)) {
        chaabaneRobot.deplacer(MouvementRobot.Recule, 60)
    } else if (chaabaneRobot.toucheTelecommande(ToucheTelecommande.Gauche)) {
        chaabaneRobot.deplacer(MouvementRobot.PivoteGauche, 60)
    } else if (chaabaneRobot.toucheTelecommande(ToucheTelecommande.Droite)) {
        chaabaneRobot.deplacer(MouvementRobot.PivoteDroite, 60)
    } else {
        chaabaneRobot.arreter()
    }
})
```

| Touche | ▲ | ▼ | ◀ | ▶ | OK | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | * | # |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Numéro | 70 | 21 | 68 | 67 | 64 | 82 | 22 | 25 | 13 | 12 | 24 | 94 | 8 | 28 | 90 | 66 | 74 |

Quand la télécommande est utilisée, le capteur à ultrasons mesure seulement jusqu'à 1 m (il donne 400 au-delà).

## Si quelque chose est inversé

Les broches et les valeurs des capteurs sont en haut de `main.ts`, dans la partie « RÉGLAGES ».

- Gauche et droite inversées pour la ligne : échanger `P13` et `P12`.
- Noir et blanc inversés : mettre `VALEUR_NOIR` à 0.

Le capteur infrarouge droit et le bouton B utilisent la même broche (P11) : ne pas utiliser les deux dans le même programme.

## Si le robot n'avance pas

1. Mettre l'interrupteur du robot sur ON : le câble USB ne suffit pas toujours pour les moteurs.
2. Vérifier que la batterie est chargée.
3. Essayer « le robot avance à la vitesse 80 % » seul dans « toujours », sans condition.

## Cartes prises en charge

* for PXT/microbit

## Licence

MIT
