"""Feinmasse für Phase 4, aus den Vektoren der Seiten 5 bis 10 gemessen. Höhen ab Boden des Geschosses, wo nichts anderes steht.
ANNAHMEN enthält, was der Plan nicht zeigt. Diese Werte haben bewusst keine Planseite, siehe MATERIAL.md."""
def g(wert, seite, notiz=None): return {"wert": wert, "seite": seite, "art": "gemessen", **({"notiz": notiz} if notiz else {})}

OEFFNUNGEN = {
    "fenster_oben": g(2.3, 10),
    "fenster_unten": g({"breit": [0.85, 0.85, 0.85], "schmal": [0.95, 0.85, 0.85]}, 10, "ganze Öffnung samt Fensterbank, EG bis 2. OG. Glas 0.15 höher"),
    "sockel": g(0.8, 9, "weiss, bei Haus Nord auf der Balkonseite und an beiden Vorsprüngen vom cremefarbenen Verputz abgesetzt"),
    "fensterbank": g(0.1, 10), "rahmen": g(0.02, 10, "sichtbare Breite neben dem Glas"), "rahmen_unten": g(0.05, 10), "pfosten": g(0.08, 10),
    "sprosse_z": g({"breit": 1.78, "schmal": 1.89}, 10, "breit = 1.40 m Fenster, schmal = 1.00 m"),
    "laibung": g(0.27, 6), "tuer_z": g([0, 2.15], 10), "schwelle": g(0.1, 10),
    "lukarne_z_ueber_eg": g([9.24, 10.64], 10), "lukarne_sprosse_ueber_eg": g(10.21, 10), "lukarne_laibung": g(0.22, 7), "lukarne_blende_ueber_eg": g(9.0, 10),
    "dachbahn_abstand": g(0.25, 10), "dachfenster_mitte_ueber_eg": g(10.03, 10, "Grundriss Seite 7 zeigt rund 10.34, siehe docs/GEBAEUDE.md W9"), "dachfenster_rahmen": g(0.1, 10),
}
LATTEN = {
    "verkleidung": g({"breite": 0.13, "luft": 0.03, "beginn_u": {"eingangsseite": -4.54, "balkonseite": -3.16}, "beginn_seitlich": 0.23}, 10),
    "verkleidung_unten_ueber_eg": g({"eingangsseite": 0.8, "balkonseite": 0.85}, 10), "baender_ueber_eg": g([[2.75, 2.8], [5.5, 5.55]], 10),
    "bruestung": g({"breite": 0.12, "luft": 0.05}, 10), "handlauf": g(0.03, 10),
    "loggia": g({"breite": 0.12, "luft": 0.03, "beginn_v": -4.27}, 9), "dicke": g(0.03, 6),
}
LOGGIA = {
    "tiefe": g(2.3, 7), "tuer": g({"v": [-2.45, 0.35], "z1_ueber_eg": 10.45, "fluegel": 3}, 9), "spitze_ueber_eg": g(12.74, 9, "Oberkante des Lattenfelds an der Firstlinie, seitlich mit 39 Grad fallend"),
    "sims_ueber_eg": g([9.16, 9.24], 9), "sturz_ueber_eg": g([10.71, 10.75], 9), "seitenfenster": g({"ab_giebel": [1.09, 2.07]}, 7, "Höhe im Plan nicht gezeichnet, siehe annahmen"),
}
BLECH = {"rinne": g({"ausladung": 0.12, "hoehe": 0.1, "ueberstand": 0.05}, 9), "fallrohr": g(0.1, 10), "lukarne_rinne_breite": g(3.98, 10)}
BRUESTUNG_EINFAHRT = g({"v": [-8.63, -3.6], "z_ueber_eg": [-0.45, 0.97]}, 9, "Geländer an Sitzplatz und Garten über der Einfahrt")
ANNAHMEN = {
    "notiz": "[OFFEN] im Plan nicht gezeichnet", "vordach_tiefe": 1.5, "loggia_seitenfenster_ueber_eg": [9.1, 10.45], "bruestung_innen": 0.25,
    "fluegelstoss": 0.03, "rahmen_tiefe": 0.06, "glas_dicke": 0.01, "bank_ausladung": 0.03, "dachfenster_aufbau": 0.08, "pv_dicke": 0.04, "pv_fuge": 0.02,
    "boeschung_nordost_ab_giebel": [-0.7, 4],
}
FENSTER_UNTEN_NORD = g([0.95, 0.95, 0.95], 9, "Balkonseite Haus Nord, in allen Geschossen höher als bei Haus Süd")
BOESCHUNG_NORDOST = g([[2.97, 0.87], [1.67, 0.1], [-0.93, 0.1], [-3.58, -2.15]], 9, "[v, Höhe über Boden EG] vor dem Ostgiebel Haus Nord, hinunter zur Einfahrt")
PFLANZHOEHEN = {"notiz": "[OFFEN] Annahme für junge Pflanzung. Seite 9 zeichnet Pflanzen rund 2 bis 2.5 hoch", "nach_krone": [[1.8, 2.5], [3, 4], [4.06, 5]], "strauch": 0.7}
MOEBEL = {"notiz": "[OFFEN] Höhen und Form nicht im Plan, nur der Umriss", "sitzhoehe": 0.45, "tischhoehe": 0.75, "brett": 0.05, "fuss": 0.1, "sitztiefe": 0.3, "tischbreite": 0.75}
