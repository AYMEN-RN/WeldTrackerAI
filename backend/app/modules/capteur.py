from __future__ import annotations

import random


def generer_capteurs() -> tuple[float, float, float, float, str]:
    """Simulate welding IoT sensors: courant, tension, vitesse, temperature, etat."""
    courant = round(random.uniform(85,90), 2)
    tension = round(random.uniform(13,16), 2)
    vitesse = round(random.uniform(55, 60), 2)  # mm/min
    temperature = round(random.uniform(10, 250), 2)


    # 50% de chance de dépassement (simulation défaut)
    if random.random() < 0.5:
        temperature = round(random.uniform(250, 300), 2)
        etat = "ANOMALY"
    else:
        etat = "NORMAL"

    return courant, tension, vitesse, temperature, etat
