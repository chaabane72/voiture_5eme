// Suivi de ligne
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
