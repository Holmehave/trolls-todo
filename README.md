# trolls-todo

A self-hosted family chore and reward app with a playful troll theme and Home Assistant integration.

[Dansk vejledning](README.da.md)

## Features

- Assign chores to children, with recurring schedules, weekly rotation, comments and time slots.
- Earn coins, redeem rewards and approve completed chores.
- Install the progressive web app (PWA) on phones and tablets.
- Run locally with Docker and connect through a REST API.
- Display interactive family dashboards in Home Assistant, with optional per-child calendars, visual card configuration and standard Home Assistant to-do lists.
- Choose one shared language in the parent settings. English is the default for new installations.

## Docker installation

Download or clone this repository, then run the following commands in its directory:

```bash
cp .env.example .env
chmod 600 .env
nano .env
docker compose up -d --build
docker compose ps
```

Set `ADMIN_PASSWORD`, `BIND_IP` and any required API tokens in `.env`. The default port is 8097. Open `http://YOUR-SERVER:8097` using the configured bind address.

Family data is stored in the named Docker volume `familiedata`. Back up your data before upgrading. Never run `docker compose down -v` during a routine update.

## Home Assistant

Add https://github.com/Holmehave/trolls-todo as a custom integration repository in your marketplace and install **trolls-todo**. In Settings → Devices & services, configure the app server URL and the `HA_TOKEN` from your environment file.

The integration exposes coins, chores, rewards and one native Home Assistant to-do list per child. Use standard to-do cards and actions to read chores and submit completions; task configuration and parent approvals stay in Trolls. Interactive child and family cards support completing chores and requesting rewards when the appropriate action credentials are configured. Parent approval remains in the app.

Existing integration identifiers and card types remain unchanged for compatibility.

See the [Home Assistant dashboard setup guide](docs/home-assistant-dashboard.md) for visual configuration, optional YAML examples, touchscreen setup and troubleshooting.

## REST API

```bash
curl -H "Authorization: Bearer YOUR_API_TOKEN" \
  http://YOUR-SERVER:8097/api/v1/overview
```

Read and write actions use separate credentials. See the [API action reference (Danish)](docs/api-v16.1-actions.md). Do not enable write access on an uncontrolled or publicly accessible kiosk.

## Security

Never commit environment files, credentials, databases, backups or private certificates. Use HTTPS when accessing the app outside your trusted local network.

## Development status

Version 17.2.4 supports Danish and English, with English as the default for new installations. The PWA includes new installation icons. Home Assistant integration 1.9.2 includes local brand icons and retains the next calendar event until one hour after it ends. It supports both languages and configurable card appearance (opacity, adaptive text shadows, three local playful fonts, sizes, blur, corners, borders, shadows, animations and task spacing), including independent card background color and opacity overrides and transparent full-size troll action buttons with independent colors, background opacity, size and shadow/glow. Additional languages are planned. Licensing is pending a review of code and artwork rights; public repository access does not imply an open-source license.

