# EasyBanking To Actual

A small self-hosted web app that imports bank CSV exports into [Actual Budget](https://actualbudget.org), with readable payee names.

## Features
- Imports directly into your Actual server, or downloads a CSV instead
- Matches bank names to your existing Actual payees and remembers your choices
- "Different each time" option for generic names, such as QR payments between friends
- Turns payments between your own accounts into transfers
- Lets you edit notes, view the full bank details and leave out transactions

## Supported exports
- BNP Paribas Fortis Easy Banking (Dutch-language CSV)
- Revolut (Dutch-language CSV, euro transactions)

Other banks and export languages are not supported yet.

## Run it

```yaml
services:
  easybanking-to-actual:
    image: ghcr.io/milanm-s/easybanking-to-actual:latest
    ports:
      - "8088:80"
    environment:
      ACTUAL_SERVER_URL: "http://your-actual-server:5006"
      ACTUAL_PASSWORD: "your-password"
      ACTUAL_SYNC_ID: "your-sync-id"
      # ACTUAL_ENCRYPTION_PASSWORD: "only for end-to-end encrypted budgets"
    volumes:
      - ./data:/data
    restart: unless-stopped
```

Start it with `docker compose up -d` and open `http://localhost:8088`.

You find the Sync ID in Actual under **Settings > Show advanced settings**. `localhost` in `ACTUAL_SERVER_URL` means this container itself, so use your server's IP address or the Actual container's network name.

## Use it
1. Export a CSV from your bank and drop it on the page.
2. Choose the Actual account to import into.
3. Fill in any missing payees, then click **Import into Actual**.

To create transfers, open the settings (gear icon) and link an IBAN, or an exact bank name, to one of your Actual accounts.

## Security
**The app has no login.** Anyone who can open it can import into your budget. Keep it on your home network or behind a VPN or an authenticating proxy, and do not expose it to the internet.

The `/data` folder holds your saved choices, account numbers and a local copy of your budget, so keep it private.

## Build it yourself
```sh
docker build -t easybanking-to-actual .
```

The API version should match your Actual server. The newest is used by default. To pin it:

```sh
docker build --build-arg ACTUAL_VERSION=26.12.0 -t easybanking-to-actual .
```

If you fork this repository, the included GitHub workflow publishes the image on every push to `main`. Set the repository variable `ACTUAL_VERSION` to pin the version there.

## Disclaimer
This is an unofficial hobby project, not affiliated with BNP Paribas Fortis, Revolut or Actual Budget. Back up your budget before your first import and check the results.

Never commit real bank exports to a repository.