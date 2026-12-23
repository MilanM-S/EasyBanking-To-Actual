# EasyBanking To Actual

Converts a Dutch-language Belgian bank export (semicolon separated) into a CSV for Actual Budget.
It imports into your Actual server through the official API. Never commit real bank exports to this repository.

## 1. Publish with GitHub
Put all files in your repository (including `.github/workflows/`) and wait for the **Actions** run to turn green.
Make the package public, or `docker login ghcr.io` on Unraid. The image contains no passwords or data.

The API version should match your Actual server. The build uses the newest one. To pin it, add a repository
variable `ACTUAL_VERSION` (Settings > Secrets and variables > Actions > Variables), e.g. your server's version number, and rebuild.

## 2. Run on Unraid
Docker tab > edit or add the container:
- Repository: `ghcr.io/YOUR_GITHUB_NAME/easybanking-to-actual:latest`
- Port: container `80`, host `8088`
- Path: container `/data`, host `/mnt/user/appdata/easybanking-to-actual`
- Variable `ACTUAL_SERVER_URL`: e.g. `http://YOUR_UNRAID_IP:5006`
- Variable `ACTUAL_PASSWORD`: your Actual server password
- Variable `ACTUAL_SYNC_ID`: in Actual, Settings > Show advanced settings > Sync ID
- Variable `ACTUAL_ENCRYPTION_PASSWORD`: only if the budget is end-to-end encrypted

**The app has no login of its own.** Anyone who can open it can import into your budget, so keep it on your
home network or behind a VPN, never open to the internet.
