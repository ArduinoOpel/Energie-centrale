## 2.0.11
- Oude navigatiebalk verwijderd uit Accubediening en Technische details. De details blijven bereikbaar via de eigen uitklapbare sectie.
- Oude Energiecentrale-knop op de laadpaalpagina verborgen; voertuigbediening blijft behouden.

## 2.0.10
- Nieuwe losse lichttegels in de stijl van de energiemeetwaarden.
- Oude drie navigatieknoppen onder het energieoverzicht verwijderd; de gezamenlijke knoppenbalk blijft staan. Accu's, laadpaal en technische gegevens blijven bereikbaar via de interactieve afbeelding.

## 2.0.9
- Dezelfde knoppenbalk als Woning- en Warmtepompcentrale; bedieningsvensters openen op de huidige pagina.

## 2.0.8
- Betrouwbaardere navigatie van de auto naar de laadpaalpagina via een eenmalig navigatieverzoek in Home Assistant.

## 2.0.7
- Directe navigatie vanuit Woningcentrale naar de laadpaalpagina. Bij normaal openen blijft het energieoverzicht de startpagina. Geen verandering aan de accuregeling.

## 2.0.6
- Eén dynamische vermogensschuif per accu op het 3D-overzicht, volgt de bevestigde laad- of ontlaadmodus. In Auto en Stand-by is de schuif uitgeschakeld.
- Onderste meetrij en navigatie sluiten weer compact aan.

## 2.0.5
- Bediening onder de accu-afbeeldingen geplaatst, met extra verticale ruimte boven de meetwaarden. Werkt ook in portretweergave.
- Schuifregelaars blijven boven het keuzemenu. Onderste meetrij en aanraakzones verschuiven mee.
- Geen wijzigingen in de accuregeling, configuratie of dagtellers.

## 2.0.4
- Directe accubediening op het 3D-overzicht: twee handmatige vermogensschuifregelaars boven het bedrijfsmodus-keuzemenu in elk accuvak.
- Zeven persistente energiedagtellers met lokale middernachtreset, instelbare bronentiteiten en overname van bestaande YAML-dagstanden.
- Dagtellers werken ook zonder actieve accuregelaar. MQTT-publicatie wordt pas handmatig vrijgegeven na verwijderen van de oude YAML-tellers.
- Bij ontbrekende Recorder-beginstand telt de add-on vanaf de eerste geldige meting en markeert de dagstand als onvolledig.
- MQTT-entiteits-ID's worden aangevraagd met dezelfde namen; oude registraties worden niet automatisch verwijderd.

## 2.0.3
- MQTT-apparaten per afzonderlijke accu en fysieke fase, algemene regeling en PV-meters.
- Nederlandse entiteitsnamen, technische waarden onder Diagnose of Configuratie.
- Bestaande MQTT Discovery-topics en unieke entiteits-ID's behouden. Geen verwijdering van historie of entiteiten.

## 2.0.2
- MQTT-broker handmatig instelbaar in het add-onconfiguratietabblad, zoals bij de Daikin-add-on.
- Bij lege MQTT-host blijft automatische Supervisor-detectie actief. Verbinding wordt opnieuw geprobeerd zonder de accuregelaar te blokkeren.
- Log toont MQTT-verbindingsstatus en HTTP-statuscode zonder inloggegevens.

## 2.0.1
- Alle instellingen in het officiële Home Assistant-configuratietabblad van de add-on, niet in het dashboard.
- Lokale eenmalige import uit de bestaande installatie of versie 2.0.0. Na opslaan de add-on herstarten.
- Geen wijziging aan bestaande accuregeling of historische metingen.

## 2.0.0
- Lokale accuregelaar gebaseerd op Energie_balans 1.3.28.
- Configuratiepagina met lokale import, afzonderlijke hysterese voor laden en ontladen, Modbus- en meterinstellingen.
- Bestaande 3D-weergaven, accubediening, laadpaal en technische details behouden.
- MQTT Discovery optioneel; geen automatische verwijdering van entiteitsregistraties of historie.
- Interne regeling standaard uit; oude accuregeling eerst uitschakelen.

### Migratie
1. Maak een volledige Home Assistant-back-up. Laat de oude integratie tijdens de eerste start aanwezig voor de lokale import.
2. Open Configuratie onderaan Energiecentrale en controleer alle verbindingen en meters. De opgeslagen configuratie blijft in de add-on.
3. Schakel de oude accuregeling en concurrerende automatiseringen uit, herstart HA en controleer de fasekoppelingen.
4. Bevestig de koppelingen, schakel de interne regeling in, sla op en herstart de add-on. Controleer alle drie accu's.
5. MQTT-entiteiten kunnen een achtervoegsel krijgen als oude registraties hun naam bezetten. Verwijder geen historie; controleer koppelingen vóór verwijdering van oude software.
