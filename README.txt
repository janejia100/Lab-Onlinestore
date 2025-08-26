Jane Jia's Cookie Company — Lab Demo Site
===============================================

This is a fully self-contained static website intended for a Windows 11 lab.
It includes HTML, CSS, JavaScript, and SVG assets. No internet connection or server is required.

How to run
----------
1) Unzip the ZIP file you downloaded.
2) Double-click `index.html` to open it in your browser (Edge/Chrome/Firefox).
   - All pages are local: `products.html`, `cart.html`, `checkout.html`, `about.html`, `contact.html`.
   - The cart uses `localStorage` to persist items in your browser.
3) OPTIONAL: If your browser has strict local file policies and you experience issues, you can run a simple local server:
   - PowerShell:  `python -m http.server 8000`
   - Then browse to: http://localhost:8000 and open `index.html`.

Structure
---------
/assets/css/styles.css     → styles
/assets/js/app.js          → simple store logic (products, cart, checkout)
/assets/img/*.svg          → placeholder images & logo
index.html                 → home
products.html              → list + search + filter + sort
cart.html                  → cart with qty updates
checkout.html              → simple form; creates a fake confirmation number
thankyou.html              → confirmation page
about.html, contact.html   → basic informational pages

Notes
-----
- Prices, products, and orders are simulated for education only.
- Tax is calculated at 13% HST (Ontario) for demonstration.
- You may extend the product array in `assets/js/app.js`.
