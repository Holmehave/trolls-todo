# REST API – sikre skrivehandlinger

Dette dokument beskriver API'et fra trolls-todo 17.2.0. Filnavnet er bevaret, så eksisterende links fortsat virker.

## Adgang og sikkerhed

- `HA_TOKEN`: nøgle til læsning af API-data.
- `HA_CHILD_ACTION_TOKEN`: særskilt token til `complete`, `cancel-completion` og `redeem`. Den betroede Home Assistant-integration kan indsende en handling uden barnets adgangskode. Forældregodkendelse og reglerne for tidsrum gælder fortsat.
- `HA_PARENT_ACTION_TOKEN`: administrator-token til godkendelse, justering af coins, belønningers udlevering/refundering samt handlinger på vegne af børn. **Må aldrig lægges ind på en åben køkkenskærm.**
- Udfyld aldrig disse nøgler i GitHub, YAML-eksempler eller screenshots.
- Brug HTTPS til API'et, hvis data sendes over ikke-betroede netværk. Ved HTTP på et lokalt netværk er trafikken ikke krypteret.
- Handlingsnøglerne konfigureres i Home Assistants integration, ikke i kortet. En bruger med adgang til at styre en native to-do-entitet kan indsende en børnehandling, hvis børnehandlingsnøglen er konfigureret.
- Udførelse/godkendelse og køb genbruger den eksisterende forretningslogik og database-transaktioner.

## API-endpoints

Alle kræver `POST`, `Content-Type: application/json` og `Authorization: Bearer <RELEVANT_TOKEN>`.

| Endpoint | Tilladelse | JSON |
|---|---|---|
| `/api/v1/actions/complete` | Børnehandlingsnøgle | `{"child_id":4,"task_id":6,"day":"2026-12-25"}` |
| `/api/v1/actions/cancel-completion` | Børnehandlingsnøgle | `{"child_id":4,"task_id":6,"day":"2026-12-25"}` |
| `/api/v1/actions/redeem` | Børnehandlingsnøgle | `{"child_id":4,"reward_id":2,"request_id":"32-hex-tegn"}` |
| `/api/v1/actions/parent-complete` | Forælder | `{"child_id":4,"task_id":6}` |
| `/api/v1/actions/approve` | Forælder | `{"child_id":4,"task_id":6,"day":"2026-12-25"}` |
| `/api/v1/actions/reject` | Forælder | Samme som approve |
| `/api/v1/actions/adjust-coins` | Forælder | `{"child_id":4,"delta":5}` |
| `/api/v1/actions/deliver` | Forælder | `{"redemption_id":1}` |
| `/api/v1/actions/refund` | Forælder | `{"redemption_id":1}` |

Brug dato og opgave-ID fra den aktuelle oversigt. For native HA-to-do-handlinger er `day` den konkrete forekomst af opgaven; forældede datoer afvises. Ældre kioskkort kan stadig kalde `complete` uden `day`, og appen bruger så dagens dato.

`cancel-completion` kræver dagens dato og kan kun trække en afventende godkendelse tilbage. Godkendte opgaver og tildelte coins ændres aldrig af denne handling.

Brug en **ny tilfældig 32-tegns hexadecimal `request_id` per bevidst køb**. Genbrug præcis samme ID ved genforsøg på grund af netværksfejl; et gentaget ID resulterer ikke i endnu en opkrævning. Belønningen kræver fortsat forældregodkendelse.

`complete` anvender eksisterende tidsregler, og `parent-complete` tillader forældrenes direkte gennemførsel. `approve` og `reject` virker kun på afventende godkendelser. Ved indløsning kontrolleres aktiv belønning, målgruppe og saldo atomisk.

## Eksempel på read-only API

```bash
curl -H "Authorization: Bearer DIN_LÆSE_NØGLE" \
  http://DIN-SERVER:8097/api/v1/overview
```

Oversigten indeholder nu `todo_actions`, som angiver støtte til native HA-to-do-handlinger. Der er fortsat ingen oprettelse/redigering/sletning af opgaver, belønninger eller familiemedlemmer gennem dette API. Se [dashboardvejledningen](home-assistant-dashboard.md) for native HA-to-do-entiteter.
