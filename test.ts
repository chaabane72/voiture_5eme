// Suivi de ligne
basic.forever(function () {
    if (chaabaneRobot.deuxCapteurs(CouleurSol.Noir)) {
        chaabaneRobot.deplacer(MouvementRobot.Avance, 50)
    } else if (chaabaneRobot.ligne(CouleurSol.Noir, CouleurSol.Blanc)) {
        chaabaneRobot.deplacer(MouvementRobot.TourneGauche, 50)
    } else if (chaabaneRobot.ligne(CouleurSol.Blanc, CouleurSol.Noir)) {
        chaabaneRobot.deplacer(MouvementRobot.TourneDroite, 50)
    } else {
        chaabaneRobot.arreter()
    }
})
