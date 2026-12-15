# 1.0.8

- De losse navigatiebalk boven het dashboard is verwijderd op alle vier de pagina’s.
- Gebruik de bestaande dashboardknoppen en het huislogo om te navigeren.
- Paginaspecifieke status en verbindingsproblemen worden onderaan weergegeven.

# 1.0.7

- Eén gedeelde bovenbalk voor Energiecentrale, Accubediening, Laadpaal en Technische details, met het huislogo, ENERGIECENTRALE, de actuele energiestatus, het weer en de klok.
- Onder 800 pixels worden de gegevens over twee regels verdeeld.
- Paginaspecifieke statusinformatie staat bij de navigatie. Tik op het huislogo om naar het overzicht te gaan.

# 1.0.6

- De Astra heeft de laadstekker bij het achterlicht. De kabel is onderdeel van de vaste illustratie.
- Het schild en de tekst voor de deurstatus hebben elk een eigen kolom. Groen betekent vergrendeld, rood ontgrendeld en een vraagteken een onbekende status.
- De vier pagina’s gebruiken hetzelfde blauwe huislogo, ook op het mobiele overzicht.

# 1.0.5

- Nieuwe 3D-overzichten voor Accubediening en Technische details met klok, weer en live meetwaarden.
- Drie Marstek-accu’s met afzonderlijke laadstand, energie, vermogen, temperatuur, Modbus-instellingen, vermogensregelaars en modusknoppen.
- PV, woning en net met meetwaarden per fase. De uitgebreide weergaven zijn uitklapbaar en worden alleen bijgewerkt wanneer geopend.
- De bestaande accuregeling en de laadpaalpagina blijven behouden.

# 1.0.4

- Laadpaalcentrale als subpagina met de goedgekeurde Astra-illustratie. De auto en kabel zijn vaste onderdelen van het beeld.
- Live waarden en bediening voor de ABL eMH1, Astra, fasen, klok en weersverwachting. De energiestroom wordt actief bij een gemeten vermogen boven 20 W. Het lampje volgt de schakelaar.
- Tik op de Astra voor extra informatie en de functie om de auto wakker te maken. De knop Voertuiglocatie opent de tracker in HA of de kaartlink.
- De brede weergave kan horizontaal worden verschoven bij een venster smaller dan 960 pixels. De vaste achtergrond blijft staan bij meetupdates.
- Gecontroleerd met gesimuleerde entiteiten. Geen live opdrachten naar de auto of laadpaal uitgevoerd.

# 1.0.3

- De Laadpaal/Astra-pagina bouwt de volledige hoofdweergave en bediening rechtstreeks in de app op. De HA-kaarthelper kan niet meer de hele pagina blokkeren.
- De bestaande achtergrond, dashboard- en auto-afbeeldingen, meetwaarden, laadpaalschakelaar, maximale laadstroom, klimaatbediening en deurbediening blijven behouden.
- Kilometerstand en label hebben afzonderlijke regels. Batterij- en brandstofmeters en voertuigstatus worden lokaal getekend; statusupdates veranderen alleen de waarden.
- De originele HA-kaart wordt indien beschikbaar apart geladen met een tijdlimiet. Anders blijft de knop naar de HA-kaart werken.
- De vierkolomsindeling schaalt op kleinere schermen; de vaste 3D-lagen en schuifbalkcorrectie van 1.0.1/1.0.2 zijn ongewijzigd.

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
