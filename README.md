# FLAME & FORK

A premium 3D restaurant website. **This is a fictional restaurant, built as a portfolio concept by WebCraft AI. It is not a real business or client website.**

Plain HTML, CSS and JavaScript. No build step, no installation, no API keys, no paid services.

## Folder structure

```
flame-and-fork/
├── index.html                  The whole page
├── css/
│   └── style.css               All styling (colours are at the top)
├── js/
│   ├── config.js               ★ WhatsApp number, address, phone, hours, social links
│   ├── menu-data.js            ★ Dishes, offers, prices, photos
│   ├── cart.js                 Cart logic and WhatsApp message
│   ├── main.js                 Navigation, filters, cart panel, form, scroll effects
│   └── burger3d.js             The 3D burger and floating ingredients
├── vendor/
│   ├── three.min.js            Three.js r149 (free, MIT)
│   ├── gsap.min.js             GSAP 3 (free)
│   └── ScrollTrigger.min.js    GSAP scroll plugin (free)
├── assets/
│   ├── favicon.svg
│   ├── og-image.jpg            Preview image for link sharing
│   ├── photo-fallback.svg      Shown if a photo ever fails to load
│   └── fonts/                  Young Serif + Figtree (free, OFL)
├── netlify.toml                Netlify settings
└── README.md                   This file
```

The two files marked ★ are the only ones you need for everyday changes.

## 1. Run it on your computer

1. Unzip the download (Windows: right-click > Extract All. Mac: double-click).
2. Open the `flame-and-fork` folder.
3. Double-click `index.html`. It opens in your browser. That's it.

You need internet to see the food photos. Everything else works offline.

Optional, for live editing: open the folder in VS Code, install the "Live Server" extension and click **Go Live**.

## 2. Customise it

Open the file in Notepad, TextEdit (plain text) or VS Code, edit, save, refresh the browser.

| I want to change | File | What to edit |
|---|---|---|
| WhatsApp number | `js/config.js` | `whatsappNumber: "919876543210"` (country code + number, digits only) |
| Address, phone, hours | `js/config.js` | `address`, `phone`, `hours` |
| Map location | `js/config.js` | `mapQuery: "Restaurant name, City"` |
| Instagram etc. | `js/config.js` | paste links inside `social` |
| Dishes and prices | `js/menu-data.js` | `name`, `desc`, `price` |
| A dish photo | `js/menu-data.js` | put the file in `assets/`, set `image: "assets/your-photo.jpg"` |
| Gallery / About photos | `index.html` | the `src` of the matching `<img>` |
| Colours | `css/style.css` | the values under `:root` |

### How WhatsApp ordering works
- **Number empty (default, demo mode):** WhatsApp opens with the order typed out and asks you to pick a chat.
- **Number filled in:** WhatsApp opens a chat with that number, order typed out.
- In both cases the customer must press **Send**. The site never claims an order was placed. There is no payment processing.

## 3. Upload to GitHub (no commands needed)

1. Create a free account at https://github.com and sign in.
2. Click **+** (top right) > **New repository**.
3. Name it `flame-and-fork`, choose **Public**, click **Create repository**.
4. On the next page click **uploading an existing file**.
5. Open your `flame-and-fork` folder, select **everything inside it** and drag it into the browser. Upload the contents, not the folder itself: `index.html` must be at the top level.
6. Wait for all files to appear, then click **Commit changes**.

## 4. Deploy on Netlify

**Option A: from GitHub (updates automatically)**
1. Sign up at https://app.netlify.com with your GitHub account.
2. Click **Add new project** (or **Add new site**) > **Import an existing project** > **GitHub**.
3. Choose the `flame-and-fork` repository.
4. Leave **Build command** empty. Set **Publish directory** to `.` if it asks.
5. Click **Deploy**. You'll get a link like `https://something.netlify.app`.

**Option B: drag and drop (fastest)**
1. Go to https://app.netlify.com/drop
2. Drag the `flame-and-fork` folder onto the page.

The code adds no Netlify badge or hosting branding.

**After deploying:** in `index.html`, change the two `assets/og-image.jpg` values in the meta tags to the full address (`https://your-site.netlify.app/assets/og-image.jpg`). WhatsApp and LinkedIn need the full address to show the preview image.

## 5. Testing checklist

### Desktop / laptop
- [ ] Burger floats and turns slowly
- [ ] Moving the mouse shifts the scene (parallax)
- [ ] Scrolling down pulls the burger apart into layers
- [ ] All six navigation links go to the right section
- [ ] All food, gallery and about photos load
- [ ] Each category filter shows the right dishes
- [ ] "Add to Order" increases the count in the navbar
- [ ] In the order panel: `+`, `−`, Remove and Clear order all work
- [ ] Subtotal is correct
- [ ] "Order on WhatsApp" opens WhatsApp with items, quantities and total
- [ ] Contact form flags empty fields and says it is a demo
- [ ] "Open in Google Maps" opens the map

### Mobile / tablet
- [ ] Menu button opens navigation, and it closes after you pick a link
- [ ] No sideways scrolling
- [ ] Text is readable without zooming
- [ ] Buttons are easy to tap
- [ ] Order panel opens and closes
- [ ] WhatsApp opens the app
- [ ] Scrolling feels smooth
- [ ] Check once in portrait and once in landscape

### Accessibility and fallbacks
- [ ] With "Reduce motion" on in system settings, the burger stays still
- [ ] You can reach buttons and links with the Tab key
- [ ] After a refresh, items in the order are still there

## Notes on assets

- **3D:** The burger and ingredients are modelled in code with Three.js (no downloaded model). They look like a polished 3D render, not a photograph. On phones the scene uses fewer particles and no shadows. If WebGL is unavailable, the site shows a burger photo with layered CSS 3D animation instead.
- **Photos:** Loaded from Unsplash's image servers and free to use under the [Unsplash License](https://unsplash.com/license). They illustrate the concept and are not photos of a real FLAME & FORK. Replace them with the restaurant's own photos for a real client.
- **Content:** Menu, prices, offers, testimonials, address and phone number are all sample content.
