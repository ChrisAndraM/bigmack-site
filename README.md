# BigMack Computer & IT Support website

Static site for BigMack Computer & IT Support (Red Deer, Alberta). No build step.

- `index.html`: the whole page (design "A+" from the mock-ups)
- `assets/site.css`, `assets/site.js`: base styles and the contact form script
- `assets/logo.svg`: logo mark (B on a pulse), also the favicon

## Before going live
Search `index.html` for square brackets and replace each placeholder:
- `[EMAIL ADDRESS]` in the footer
- `[REVIEW FROM A COMPUTER REPAIR CUSTOMER]` and `[CUSTOMER NAME]`
- `[CONFIRM: TV mounting, streaming device setup, and home Wi-Fi]` in service 04 and its "What is wrong?" card
- Hours: the old site said both 24/7 and Sunday to Friday 8:00 a.m. to midnight, Saturday 9:00 a.m. to 5:00 p.m. The page and the `openingHours` data in the head use the second.
- Photos: `repair.jpg` and `desk.jpg` came from the old UENI site. Confirm he may reuse them, or replace them with his own.

## Publishing (GitHub Pages and Porkbun)
1. Create a public repository and push these files to `main`.
2. Repository Settings > Pages > Deploy from branch > `main`, folder `/ (root)`.
3. Add a file named `CNAME` containing the domain (for example `bigmackanditsupport.com`).
4. In Porkbun DNS: an `ALIAS` (or four `A` records to GitHub Pages) for the root, and a `CNAME` for `www` pointing to `<username>.github.io`.
5. Back in Settings > Pages, enter the custom domain and enable Enforce HTTPS.

## Writing conventions
Serial comma, Canadian spelling, no dashes, no contractions. Reuse the owner's original sentences where they meet these rules.
