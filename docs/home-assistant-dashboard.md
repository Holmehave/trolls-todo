# Home Assistant dashboard setup

This guide applies to trolls-todo 17.1.0 and Home Assistant integration 1.6.0.

## 1. Connect the integration

- Install trolls-todo from your custom integration marketplace using https://github.com/Holmehave/trolls-todo.
- Restart Home Assistant and add trolls-todo under Settings → Devices & services.
- Enter the base URL of your app, for example `http://192.168.1.50:8097`, and the read token (`HA_TOKEN` in the app's .env file).
- Ensure Home Assistant can reach the app. For separate hosts, configure BIND_IP appropriately and restrict access to trusted networks.

## 2. Enable interactive actions (optional)

Set a separate strong `HA_CHILD_ACTION_TOKEN` in the app's .env file and recreate the app container. Open the integration's configuration options in Home Assistant and enter the same child action token. Leave the parent action token empty for a child-facing dashboard; approve chores and reward requests in the app. Never put tokens or passwords in dashboard YAML.

## 3. Dashboard resources

The integration automatically registers and updates its JavaScript resource in Lovelace storage mode. If you manage resources in YAML, add the following resource to your existing Lovelace resources configuration:

```yaml
- url: /familieopgaver/kitchen-card.js?v=1.6.0
  type: module
```

Update the version query when upgrading a manually managed resource. Do not register duplicate copies.

## 4. Individual child card

Open a dashboard, select **Edit dashboard → Add card → trolls-todo – child**. In the visual editor choose the child, optional calendars, calendar display, visible sections and text size. Save without editing YAML.

For a manually configured card, use:

```yaml
type: custom:familieopgaver-child-card
child_name: Alex
```

Replace Alex with the child's actual name in trolls-todo. Alternatively use `child_id: 1` with the actual numeric member ID instead of child_name.

## 5. Full-screen family dashboard

Create a dedicated dashboard under Settings → Dashboards. Edit its view and select Panel (one card). Add **trolls-todo – full screen**. Use **Add child** to choose each child and optionally configure individual calendars, display settings and text size. Reorder children with the move buttons. The default text size applies to children without an individual override.

Existing name-only YAML remains supported:

```yaml
type: custom:familieopgaver-family-card
children:
  - Alex
  - Sam
  - Jamie
  - Taylor
```

Choose your own children. The family layout fits up to four columns and adds rows for larger families.

Alternatively, for a new empty dashboard, use the raw configuration editor and paste this complete example:

```yaml
views:
  - title: Family
    path: family
    type: panel
    cards:
      - type: custom:familieopgaver-family-card
        children:
          - Alex
          - Sam
          - Jamie
          - Taylor
```

Do not replace an existing dashboard configuration unless you intend to remove its other views.

## 6. Optional per-child calendars

Select one or more existing `calendar.*` entities in the visual editor for each child. No new calendar integration is required. The two display modes are:

- **Today** (`today`): all events overlapping the current Home Assistant local day, sorted by start time, including all-day events.
- **Next event** (`next`): the earliest upcoming event across the selected calendars, with date and time. The card uses the next-event information reported by Home Assistant regardless of date; if an event is currently in progress or the provider exposes no next event, it searches the next 365 days via the calendar API.

The calendar section is hidden if no calendar is selected or **Show calendar** is disabled. Read access is governed by the signed-in Home Assistant account. Calendar titles and times are displayed only in Home Assistant and never sent to the trolls-todo app. An unavailable calendar does not stop chores or rewards from working.

### YAML example (optional)

```yaml
type: custom:familieopgaver-family-card
font_scale: 1.0
children:
  - child_name: Alex
    calendar_entities:
      - calendar.school
      - calendar.sports
    calendar_mode: today
  - child_name: Sam
    calendar_entities:
      - calendar.family
    calendar_mode: next
    show_rewards: false
    font_scale: 0.9
  - Jamie
```

For an individual child card, use the same child settings at the top level, with `type: custom:familieopgaver-child-card`. Select a child by `child_name` or `child_id`; `calendar_mode` defaults to `today`. Optional settings `show_avatar`, `show_coins`, `show_tasks`, `show_rewards` and `show_calendar` default to true; `font_scale` defaults to 1.0 (70–150%).

## 7. Wall-mounted touchscreens

- Use a landscape display, ideally 1920 × 1080 or larger.
- The family card uses four columns above 1450 CSS pixels, two columns at smaller widths and one column at 680 CSS pixels or below. Browser zoom and display scaling affect these breakpoints.
- The card inherits the active Home Assistant theme; no specific third-party theme is needed.
- Use a dedicated non-administrator Home Assistant account for a shared touchscreen. Keep parent credentials private.
- Open the dedicated dashboard in your browser's kiosk or full-screen mode if desired.

## 8. Daily use

The cards show avatars, coin balances, today's available chores and rewards. Chores are sorted by time of day; expired and non-open chores are hidden. Children can submit completions and request rewards when actions are enabled. Parents approve requests in trolls-todo. Dashboard language follows the app's system language (Danish or English).

## Troubleshooting

- Custom element not found: check dashboard resources, restart Home Assistant and refresh the browser.
- No family data: check the app URL, network connectivity and read token.
- Child not found: check the configured name or ID.
- Actions fail: check the child action token and the app's action permissions.
- Old artwork or layout: update the integration and reload the dashboard, clearing browser cache if needed.

The internal integration domain and card types retain the name familieopgaver for compatibility.
