/**
 * chaabane_robot : blocs en français pour le robot K-bit (Keyestudio KS0426)
 */

enum CoteVoiture5 {
    //% block="gauche"
    Gauche = 0,
    //% block="droit"
    Droit = 1
}

enum Mouvement5 {
    //% block="avance"
    Avance = 0,
    //% block="avance en tournant à gauche"
    TourneGauche = 2,
    //% block="avance en tournant à droite"
    TourneDroite = 3,
    //% block="recule"
    Recule = 1,
    //% block="recule en tournant à gauche"
    ReculeGauche = 6,
    //% block="recule en tournant à droite"
    ReculeDroite = 7,
    //% block="pivote à gauche"
    PivoteGauche = 4,
    //% block="pivote à droite"
    PivoteDroite = 5
}

enum CouleurSol5 {
    //% block="noir"
    Noir = 1,
    //% block="blanc"
    Blanc = 0
}

enum Touche5 {
    //% block="▲"
    Haut = 70,
    //% block="▼"
    Bas = 21,
    //% block="◀"
    Gauche = 68,
    //% block="▶"
    Droite = 67,
    //% block="OK"
    Ok = 64,
    //% block="0"
    T0 = 82,
    //% block="1"
    T1 = 22,
    //% block="2"
    T2 = 25,
    //% block="3"
    T3 = 13,
    //% block="4"
    T4 = 12,
    //% block="5"
    T5 = 24,
    //% block="6"
    T6 = 94,
    //% block="7"
    T7 = 8,
    //% block="8"
    T8 = 28,
    //% block="9"
    T9 = 90,
    //% block="*"
    Etoile = 66,
    //% block="#"
    Diese = 74
}

enum SensVoiture5 {
    //% block="avant"
    Avant = 0,
    //% block="arrière"
    Arriere = 1
}

enum CouleurLed5 {
    //% block="rouge"
    Rouge = 0xFF0000,
    //% block="vert"
    Vert = 0x00FF00,
    //% block="bleu"
    Bleu = 0x0000FF,
    //% block="jaune"
    Jaune = 0xFFFF00,
    //% block="violet"
    Violet = 0xFF00FF,
    //% block="turquoise"
    Turquoise = 0x00FFFF,
    //% block="blanc"
    Blanc = 0xFFFFFF
}

//% color="#0B7A75" icon="\uf1b9" weight=100 block="Robot 5ème"
//% groups="['Suivi de ligne', 'Capteurs infrarouges', 'Capteur à ultrasons', 'Télécommande', 'Déplacements', 'Lumières']"
namespace chaabaneRobot {

    // ============================================================
    //  RÉGLAGES : les seules lignes à changer si besoin
    // ============================================================
    // Si la gauche et la droite sont inversées, échanger P13 et P12.
    const BROCHE_LIGNE_GAUCHE = DigitalPin.P13
    const BROCHE_LIGNE_DROITE = DigitalPin.P12

    const BROCHE_OBSTACLE_GAUCHE = DigitalPin.P2
    const BROCHE_OBSTACLE_DROITE = DigitalPin.P11
    const BROCHE_TRIG = DigitalPin.P14
    const BROCHE_ECHO = DigitalPin.P15
    const BROCHE_LUMIERE = AnalogPin.P1
    const BROCHE_TELECOMMANDE = DigitalPin.P16

    const VALEUR_NOIR = 1       // valeur du capteur de ligne sur le noir
    const VALEUR_OBSTACLE = 0   // valeur du détecteur devant un obstacle

    // Pour « en tournant » : vitesse de la roue intérieure, en % de l'autre roue.
    // Plus petit = virage plus serré.
    const PART_ROUE_INTERIEURE = 50
    // ============================================================

    // ---------- Circuit PCA9685 (moteurs et LED), en I2C ----------
    const ADRESSE = 0x43
    const VOIE_SENS_GAUCHE = 0
    const VOIE_VITESSE_GAUCHE = 1
    const VOIE_SENS_DROIT = 2
    const VOIE_VITESSE_DROIT = 3
    const VOIE_BLEU = 4
    const VOIE_VERT = 5
    const VOIE_ROUGE = 6
    const MAXI = 4095

    function ecrireRegistre(registre: number, valeur: number): void {
        const b = pins.createBuffer(2)
        b[0] = registre
        b[1] = valeur
        pins.i2cWriteBuffer(ADRESSE, b)
    }

    function ecrireVoie(voie: number, valeur: number): void {
        const b = pins.createBuffer(5)
        b[0] = 0x06 + 4 * voie
        b[1] = 0
        b[2] = 0
        b[3] = valeur & 0xff
        b[4] = (valeur >> 8) & 0xff
        pins.i2cWriteBuffer(ADRESSE, b)
    }

    function demarrer(): void {
        // Déjà réglé ? Sinon (premier ordre, ou robot allumé après la carte), on le règle.
        pins.i2cWriteNumber(ADRESSE, 0x00, NumberFormat.UInt8BE)
        const mode = pins.i2cReadNumber(ADRESSE, NumberFormat.UInt8BE)
        if ((mode & 0x30) == 0x20) return
        ecrireRegistre(0x00, 0x10)  // mise en veille, obligatoire pour régler la fréquence
        ecrireRegistre(0xFE, 121)   // 50 Hz
        ecrireRegistre(0x00, 0x00)  // réveil
        control.waitMicros(5000)
        ecrireRegistre(0x00, 0xA1)
        for (let voie = 0; voie < 4; voie++) ecrireVoie(voie, 0)
        // Les LED sont inversées : 4095 = éteint
        for (let voie = 4; voie < 7; voie++) ecrireVoie(voie, MAXI)
    }

    function commander(cote: CoteVoiture5, sens: SensVoiture5, vitesse: number): void {
        demarrer()
        const v = Math.round(Math.constrain(vitesse, 0, 100) * MAXI / 100)
        const s = sens == SensVoiture5.Arriere ? MAXI : 0
        if (cote == CoteVoiture5.Gauche) {
            ecrireVoie(VOIE_SENS_GAUCHE, s)
            ecrireVoie(VOIE_VITESSE_GAUCHE, v)
        } else {
            ecrireVoie(VOIE_SENS_DROIT, s)
            ecrireVoie(VOIE_VITESSE_DROIT, v)
        }
    }

    // ==================== Suivi de ligne ====================

    pins.setPull(BROCHE_LIGNE_GAUCHE, PinPullMode.PullNone)
    pins.setPull(BROCHE_LIGNE_DROITE, PinPullMode.PullNone)

    function gaucheNoir(): boolean {
        return pins.digitalReadPin(BROCHE_LIGNE_GAUCHE) == VALEUR_NOIR
    }

    function droitNoir(): boolean {
        return pins.digitalReadPin(BROCHE_LIGNE_DROITE) == VALEUR_NOIR
    }

    /**
     * Vrai si le capteur gauche ET le capteur droit voient chacun la couleur choisie.
     */
    //% blockId=chaabane_robot_ligne
    //% block="capteur gauche sur le $gauche et capteur droit sur le $droit"
    //% gauche.defl=CouleurSol5.Noir droit.defl=CouleurSol5.Blanc
    //% inlineInputMode=inline
    //% group="Suivi de ligne" weight=100
    export function ligne(gauche: CouleurSol5, droit: CouleurSol5): boolean {
        return gaucheNoir() == (gauche == CouleurSol5.Noir)
            && droitNoir() == (droit == CouleurSol5.Noir)
    }

    // ==================== Capteurs infrarouges et à ultrasons ====================

    pins.setPull(BROCHE_OBSTACLE_GAUCHE, PinPullMode.PullNone)
    pins.setPull(BROCHE_OBSTACLE_DROITE, PinPullMode.PullNone)
    pins.setPull(BROCHE_TRIG, PinPullMode.PullNone)

    const DISTANCE_MAXI = 400
    let derniereMesure = -1000
    let derniereDistance = DISTANCE_MAXI

    /**
     * Vrai si le capteur infrarouge de ce côté voit un obstacle. Il répond seulement oui ou non.
     */
    //% blockId=chaabane_robot_obstacle
    //% block="capteur infrarouge $cote détecte un obstacle"
    //% group="Capteurs infrarouges" weight=100
    export function obstacle(cote: CoteVoiture5): boolean {
        const broche = cote == CoteVoiture5.Gauche ? BROCHE_OBSTACLE_GAUCHE : BROCHE_OBSTACLE_DROITE
        return pins.digitalReadPin(broche) == VALEUR_OBSTACLE
    }

    /**
     * Vrai si le capteur à ultrasons voit un obstacle plus proche que la distance choisie.
     */
    //% blockId=chaabane_robot_obstacle_proche
    //% block="capteur à ultrasons : obstacle à moins de $cm cm"
    //% cm.min=3 cm.max=100 cm.defl=10
    //% group="Capteur à ultrasons" weight=90
    export function obstacleProche(cm: number): boolean {
        return distance() < cm
    }

    /**
     * Distance mesurée devant le robot, en centimètres. Donne 400 si rien n'est détecté.
     */
    //% blockId=chaabane_robot_distance
    //% block="capteur à ultrasons : distance (cm)"
    //% group="Capteur à ultrasons" weight=80
    export function distance(): number {
        // Au plus une mesure toutes les 50 ms, pour ne pas entendre l'écho précédent
        if (input.runningTime() - derniereMesure < 50) return derniereDistance

        // Attendre la fin d'un écho en cours
        let debut = input.runningTimeMicros()
        while (pins.digitalReadPin(BROCHE_ECHO) == 1 && input.runningTimeMicros() - debut < 40000) { }

        pins.digitalWritePin(BROCHE_TRIG, 0)
        control.waitMicros(2)
        pins.digitalWritePin(BROCHE_TRIG, 1)
        control.waitMicros(10)
        pins.digitalWritePin(BROCHE_TRIG, 0)

        let cm = DISTANCE_MAXI
        // Avec la télécommande, mesure limitée à 1 m : plus rapide, pour ne pas manquer une touche
        const dureeMaxi = telecommandePrete ? 5800 : 23200
        debut = input.runningTimeMicros()
        while (pins.digitalReadPin(BROCHE_ECHO) == 0 && input.runningTimeMicros() - debut < 5000) { }
        if (pins.digitalReadPin(BROCHE_ECHO) == 1) {
            debut = input.runningTimeMicros()
            while (pins.digitalReadPin(BROCHE_ECHO) == 1 && input.runningTimeMicros() - debut < dureeMaxi) { }
            // Le son fait l'aller-retour : 58 microsecondes par centimètre
            const duree = input.runningTimeMicros() - debut
            if (duree < dureeMaxi) cm = Math.round(duree / 58)
        }
        derniereMesure = input.runningTime()
        derniereDistance = cm
        return cm
    }

    // ==================== Télécommande infrarouge ====================

    const DELAI_RELACHE = 250   // sans signal depuis 250 ms : la touche est relâchée
    let telecommandePrete = false
    let bitsRecus = -1
    let commande = 0
    let commandeInverse = 0
    let codeTouche = 0
    let dernierSignal = 0

    function recevoir(duree: number): void {
        if (duree > 3375 && duree < 5625) {             // début d'un message (4,5 ms)
            bitsRecus = 0
            commande = 0
            commandeInverse = 0
        } else if (duree > 1900 && duree < 2800) {      // touche maintenue (2,25 ms)
            bitsRecus = -1
            if (input.runningTime() - dernierSignal < DELAI_RELACHE) dernierSignal = input.runningTime()
        } else if (duree >= 2800) {                     // silence ou signal inconnu
            bitsRecus = -1
        } else if (bitsRecus >= 0) {
            const un = duree > 1100 ? 1 : 0             // 1,69 ms = 1 ; 0,56 ms = 0
            if (bitsRecus >= 24) commandeInverse |= un << (bitsRecus - 24)
            else if (bitsRecus >= 16) commande |= un << (bitsRecus - 16)
            bitsRecus++
            if (bitsRecus == 32) {
                bitsRecus = -1
                if (commande + commandeInverse == 255) {
                    codeTouche = commande
                    dernierSignal = input.runningTime()
                }
            }
        }
    }

    function demarrerTelecommande(): void {
        if (telecommandePrete) return
        telecommandePrete = true
        pins.setPull(BROCHE_TELECOMMANDE, PinPullMode.PullUp)
        pins.onPulsed(BROCHE_TELECOMMANDE, PulseValue.High, function () {
            recevoir(pins.pulseDuration())
        })
    }

    /**
     * Numéro de la touche appuyée sur la télécommande. Donne 0 si aucune touche n'est appuyée.
     */
    //% blockId=chaabane_robot_code
    //% block="télécommande : numéro reçu"
    //% group="Télécommande" weight=90
    export function numeroTelecommande(): number {
        demarrerTelecommande()
        if (codeTouche != 0 && input.runningTime() - dernierSignal > DELAI_RELACHE) codeTouche = 0
        return codeTouche
    }

    /**
     * Vrai tant que cette touche de la télécommande est appuyée.
     */
    //% blockId=chaabane_robot_touche
    //% block="télécommande : touche $touche appuyée"
    //% group="Télécommande" weight=100
    export function toucheTelecommande(touche: Touche5): boolean {
        return numeroTelecommande() == touche
    }

    // ==================== Déplacements ====================

    /**
     * Le robot fait le mouvement choisi jusqu'au prochain ordre. En tournant : il fait un virage. Pivoter : il tourne sur place.
     */
    //% blockId=chaabane_robot_deplacer
    //% block="le robot $mouvement à la vitesse $vitesse \\%"
    //% vitesse.min=0 vitesse.max=100 vitesse.defl=50
    //% inlineInputMode=inline
    //% group="Déplacements" weight=100
    export function deplacer(mouvement: Mouvement5, vitesse: number): void {
        let gauche = vitesse
        let droite = vitesse
        let sensGauche = SensVoiture5.Avant
        let sensDroit = SensVoiture5.Avant
        switch (mouvement) {
            case Mouvement5.Recule:
                sensGauche = SensVoiture5.Arriere
                sensDroit = SensVoiture5.Arriere
                break
            case Mouvement5.ReculeGauche:
                sensGauche = SensVoiture5.Arriere
                sensDroit = SensVoiture5.Arriere
                gauche = vitesse * PART_ROUE_INTERIEURE / 100
                break
            case Mouvement5.ReculeDroite:
                sensGauche = SensVoiture5.Arriere
                sensDroit = SensVoiture5.Arriere
                droite = vitesse * PART_ROUE_INTERIEURE / 100
                break
            case Mouvement5.TourneGauche:
                gauche = vitesse * PART_ROUE_INTERIEURE / 100
                break
            case Mouvement5.TourneDroite:
                droite = vitesse * PART_ROUE_INTERIEURE / 100
                break
            case Mouvement5.PivoteGauche:
                sensGauche = SensVoiture5.Arriere
                break
            case Mouvement5.PivoteDroite:
                sensDroit = SensVoiture5.Arriere
                break
        }
        commander(CoteVoiture5.Gauche, sensGauche, gauche)
        commander(CoteVoiture5.Droit, sensDroit, droite)
    }

    /**
     * Arrête les deux moteurs.
     */
    //% blockId=chaabane_robot_arreter
    //% block="arrêter le robot"
    //% group="Déplacements" weight=70
    export function arreter(): void {
        commander(CoteVoiture5.Gauche, SensVoiture5.Avant, 0)
        commander(CoteVoiture5.Droit, SensVoiture5.Avant, 0)
    }

    /**
     * Commande un seul moteur.
     */
    //% blockId=chaabane_robot_moteur
    //% block="moteur $cote en $sens à la vitesse $vitesse \\%"
    //% vitesse.min=0 vitesse.max=100 vitesse.defl=50
    //% inlineInputMode=inline
    //% group="Déplacements" weight=60
    export function moteur(cote: CoteVoiture5, sens: SensVoiture5, vitesse: number): void {
        commander(cote, sens, vitesse)
    }

    // ==================== Lumières ====================

    /**
     * Allume les LED du robot dans la couleur choisie.
     */
    //% blockId=chaabane_robot_allumer
    //% block="allumer les LED en $couleur"
    //% group="Lumières" weight=100
    export function allumer(couleur: CouleurLed5): void {
        demarrer()
        ecrireVoie(VOIE_ROUGE, (couleur & 0xFF0000) ? 0 : MAXI)
        ecrireVoie(VOIE_VERT, (couleur & 0x00FF00) ? 0 : MAXI)
        ecrireVoie(VOIE_BLEU, (couleur & 0x0000FF) ? 0 : MAXI)
    }

    /**
     * Éteint les LED du robot.
     */
    //% blockId=chaabane_robot_eteindre
    //% block="éteindre les LED"
    //% group="Lumières" weight=90
    export function eteindre(): void {
        demarrer()
        ecrireVoie(VOIE_ROUGE, MAXI)
        ecrireVoie(VOIE_VERT, MAXI)
        ecrireVoie(VOIE_BLEU, MAXI)
    }

    /**
     * Luminosité ambiante, de 0 (sombre) à 1023 (très lumineux).
     */
    //% blockId=chaabane_robot_luminosite
    //% block="luminosité"
    //% group="Lumières" weight=80
    export function luminosite(): number {
        return pins.analogReadPin(BROCHE_LUMIERE)
    }
}
