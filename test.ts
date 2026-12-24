// Suivi de ligne
basic.forever(function () {
    if (chaabaneRobot.ligne(CouleurSol5.Noir, CouleurSol5.Noir)) {
        chaabaneRobot.deplacer(Mouvement5.Avance, 50)
    } else if (chaabaneRobot.ligne(CouleurSol5.Noir, CouleurSol5.Blanc)) {
        chaabaneRobot.deplacer(Mouvement5.PivoteGauche, 50)
    } else if (chaabaneRobot.ligne(CouleurSol5.Blanc, CouleurSol5.Noir)) {
        chaabaneRobot.deplacer(Mouvement5.PivoteDroite, 50)
    } else {
        chaabaneRobot.arreter()
    }
})
