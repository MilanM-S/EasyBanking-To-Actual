# EasyBanking To Actual

Converts a Dutch-language Belgian bank export (semicolon separated) into a CSV for Actual Budget.
Conversion happens in the browser. Never commit real bank exports to this repository.

## Payees and notes
Export your payees from Actual and load the file once. Clear matches are filled in; you choose the rest.
Your choices are remembered in this browser (per address), not on the server. Notes can be edited before downloading.

## 1. Publish with GitHub
1. Create a repository, for example `easybanking-to-actual`, with `main` as its branch.
2. Upload these files, keeping the folder `.github/workflows/`. It is hidden on some computers.
   With git: `git init -b main && git add . && git commit -m init`, add your remote, then `git push -u origin main`.
3. Wait for the run on the **Actions** tab to turn green.
4. Open the new package (your profile > Packages) > Package settings > set visibility to **Public**,
   so Unraid can pull it without logging in. The image holds only the web page, no data.
   To keep it private, run `docker login ghcr.io` on Unraid with a token that has `read:packages`.

## 2. Run on Unraid
Docker tab > **Add Container**:
- Name: `easybanking-to-actual`
- Repository: `ghcr.io/YOUR_GITHUB_NAME/easybanking-to-actual:latest` (all lowercase)
- Network type: Bridge
- WebUI: `http://[IP]:[PORT:80]/` (advanced view)
- Add a Port: container port `80`, host port `8088` (or any free one)

Apply, then open `http://your-unraid-ip:8088`.
After you push a change, use **Check for Updates** on the Docker tab.

## 3. Import into Actual
Open the account > **Import** > choose the `_actual.csv` file. Check that Date, Payee, Notes and
Amount are matched to the same-named fields and the date format is YYYY MM DD.
