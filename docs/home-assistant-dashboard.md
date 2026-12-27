# Home Assistant dashboard setup

This guide applies to trolls-todo 17.2.4 and Home Assistant integration 1.9.2.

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
- url: /familieopgaver/kitchen-card.js?v=1.9.2
  type: module
```

Update the version query when upgrading a manually managed resource. Do not register duplicate copies. Marketplace can take up to 48 hours to check updates for custom GitHub repositories with a connected GitHub account; check the repository's Marketplace update entity under Settings → Devices & services → Marketplace. See the [official Marketplace documentation](https://www.home-assistant.io/integrations/marketplace/#connecting-github).

### If the visual editor is missing

- Install integration 1.9.2 (not only the Docker app update) and restart Home Assistant.
- Verify under **Settings → Dashboards → Resources** that the module URL is `/familieopgaver/kitchen-card.js?v=1.9.2`. YAML-managed resources must be updated manually. Avoid loading multiple copies of the script.
- Open the dashboard as an administrator, outside kiosk mode, and reload the browser completely (`Ctrl+Shift+R` on desktop). Custom elements from an older script cannot be replaced within the already open page. On Android/iOS, fully close the Home Assistant Companion app (remove it from recent apps; force stop if necessary) and open it again. The card logs its version in the browser developer console (e.g. `Trolls TODO dashboard 1.9.2`).
- Edit the existing card using its own edit button rather than the dashboard's raw YAML editor. Both Trolls cards have graphical editors; switch to the visual editor if currently in code mode.
- If the editor is still unavailable, capture the HA version, integration version and any error displayed by the card editor.

## 4. Individual child card

Open a dashboard, select **Edit dashboard → Add card → trolls-todo – child**. In the visual editor choose the child, optional calendars, calendar display, visible sections and appearance. Save without editing YAML.

For a manually configured card, use:

```yaml
type: custom:familieopgaver-child-card
child_name: Alex
```

Replace Alex with the child's actual name in trolls-todo. Alternatively use `child_id: 1` with the actual numeric member ID instead of child_name.

## 5. Full-screen family dashboard

Create a dedicated dashboard under Settings → Dashboards. Edit its view and select Panel (one card). Add **trolls-todo – full screen**. Use **Add child** to choose each child and optionally configure individual calendars, display settings and appearance. Reorder children with the move buttons. Default appearance applies to all children unless an individual setting overrides it.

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
- **Next event** (`next`): the earliest active, recently ended or upcoming event across the selected calendars, with date and time. It stays visible throughout the event and for one hour after its end (for example 10:00–12:00 remains visible until 13:00). The card then moves to the next event automatically. It queries the previous hour even if Home Assistant already reports a later event, and uses the next-event hint regardless of date. Without a future hint it searches up to 365 days via the calendar API. All-day events use their local-calendar end time.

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

## Appearance (integration 1.9.1)

Open **Appearance** in the child's visual editor, or **Default appearance** in the family card editor. Each child also has a collapsible **Individual appearance** section; any changed setting overrides the family default for that child. **Use family defaults** removes those overrides without affecting the child, calendar or visibility settings. **Reset appearance** restores the standard appearance.

- Choose **Home Assistant theme**, **Bubblegum Sans**, **Chewy**, or **Lilita One** for body text and independently for headings. Headings can also use the body font. The preview shows the selected fonts. The three playful fonts are delivered by Home Assistant itself, include Danish letters and require no external font service. Their original licenses are in `custom_components/familieopgaver/fonts/`.
- **Card background color** defaults to the active Home Assistant theme. Select any custom color to override it, or use the theme color to reset. **Background opacity** (0–100%) affects only Trolls' own background layer, not avatars, images, text or controls. The HA card itself is made transparent so that the theme cannot cover the opacity layer. **Text shadow** defaults to Auto (active when opacity is below 100%); choose On or Off, and adjust the shadow strength. The shadow contrasts with the current theme's primary text color.
- Adjust text (70–150%), avatar and icon size (60–140%), background blur (0–20 px), corner radius (theme default or 0–40 px), spacing between chores (0–24 px), card border, card shadow and animations. Border and card shadow use the current HA theme when enabled. When animations are disabled, transitions and smooth scrolling stop and celebration feedback remains static. Larger sizes may require more space on small screens.
- **Troll action buttons:** task completion and reward requests use the full-size transparent troll artwork, without a border or text when the artwork is available. Set each button's color independently using a native color picker, choose button background opacity (0–100%, default 0%), action troll size (60–150%, defaults to the regular icon scale), and toggle the optional depth shadow (on by default). A custom color always produces a visible colored glow, even with no background or depth shadow. Raising the opacity fills a separate background layer behind the artwork. Trolls explicitly resets the action buttons' own theme styling, so their background settings do not depend on HA's button styles or CSS color-mix support. Use theme color clears the custom color. The trolls themselves are never recolored. Button labels remain accessible and fall back to text if the artwork is missing.
- Existing cards retain their previous appearance settings; image action buttons now have transparent backgrounds by default. No Docker app upgrade is needed for appearance settings. Parent approval and affordability checks are unchanged.

Optional YAML example:

```yaml
type: custom:familieopgaver-family-card
card_background_color: "#26313c"
background_opacity: 30
text_shadow: auto
shadow_strength: 75
font_family: bubblegum
heading_font_family: chewy
font_scale: 1.0
avatar_scale: 1.0
icon_scale: 1.0
task_action_color: "#4caf50"
reward_action_color: "#e8ae42"
action_background_opacity: 0
action_icon_scale: 1.0
action_icon_shadow: true
background_blur: 5
corner_radius: -1 # Home Assistant theme
show_card_border: false
show_card_shadow: true
animations: true
task_spacing: 12
children:
  - Alex
  - child_name: Sam
    font_family: theme
    heading_font_family: body
    background_opacity: 75
```

All settings are optional; `card_background_color` defaults to the theme (empty string), and `background_opacity` defaults to 100. Opacity 0 means fully transparent, opacity 100 means fully opaque. `text_shadow` accepts `auto`, `true`, or `false`. Use `-1` for the theme's corner radius. For an individual card the same settings are placed at the top level.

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


## Native Home Assistant to-do lists

Integration 1.7.0 adds a standard `todo.*` entity for every child, alongside the existing sensors and custom cards. Find the entities in the integration's device list or the **To-do lists** page in Home Assistant. The actual entity ID is assigned by Home Assistant.

- Today's chores appear in the built-in To-do list card and can be retrieved with `todo.get_items`. Titles, comments, due date and time-slot information are included.
- Marking an item completed with `todo.update_item` submits the same action as the Trolls dashboard. It requires the existing child action token and app 17.2.0 or later. No parent token is required.
- Submitted chores requiring approval appear completed in the native list, with an “Awaiting parent approval” description. Approval and coin awards remain in Trolls. A rejected request becomes open again after refresh. A pending request can be unchecked; approved chores cannot be reopened through Home Assistant.
- All scheduled chores for today are included, even when their time slot is not active. The app rejects completion outside the allowed window or for an outdated occurrence. Native HA cannot disable each individual item's checkbox based on the time slot.
- New children get their own lists. Each day's recurring chore has its own occurrence UID. This is a daily list, not a copy of the full future schedule.
- Create, rename, delete, reschedule and configure recurring chores in Trolls. These configuration operations are intentionally not supported from the native list. Existing tokens and family data are unchanged.

Example standard card (replace the entity ID with the one from your installation):

```yaml
type: todo-list
entity: todo.alex_chores
```

Example action for an automation that checks the same child list as other HA to-do integrations:

```yaml
action: todo.get_items
target:
  entity_id:
    - todo.alex_chores
    - todo.shopping_list
data:
  status:
    - needs_action
response_variable: open_items
```

For `todo.update_item`, use the item's UID from `todo.get_items` to avoid ambiguity between chores with identical names. Example:

```yaml
action: todo.update_item
target:
  entity_id: todo.alex_chores
data:
  item: "1:10:2026-12-25"
  status: completed
```

The example UID is illustrative; fetch today's actual UID before updating an item. Use Home Assistant automations to coordinate multiple to-do integrations. Lists are not automatically copied or merged between different providers. An automation that must wait for **parent approval** should use the existing completed/pending sensors rather than native checklist status.

See [Home Assistant to-do list documentation](https://www.home-assistant.io/integrations/todo/) for the standard actions and dashboard.

