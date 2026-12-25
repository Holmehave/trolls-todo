# Familieopgaver 16.5 / HA 1.5.6 – opgaver og nye ikoner

Denne opdatering samler fem nye gennemsigtige troldeikoner og en pladsbesparende opgaveliste i Home Assistant.

## Nye ikoner i appen

| Type | Nøgle | Beskrivelse |
| --- | --- | --- |
| Opgave | task-18 | Familiesamvær |
| Opgave | task-19 | Fyld vandflasken op |
| Belønning | reward-17 | Penge på skolen |
| Belønning | reward-18 | V-Bucks til Fortnite |
| Belønning | reward-19 | Kørsel |

Ikonerne er små transparente WebP-billeder til både appens ikonvælger og Home Assistant. Appen leverer dem over samme `/pwa/art/...`-API som de eksisterende billeder. For at få dem skal appens Docker-image også opdateres.

## Home Assistant-dashboard

- Titel og gevinst (`🪙`) på samme linje; fjern periode/statuslinjer.
- Kommentarer vises i én linje, kan udvides og foldes sammen med tydelig pil.
- Tommeltot vises også på opgaver, der afventer forældregodkendelse, men er deaktiveret indtil godkendelsen.
- Opgaver bliver i et selvstændigt touch-venligt område med lodret scroll og bevaret position ved opdatering.
- Kortene holder sig inden for visningshøjden, og belønningskarrusellen forbliver nederst.
- Bevarer tema-understøttelse, one-tap-markering, forældregodkendelse, belønningsswipe og fejringsanimationer.

## Installation

1. Opdater Familieopgaver Docker-appen fra hovedbranchen inklusive `pwa/art/` og genbyg containeren.
2. Opdater Home Assistant-integrationen i Markedsplads til `1.5.6-beta.1` og genstart Home Assistant.
3. Genindlæs kiosk-dashboardet. Resource-URL versioneres automatisk.

Skift ikke databasevolumen eller `.env`. Eksisterende opgaver og belønninger bevarer deres ikonvalg.
