# trolls-todo

Dansk, selvhostet familieapp med opgaver, coins, belønninger og Home Assistant-integration.

## Funktioner

- Opgaver til børn, gentagelser, ugentlig rotation, kommentarer og tidsrum.
- Opgavegodkendelse, coins, belønninger og indløsningshistorik.
- PWA til mobiltelefoner og tablets.
- Docker-installation og REST API.
- Custom integration til Home Assistant gennem Markedsplads.

## Docker-installation

1. Kopiér `.env.example` til `.env`.
2. Indstil `ADMIN_PASSWORD`, `BIND_IP` og eventuelle API-nøgler.
3. Kør:

```bash
cp .env.example .env
chmod 600 .env
nano .env
docker compose up -d --build
docker compose ps
```

Standardport er `8097`. Brugerdata opbevares i det navngivne Docker-volume `familiedata`. Brug **ikke** `docker compose down -v` ved almindelige opdateringer.

## Home Assistant – Markedsplads

Tilføj `https://github.com/Holmehave/trolls-todo` som et brugerdefineret integrationsrepository i Markedsplads, og installér **trolls-todo**. Under **Indstillinger → Enheder og tjenester** angives serveradresse og `HA_TOKEN` fra `.env`.

Læseintegrationen viser coins, opgaver og belønninger. Den interaktive køkkenskærm understøtter opgaver og belønninger med særskilte handlingsnøgler. Dansk og engelsk understøttes på dashboardet. Fra integration 1.9.2 vises integrationsikonet lokalt i Home Assistant, og næste kalenderbegivenhed forbliver synlig indtil en time efter sluttidspunktet. Kortene kan redigeres visuelt med valg af børn, kalendere (i dag eller næste begivenhed), tekststørrelse og viste sektioner. Fra integration 1.8.0 kan udseendet også redigeres med opacity, tekstskygge, tre lokale børnevenlige skrifttyper, størrelser, baggrundssløring, hjørner, kortkant, kortskygge, animationer og opgaveafstand. Fra integration 1.9.1 kan kortenes baggrundsfarve og opacity tilsidesætte Home Assistant-temaet; troldeknapperne har også hver sin farve, eget gennemsigtigt baggrundslag, størrelse og dybdeskygge. Valgte knapfarver giver altid et farvet skær. De følger det valgte Home Assistant-tema som standard. Fra integration 1.7.0 vises hvert barns dagsopgaver også som en standard `todo.*`-entitet. Brug HA's egne to-do-kort og handlinger til at læse og afkrydse opgaver; forældregodkendelse og mønter håndteres stadig i Trolls. Native afkrydsning kræver app 17.2.0 og børnehandlingsnøglen. Se [dashboardvejledningen](docs/home-assistant-dashboard.md).

## API

Læse-API'et er tilgængeligt med `Authorization: Bearer <HA_TOKEN>`:

```bash
curl -H "Authorization: Bearer DIN_API_NØGLE" \
  http://DIN-SERVER:8097/api/v1/overview
```

Den udvidede v16.1-kode indeholder særskilte skrivehandlinger med egne børne- og forældrenøgler. Se [API-dokumentation](docs/api-v16.1-actions.md). Aktiver ikke skriveadgang på en offentligt tilgængelig eller ukontrolleret kiosk uden adgangskontrol.

## Sikkerhed

Læg **aldrig** `.env`, API-nøgler, adgangskoder, databaser, backupfiler eller private certifikater på GitHub. Sørg for HTTPS på netværk uden for husstanden.

## Projektstatus

Appen og Home Assistant-integrationens nye funktioner afprøves fortsat. Oprettelse og redigering af opgaver, belønninger og medlemmer skal ske i selve appen – ikke fra Home Assistant. Licens tilføjes efter kontrol af rettighederne til kode og grafik.

