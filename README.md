# BigMack Computer & IT Support website

Static site for BigMack Computer & IT Support (Red Deer, Alberta). No build step.

- `index.html`: the whole page. Sections: header, What is wrong?, services, hours and location, common questions, contact.
- `assets/site.css`: all styles. Colours and fonts are variables at the top.
- `assets/site.js`: menu, open or closed status, the What is wrong? buttons, the contact form, copy and share.
- `assets/logo.svg`: logo mark (B on a pulse), also the favicon.
- `404.html`: shown for a wrong address.

## How the interactive parts work
- **Open or closed:** `HOURS` at the top of `site.js` holds the opening hours in Alberta time. If the hours change, update `HOURS`, the hours table in `index.html`, the "When can I reach you?" answer, and `openingHours` in the head.
- **Contact form:** there is no server. The form opens WhatsApp, or the visitor's email app, with the message filled in. The phone number and email address are at the top of `site.js`.
- **What is wrong?:** each button scrolls to a service card (`data-go`) or starts a message (`data-ask`).

## Still to confirm with the owner
- **Service 04, TV and Home Setup:** hidden in an HTML comment in `index.html` until he confirms what it covers. When restored, also add it to the form's service list.
- **Review:** hidden in an HTML comment until he supplies one from a computer repair customer.
- **Hours:** the old site said both 24/7 and Sunday to Friday 8:00 a.m. to midnight, Saturday 9:00 a.m. to 5:00 p.m. The site uses the second.
- **Email:** `bigmacktv@outlook.com` was taken from the old site.
- **Ways to pay:** debit, credit card, PayPal, and cash were taken from the old site's settings.
- **Photos:** `repair.jpg` and `desk.jpg` came from the old UENI site. Confirm he may reuse them, or replace them with his own.

## Publishing (GitHub Pages and Porkbun)
1. Create a public repository and push these files to `main`.
2. Repository Settings > Pages > Deploy from branch > `main`, folder `/ (root)`.
3. Add a file named `CNAME` containing the domain (for example `bigmackanditsupport.com`).
4. In Porkbun DNS: an `ALIAS` (or four `A` records to GitHub Pages) for the root, and a `CNAME` for `www` pointing to `<username>.github.io`.
5. Back in Settings > Pages, enter the custom domain and enable Enforce HTTPS.

## Writing conventions
Serial comma, Canadian spelling, no dashes, no contractions. Reuse the owner's original sentences where they meet these rules.
