# Trump Accounts ($TA) - Ethereum Mainnet / Uniswap V3 site

Static site, no build step. Open index.html or serve the folder.

## Update when CA / socials arrive
Edit the config block at the top of js/main.js:
- CONTRACT_ADDRESS  (Ethereum 0x... address; buy, chart, explorer links and live stats are built from it)
- X_URL, TELEGRAM_URL (empty = button hidden)

## Tools (not shipped)
- tools/build-assets.sh  rebuilds assets/kit, icons and og image from tools/*.html (Chrome + PIL)
- tools/shot.sh          renders previews/ (hero, full, mobile)
- ref/                   source token image (250px) and research notes
