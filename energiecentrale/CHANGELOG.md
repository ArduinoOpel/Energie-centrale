# 1.0.2

- De breedte van het 3D-overzicht wordt bepaald door CSS, niet telkens uit de actuele schermbreedte minus schuifbalken berekend.
- De vaste beeldverhouding voorkomt een terugkoppeling tussen horizontale en verticale schuifbalken.
- De ruimte voor een verticale schuifbalk blijft stabiel in browsers die scrollbar-gutter ondersteunen. Scrollen blijft mogelijk.
- Mobiele indeling en desktopindeling gebruiken de viewport inclusief scrollbar om te wisselen. De vorige optimalisatie van vaste beeldlagen blijft behouden.
- Geen wijziging aan resolutie, kleuren, grafische inhoud, live updates of bediening.

# 1.0.1

- De 3D-achtergrond, vaste leidingkoppelingen en grafische definities worden éénmaal opgebouwd en blijven als vaste SVG-lagen staan.
- Live meetwaarden, klok, energiestromen, ventilator en verlichting blijven op dezelfde manier zichtbaar en worden iedere seconde bijgewerkt.
- Mobiele uitsneden gebruiken dezelfde bewaarde afbeeldingslagen. Alleen een wijziging van de schermindeling kan nieuwe vaste DOM-lagen nodig maken.
- De afbeeldingsbestanden met inhoudshash mogen lokaal in de browsercache blijven.
- Grafische inhoud van het oorspronkelijke dashboard, accubediening, laadpaal/Astra, technische details en Energie_balans-regeling ongewijzigd.
