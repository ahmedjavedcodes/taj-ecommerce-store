# TAJ webstore: full build spec

TAJ is an online handbag boutique in Lahore, Pakistan. It sells fancy clutches, cross-body bags, premium bags and totes to women in DHA, Model Town, Johar Town, Bahria Town and the rest of Pakistan. Most buyers arrive from Instagram on a mid-range Android phone and pay cash on delivery (COD).

This file is the single source of truth for building the store. Build everything in it, in the order in section 14. The owner (Ahmed) is not a developer, so finish each phase completely, run it, and tell him what to look at.

Last updated: 21 December 2026.

---

## 1. What's in this folder

| Path | What it is |
|---|---|
| `SPEC.md` | This file |
| `PROMPT.md` | The first message Ahmed pastes into Claude Code |
| `design/` | The approved designs, exported from the Claude design canvas. **The design files decide how things look.** Where this spec and the HTML differ on looks, follow the HTML. Where they differ on behaviour or data, follow this spec. |
| `images/` | Every photo the designs use (hero, banners, category tiles, sample products) |
| `data/products.seed.json` | 29 real catalogue products to load into the database |
| `data/products.sample.json` | The sample products shown in the home-page rows (from the earlier handoff) |

### Design files

| File | Shows |
|---|---|
| `design/home-desktop.html` | Home page (also contains the quick view, the bag drawer and the mobile menu, closed) |
| `design/home-mobile.html` | Same page; the phone layout comes from its `@media (max-width:700px)` rules |
| `design/category.html` | Category page (Fancy Clutches), the template for all 4 categories |
| `design/category-filter-open.html` | Category page with the Filter & sort panel open |
| `design/product.html` | Product page (Butterfly floral top-handle bag) |
| `design/bag-drawer-filled.html` | Bag drawer with 2 items (empty state is in the same markup) |
| `design/quick-view-open.html` | Quick view, open |
| `design/mobile-menu-open.html` | Phone menu, open |

How to read them:
- They are templates from a design tool, not finished pages. Opened in a browser they show raw `{{name}}` text. Read them as source code.
- `{{name}}` and `{x.name}` are bindings, `<sc-if value="{{x}}">` is a condition, `<sc-for list="{items}" as="x">` is a loop.
- The `class Component` script at the bottom of each file is the behaviour: hero slideshow, menu, favourites, quick view, bag, filters, product gallery. Port that behaviour to React.
- Phone styles are the `@media (max-width:700px)` rules (with `!important`). Build **one responsive site**; use 700px as the phone breakpoint (`max-[700px]:` in Tailwind, or a custom screen).
- Check every page at **1440px** (desktop) and **390px** (phone).
- Image paths in the HTML are already `/images/<name>.jpg`; copy `images/` to `public/images/`.

---

## 2. Hard rules (never break these)

1. **Free services only.** Running cost must be PKR 0 a month, apart from the domain name. No paid plans, no paid add-ons.
2. **No fake trust content.** No invented reviews, ratings, review counts, "X sold" counters, stock-scarcity timers or buyer quotes.
3. **No unconfirmed promises.** No delivery times, free-shipping bars, gift bars, payment-method logos or return windows until Ahmed fills them in. Keep the placeholders as they are (see section 12).
4. **No other brands anywhere.** No designer brand names, logos or look-alike packaging in photos, product names, slugs, alt text, metadata or code. Several supplier photos (the four top-handle bags in New Arrivals) show a supplier brand logo on the bag: use them only while building and show a "replace before launch" warning in `/admin` for any product photo flagged `needs_replacement`.
5. **Prices are in PKR**, written `Rs.15,500` (no space, comma thousands, no decimals), with tabular numbers.
6. **Never trust the browser for money or stock.** Prices, totals and stock are always recalculated on the server when an order is placed.

---

## 3. Look and feel (owner's rules)

The style is light, thin and minimal: a "luxury boutique" feel, white space, big photos. Ahmed dislikes heavy, boxed or busy UI.

### Fonts (Google Fonts, through `next/font/google`)
- **Archivo** 400, 500, 700, 800 for everything.
- **Imperial Script** 400 only for the small script line above banner and hero headings (for example "Made to be noticed").
- Category page titles are **bold uppercase Archivo**, never script.
- The logo is the word **TAJ** in Archivo 700/800 (a final logo file will replace it later; keep it one component).

### Colour tokens
Put these in CSS variables and the Tailwind theme so they can change in one place. The brand palette is not final yet.

| Token | Value | Use |
|---|---|---|
| `ink` | `#0E0E0E` | Text, black buttons, icons |
| `paper` | `#FFFFFF` | Page background |
| `muted` | `#5F5C56` | Secondary text |
| `muted-2` | `#6B6760` | Small labels |
| `strike` | `#77736B` | Compare-at (old) price |
| `sale` | `#A11D2B` | `-%` tag text |
| `line` | `#EEEBE5` / `#E6E3DC` | Hairline dividers |
| `placeholder` | `#ECEAE5` / `#F5F4F2` | Empty image boxes |
| `ivory` | `#F7F3EC` | Phone menu background |

Product colour swatches use the hex from the product data.

### Buttons (strict)
- Every button is a **solid box with bold (700) sentence-case Archivo text**.
- On white: black box, white text. On photos: white box, black text.
- Secondary button: white box with a 1px black outline (for example "Buy it now", "Order on WhatsApp").
- **No underlined-link buttons. No pill shapes. No ALL CAPS buttons.**
- "View all" buttons are 44px tall (38px on phone).

### Small UI rules
- **Tags** ("New", "Sold out", "-22%") are small square chips with a see-through white background (`rgba(255,255,255,0.55)` + blur), top-left on the product photo. 26px tall.
- **Heart** (favourite) is a thin outline icon, no circle, top-right of the photo, 26px, on the same row as the tag (12px inset). It fills black when on.
- **Plus** (quick view) sits bottom-right of the photo in the same translucent white square chip as the tag.
- **Colour row** everywhere (card, quick view, product page): the active colour's name on the left, swatches on the right. Never show "3 colours" as a count. Show the row only when a bag has more than one colour.
- **Product rows** scroll sideways by swipe or trackpad, with scroll-snap and no scrollbar. Left/right arrow buttons appear **only on hover on desktop** (`@media (hover:hover) and (min-width:701px)`). Rows are inset 40px with 16px gaps (16px and 10px on phone).
- Motion is soft and quick (200 to 350ms ease-out). Respect `prefers-reduced-motion`.

---

## 4. Tech stack (all free)

| Part | Choice | Notes |
|---|---|---|
| Framework | **Next.js 15 (App Router) + TypeScript** | Server components for pages, server actions or route handlers for writes |
| Styling | **Tailwind CSS** | Tokens from section 3 |
| Database, auth, storage | **Supabase free plan** | Postgres + Auth + Storage. Pick the region closest to Pakistan (Mumbai if offered, else Singapore) |
| Product photos | **Supabase Storage** (public bucket `products`) at launch | 1 GB free. Serve through `next/image`. Move to Cloudflare R2 later only if storage runs out |
| Hosting | **Cloudflare Workers/Pages free** via the **OpenNext Cloudflare adapter** (`@opennextjs/cloudflare`) | Not Vercel: its free plan is for non-commercial use |
| Order emails to Ahmed | **Resend free** | One email per new order |
| WhatsApp | **`wa.me` links** with pre-filled text | No paid WhatsApp API |
| Keep-alive and backups | **GitHub Actions** (free) | See section 11 |
| Domain | `.com` or `.pk` | The only cost |

Do not add other paid services, analytics trackers or heavy libraries. Use `motion` (Framer Motion) only where CSS transitions are not enough. No 3D in version 1.

---

## 5. Site map

| Route | Page | Design |
|---|---|---|
| `/` | Home | `home-*.html` |
| `/collections/[category]` | Category page: `fancy-clutches`, `cross-body`, `premium-bags`, `totes` | `category*.html` |
| `/collections/new-arrivals` | Same template, products with `is_new` | `category.html` |
| `/collections/all` | Same template, every active product ("View all" on Shop by Category) | `category.html` |
| `/products/[slug]` | Product page | `product.html` |
| Bag drawer (on every page) | Slides in from the right (full width on phone) | `bag-drawer-filled.html` |
| `/checkout` | COD checkout (not designed yet: build it from section 8, in the same style) | — |
| `/order/[orderNo]` | Order placed + "Confirm on WhatsApp" | — |
| `/favourites` | Hearted bags, same grid as category page | `category.html` |
| `/search?q=` | Search results, same grid | `category.html` |
| `/pages/how-to-order`, `/pages/delivery`, `/pages/returns`, `/pages/contact` | Simple text pages with placeholders | footer links |
| `/admin` (+ sub-pages) | Ahmed only: products, stock, orders | section 10 |

Header and footer are the same on every page (see the home design). On category, product and other inner pages the header is the white version (black text on white), not the transparent one over the hero.

---

## 6. Pages in detail

### 6.1 Header and menus
- **Desktop, one row:** left: Fancy Clutches, Cross-body, Totes. Centre: **TAJ**. Right: Premium Bags, WhatsApp, search icon, bag icon with count. Even 40px gaps.
- On the home page the header sits over the hero in white with a soft dark top gradient; elsewhere it is black on white.
- **Phone:** hamburger left, TAJ centre, search and bag right.
- **Phone menu** (`mobile-menu-open.html`): ivory, text only. Close / TAJ / bag row; search field; small "SHOP BY CATEGORY" label; 4 large category rows with arrows; smaller links (New Arrivals, Crystal Clutches, The Lookbook, How to Order, Delivery & Returns) with "+"; a black "Chat with us on WhatsApp" button; the line "Pay on delivery · Every order personally confirmed"; Instagram and TikTok links. No photos in the menu.
- **Search:** the search icon opens a simple full-width search bar under the header (overlay on phone). Typing shows up to 6 matching bags (name match, case-insensitive) with a "See all results" button to `/search?q=`.

### 6.2 Home page (in this order)
1. **Hero slideshow**, 4 slides, auto-advances every **6 seconds**, loops. Under it, 4 centred thin dashes: the open slide's dash is long and fills over the 6 seconds, the others are short; tapping a dash jumps to that slide. Swipe on phone. Pause while the tab is hidden.
   | # | Category | Desktop image | Phone image | Script line | Heading | Button | Text position (desktop) |
   |---|---|---|---|---|---|---|---|
   | 1 | Fancy Clutches | `hero-clutches-16x9.jpg` | same image, `object-position: 57%` | Light up the room | Fancy Clutches | Shop Fancy Clutches | vertically centred, left |
   | 2 | Premium | `hero-premium-16x9.jpg` | `hero-premium-9x16.jpg` | Made to be noticed | The Premium Collection | Shop Premium Bags | bottom centre |
   | 3 | Totes | `hero-totes-16x9.jpg` | `hero-totes-9x16.jpg` | Made for the everyday | The Tote Collection | Shop Totes | bottom centre |
   | 4 | Cross-body | `hero-crossbody-16x9.jpg` | same image, `object-position: 64%` | Hands free, all day | The Cross-body Collection | Shop Cross-body | bottom centre |
   On phone, all hero text is bottom centre. Text never covers the bag.
2. **Shop by Category:** heading left ("Shop by Category"), "View all" right. 4 tiles across (2×2 on phone), name under each tile. Each tile shows the lifestyle photo; on desktop hover it cross-fades to the product still; on phone the first tap cross-fades, the second tap opens the category.
   | Tile | Default | Hover / first tap |
   |---|---|---|
   | Fancy Clutches | `tile-clutches.jpg` | `tile-clutches-product.jpg` |
   | Cross-body | `tile-crossbody.jpg` | `tile-crossbody-product.jpg` |
   | Premium Bags | `tile-premium.jpg` | `tile-premium-product.jpg` |
   | Totes | `tile-totes.jpg` | `tile-totes-product.jpg` |
3. **New Arrivals** product row (products with `is_new`, newest first, max 12).
4. **Floral banner** (`banner-floral-16x9.jpg` / phone `banner-floral-9x16.jpg`): "Florals, reimagined" / The Floral Collection / Shop Premium Bags. Then the **Premium Collection** row.
5. **Crystal banner** (`banner-crystal-16x9.jpg` / phone `banner-crystal-9x16.jpg`): "For the evenings that matter" / The Crystal Collection / Shop Crystal Clutches. Then the **Crystal Collection** row (Fancy Clutches with type Crystal).
6. **Totes banner** (`banner-totes-16x9.jpg` / phone `banner-totes-9x16.jpg`): "Everything, beautifully carried" / The Tote Collection / Shop Totes. Then the **Tote Collection** row.
7. **Curve banner** (`banner-curve-16x9.jpg` / phone `banner-curve-9x16.jpg`): "Soft curves, after dark" / The Curve Collection / Shop Cross-body. Then the **Cross-body Collection** row.
8. **Instagram grid:** "Follow the story", `[@YOUR HANDLE]`, 6 square placeholders linking to Instagram. (Real posts later; no Instagram API in v1.)
9. **The Private List** (WhatsApp drop list): "See it first", one line of copy, a phone field and a black "Join the Private List" button. Saves the number to the `drop_list` table (validate Pakistani mobile numbers, see 8.2).
10. **Trust strip:** Pay on Delivery / Personally Confirmed / Need a hand? (copy is in the design).
11. **Footer:** TAJ, the line "Handbags for every occasion: weddings, dinners and every day in between. Curated in Lahore.", Shop / Help / Follow columns, "© 2026 TAJ. Lahore, Pakistan.", "PK / PKR".

**Banner rules:** the text is always on the photo, never in a block below it. Desktop: middle-left. Phone: script line and heading at the top, button at the bottom, with the bags between. White text and a white button over a soft dark gradient that fades out quickly (keep the bags clear).

Each product row has a heading on the left and "View all" on the right linking to its category.

### 6.3 Product card
Photo at 4:5. Tag chip top-left and heart top-right on one row. Plus chip bottom-right opens the quick view. Under the photo: name (sentence case, 17px, Archivo 400), price (17px, 500) with the compare-at price struck through after it, then the colour row (only if more than one colour). Clicking the photo or name opens the product page.

### 6.4 Quick view
- Opens from the plus. Desktop: centred dialog (no grab handle), pops in. Phone: bottom sheet that slides up, rounded top corners 14px, grab handle, max height 92%.
- Contents in order: name + close X; big photo with tag top-left, heart top-right, photo counter "1/4" and a thin progress bar along the bottom; photo thumbnails; colour row (name left, swatches right; picking a colour switches to that colour's photos); price (+ struck compare-at); full-width black **Add to bag** (becomes a disabled "Sold out" when sold out); the line "Pay on delivery · Every order confirmed on WhatsApp".
- Tapping the photo goes to the next photo; swipe on touch.
- Closes with X, overlay tap or Esc. `role="dialog"`, `aria-modal`, focus trapped, focus returns to the plus.
- Add to bag adds the item, closes the quick view and opens the bag drawer.

### 6.5 Category page (`category.html`, `category-filter-open.html`)
- White header. Title in **bold uppercase Archivo** (44px desktop, 30px phone), one-line intro under it (for Fancy Clutches: "Crystal and metal clutches for weddings, dholkis and every evening that matters."). Add a short intro for each category in the `categories` table.
- Sticky toolbar: product count on the left; type chips (for Fancy Clutches: All / Crystal / Metal; other categories use their own `type` values; hide the chips if a category has fewer than 2 types); "Filter & sort" button; on desktop a grid toggle with two square icons (2×2 icon = 4 across, 3×3 icon = 6 across).
- Grid: 4 across by default on desktop. Phone: 2 across, with a 1/2-column toggle; a floating white **"Filter & sort"** button at the bottom of the screen.
- **Filter & sort panel:** desktop = drawer from the right; phone = bottom sheet like the quick view. Sections: Sort (Featured, Newest, Price low to high, Price high to low), Price bands (Under Rs.5,000 / Rs.5,000 to 10,000 / Rs.10,000 to 20,000 / Over Rs.20,000), Colour dots (colours present in this category), Type. Filters apply live; the button shows "Show N bags". "Clear filters" resets. Empty result shows "No bags match these filters." + Clear filters.
- Keep filters in the URL query (`?type=crystal&sort=price-asc&price=5-10&colour=gold`) so links can be shared.
- Sold-out bags stay visible with the "Sold out" tag, sorted after in-stock bags.

### 6.6 Product page (`product.html`)
- Desktop: two columns: big 4:5 photo on the left (tap for next photo, NEW chip, counter, progress bar); info column on the right, 460px wide, sticky.
- Phone: photo full width, info below.
- Info column, in this order:
  1. **Photo thumbnails** of the bag's other photos (72px wide, 4:5, thin black outline on the open one). Tap to switch the main photo.
  2. Name (title) and price (+ struck compare-at).
  3. Colour row: active colour name left, swatches right. Picking a colour switches the photos and thumbnails to that colour's photos.
  4. The line "Pay cash when it arrives. Every order is confirmed on WhatsApp."
  5. A row with a black **Add to bag** (fills the width) and a 56px outlined heart button; under it a full-width white outlined **Buy it now**. **There is no size picker.**
  6. Tabs: **Details** / **Delivery & returns** / **Questions** (content from the product and from settings; placeholders as in the design). Questions has an "Ask on WhatsApp" button that opens WhatsApp with the bag's name and link.
  7. **Pair it with:** 2 other bags (same category or chosen in admin) with an Add button each.
- **Add to bag** adds the item and opens the bag drawer. **Buy it now** adds the item and goes straight to `/checkout`.
- Sold out: Add to bag becomes a disabled "Sold out"; Buy it now is hidden; show a "Tell me when it's back" button that opens WhatsApp with a pre-filled message.
- SEO: title "Name | TAJ", description, Open Graph image (first photo), `Product` JSON-LD with price and availability (no review/rating fields).

### 6.7 Bag drawer (`bag-drawer-filled.html`)
- Opens from the bag icon and after any Add. Right-side panel 460px wide on desktop, full screen on phone, slides in, dark overlay, Esc closes.
- Header: "Your bag" + item count + close X.
- **Empty state (never a bare "empty" screen):** "Your bag is empty", "Start with a favourite from the collections.", a 2×2 "Shop by category" grid (the 4 tile photos), then "New arrivals" (4 bags) with a black "Add" button each.
- **Filled:** each line has photo, name, colour, price, quantity − / + and Remove. Then "Complete the look" (2 to 4 suggested bags with Add). Footer: Subtotal; the line "Pay cash when your bag arrives. Every order is confirmed on WhatsApp."; black **Checkout · Cash on delivery** (goes to `/checkout`); white outlined **Order on WhatsApp** (opens WhatsApp with the bag contents, see 8.4).
- No free-shipping bar, no gift bar, no payment logos.
- The bag is stored in `localStorage` (key `taj-bag`) and survives reloads. Quantity cannot go above stock (checked again on the server at checkout).

### 6.8 Favourites
The heart toggles a favourite stored in `localStorage` (`taj-favs`). `/favourites` shows them in the category grid; empty state links to the categories. No account needed.

---

## 7. Data model (Supabase / Postgres)

Write it as SQL migrations in `supabase/migrations/`. Use `uuid` ids and `timestamptz` times.

```
categories   id, slug (unique), name, intro, hero_image, sort, is_active
products     id, slug (unique), name, category_id, type (e.g. 'crystal', 'metal', nullable),
             price_pkr int, compare_at_pkr int null, description text, details text[] (bullet lines),
             dimensions text null, is_new bool, is_active bool, featured_sort int null,
             pair_with uuid[] (product ids, optional), created_at, updated_at
product_colours  id, product_id, name, hex, stock int, sku, sort
product_images   id, product_id, colour_id null (null = all colours), path (storage path), alt,
                 sort, needs_replacement bool (photo shows another brand; must be replaced before launch)
orders       id, order_no (text, unique, e.g. 'TAJ-1043'), customer_name, phone (E.164 +92...),
             city, area, address, notes, subtotal_pkr, delivery_pkr, total_pkr,
             payment_method ('cod'), status ('placed','confirmed','dispatched','delivered','returned','cancelled'),
             whatsapp_confirmed_at null, courier null, tracking_no null, admin_note null, created_at
order_items  id, order_id, product_id, colour_id, name_snapshot, colour_snapshot, image_snapshot,
             qty int, unit_price_pkr int
drop_list    id, phone, created_at          (The Private List signups; unique phone)
settings     key text primary key, value jsonb
             -- whatsapp_number, instagram_handle, tiktok_handle, delivery_lahore_pkr,
             -- delivery_other_pkr, delivery_time_text, returns_text, announcement
```

A product appears in several categories in the supplier data. In v1 give each product **one** `category_id` (the first listed) and use `type` for sub-filters; "Premium" can be a category of its own.

**Stock** lives on `product_colours`. A product is sold out when every colour has stock 0.

**Row-level security**
- Public (anon) can `select` active categories, active products, their colours and images, and the public settings keys.
- Public can **not** insert orders directly. Orders are created only by a server action using the service-role key on the server (never sent to the browser).
- Public can insert into `drop_list` only through a server action (rate-limited).
- Only users listed in an `admins` table (Ahmed's email) can read orders and edit products, stock, images and settings.

**Seed:** load `data/products.seed.json` (29 unbranded products: 27 Fancy Clutches, 1 Cross-body, 1 Tote). Their prices are the supplier's listing prices: treat them as placeholders that Ahmed will change in admin. Products without photos show a `#ECEAE5` placeholder box. Also seed the sample New Arrivals bags from `data/products.sample.json` with their images, flagged `needs_replacement = true`. Designer-copy products from the supplier are **not** included; do not add any.

---

## 8. Checkout and orders (cash on delivery)

### 8.1 Checkout page `/checkout`
Not designed yet: build it in the same style (white, thin, Archivo, black buttons, hairlines). One page, no account.
- Desktop: form on the left, order summary on the right (sticky). Phone: summary collapsed at the top ("Show order summary · Rs.31,000"), form below.
- Fields: Full name; Mobile number (`03XX XXXXXXX`); City (select: Lahore first, then a list of major Pakistani cities, then "Other" with a text field); Area / society (text, e.g. DHA Phase 5); Full address; Notes (optional).
- Delivery charge: from `settings` (Lahore vs other cities). If not set yet, show "Delivery: confirmed on WhatsApp" and charge 0.
- Payment: one option shown, "Cash on delivery", already selected. No card fields.
- Button: black **Place order · Rs.X**.
- Line under the button: "We'll confirm your order with you on WhatsApp before it ships."

### 8.2 Validation
- Phone: accept `03XXXXXXXXX`, `+923XXXXXXXXX`, `923XXXXXXXXX`, with spaces or dashes; store as `+923XXXXXXXXX`. Reject anything else with a clear message.
- Name 2 to 60 characters; address at least 10 characters.
- Use `zod` on both client and server.
- Simple abuse guard: honeypot field + max 3 orders per phone per hour.

### 8.3 Placing the order (server action)
1. Re-read every bag line from the database: product active, colour exists, stock ≥ qty, current price.
2. If anything changed (price, stock, sold out), do not place the order: return the changes and show them in the bag ("Price updated", "Only 1 left", "Now sold out").
3. In one transaction: create the order (`status = 'placed'`), create order items with name/colour/price snapshots, reduce stock.
4. Generate `order_no` as `TAJ-` + a running number starting at 1001.
5. Send Ahmed an email through Resend with the order details and a link to it in `/admin`. If the email fails, the order still succeeds (log the error).
6. Clear the bag and redirect to `/order/[orderNo]`.

### 8.4 WhatsApp
- All WhatsApp links use `https://wa.me/<number>?text=<url-encoded text>`, with the number from `settings.whatsapp_number` (placeholder `[YOUR WHATSAPP]` until set).
- **Order page** `/order/[orderNo]`: "Thank you, [first name]", order number, items, total, delivery address, and a big black **Confirm on WhatsApp** button with this pre-filled text:
  ```
  Hi TAJ, I just placed order TAJ-1043.
  1 × Crystal bear clutch (Gold) Rs.15,500
  2 × Crystal cat clutch (Silver) Rs.31,000
  Total: Rs.46,500 (cash on delivery)
  Name: ...
  Address: ..., DHA Phase 5, Lahore
  ```
  Under it: "We dispatch only after we confirm on WhatsApp."
  The page is reachable only with the order number + a random token in the URL (`/order/TAJ-1043?t=...`) so strangers can't read orders.
- **Order on WhatsApp** (bag drawer): opens WhatsApp with the bag lines and subtotal and the line "I'd like to order these. Cash on delivery." No order is created in the database.
- Product "Ask on WhatsApp" / "Tell me when it's back": pre-fill the bag name and its page link.

---

## 9. Settings and placeholders
Everything Ahmed still has to decide comes from the `settings` table and shows the placeholder text until set:
- `[YOUR WHATSAPP]`, `[@YOUR HANDLE]`, `[PRICE]` (any product with price 0 shows `[PRICE]` and cannot be added to the bag)
- `[CONFIRM]` delivery time and charge, `[YOUR POLICY]` returns, `[W × H × D cm]` sizes, `[DETACHABLE STRAP? CONFIRM]`
Placeholder text is never replaced with invented values.

---

## 10. Admin (`/admin`, Ahmed only)
Sign in with Supabase Auth (email magic link). Only emails in the `admins` table get in. Simple, plain UI in the same fonts; it must work well on a phone.

- **Orders:** list, newest first, filter by status; badge for new orders. Order detail: items with photos, customer, phone (tap to call), a **WhatsApp the customer** button (pre-filled with the order summary), status buttons (Confirmed, Dispatched, Delivered, Returned, Cancelled), courier and tracking number fields, admin note. Cancelling or returning puts stock back.
- **Products:** list with photo, name, category, price, total stock, active toggle, "New" toggle. Add / edit: name, slug (auto from name, editable), category, type, price, compare-at price, description, detail lines, dimensions, pair-with picker, colours (name, hex picker, stock, SKU), photos (drag to reorder, assign to a colour, alt text, "needs replacement" flag). Upload photos straight from the phone; resize to max 1600px wide WebP on upload.
- **Warnings panel:** products with no photos, photos flagged "needs replacement", products with price 0.
- **The Private List:** list of numbers with date; "Copy all" button.
- **Settings:** WhatsApp number, Instagram and TikTok handles, delivery charges and delivery time text, returns text, announcement line.

---

## 11. Keeping it free and safe
- **Supabase free pauses after 7 days without activity.** Add a GitHub Actions workflow that runs daily and makes one small read request to the Supabase REST API (`/rest/v1/categories?select=id&limit=1`) with the anon key.
- **Backups:** a weekly GitHub Actions workflow runs `pg_dump` (via the Supabase connection string, stored as a GitHub secret) and uploads the dump as a workflow artifact (kept 90 days). Write a short `docs/RESTORE.md`.
- Two Supabase projects: one for the live store, one for testing (`.env.local` points to testing).
- Secrets only in environment variables, never in the repo: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `ORDER_EMAIL_TO`, `NEXT_PUBLIC_SITE_URL`. Provide `.env.example`.

---

## 12. Performance, SEO and accessibility
- Most visitors use mid-range Android phones inside the Instagram in-app browser. Test there (or a 390px Chrome window with 4G throttling).
- Targets: Largest Contentful Paint under 2.5s on 4G, CLS under 0.1, Lighthouse mobile ≥ 90 for Performance, Accessibility, SEO.
- `next/image` everywhere with correct `sizes`; the first hero slide has `priority`, the others load lazily. Images WebP/AVIF.
- Fonts with `display: swap`, only the weights listed.
- Every page has a title, description and Open Graph image. Add `sitemap.xml` and `robots.txt` (block `/admin`, `/checkout`, `/order`).
- Keyboard: every button reachable and visible focus rings; dialogs trap focus; alt text on every image (no brand names).
- Language `en`, currency PKR, timezone Asia/Karachi for order times.

---

## 13. Project structure
```
src/
  app/
    (store)/page.tsx                      home
    (store)/collections/[category]/page.tsx
    (store)/products/[slug]/page.tsx
    (store)/checkout/page.tsx
    (store)/order/[orderNo]/page.tsx
    (store)/favourites/page.tsx
    (store)/search/page.tsx
    (store)/pages/[slug]/page.tsx
    admin/...                              orders, products, drop-list, settings
  components/
    layout/      Header, MobileMenu, SearchBar, Footer, TrustStrip
    home/        HeroSlideshow, CategoryGrid, CollectionBanner, InstagramGrid, PrivateList
    product/     ProductCard, ProductRow, QuickView, ColourRow, Gallery, ProductTabs
    category/    Toolbar, FilterPanel, ProductGrid
    bag/         BagProvider, BagDrawer
    ui/          Button, Chip, Heart, Sheet (drawer / bottom sheet), Tabs
  lib/
    supabase/    browser + server clients, generated types
    format.ts    formatPKR, phone normalising
    whatsapp.ts  message builders
    validation.ts  zod schemas
  styles/globals.css   tokens
supabase/migrations/   tables, RLS policies, seed
.github/workflows/     keep-alive.yml, backup.yml
docs/                  RESTORE.md, DEPLOY.md
```

---

## 14. Build order (finish and show each phase before the next)

1. **Foundation:** Next.js + Tailwind + fonts + tokens; copy images; Header, Footer, Button, ProductCard with static data. Show Ahmed the card and header at 1440 and 390.
2. **Home page** exactly like `home-*.html`, using `products.sample.json` as temporary data: hero slideshow, categories, rows with hover arrows, banners, quick view, phone menu, Private List form (no saving yet).
3. **Bag drawer + favourites** (localStorage), with empty and filled states.
4. **Category page** with filters, sort, grid toggles, URL state. **Product page** with gallery, colours, tabs, Pair it with, Buy it now.
5. **Supabase:** migrations, RLS, seed, swap all static data for database reads. Search.
6. **Checkout + orders:** checkout page, server action, stock decrease, order page with WhatsApp confirm, Resend email.
7. **Admin:** sign in, orders, products and photos, Private List, settings, warnings.
8. **Launch prep:** keep-alive + backup workflows, SEO, Lighthouse pass, deploy to Cloudflare with `docs/DEPLOY.md` written for a non-developer (step by step, with screenshots described in words).

At the end of each phase: run `npm run build` and `npm run lint` with no errors, start `npm run dev`, and list what Ahmed should check, with the URLs.

---

## 15. Acceptance checklist
- [ ] Home, category, product, bag, checkout and order pages match the designs at 1440px and 390px.
- [ ] Every button follows section 3 (solid box, bold sentence case).
- [ ] No brand names or logos anywhere in names, slugs, alt text or new images; flagged photos listed in admin.
- [ ] No fake reviews, counters, timers, delivery promises or payment logos.
- [ ] A phone user can go from Instagram link to placed COD order in under 2 minutes.
- [ ] Changing a price in admin changes it everywhere; the server rejects an order with an old price or no stock.
- [ ] Ahmed gets an email for each order and can move it through every status from his phone.
- [ ] Keep-alive and backup workflows run green.
- [ ] Lighthouse mobile ≥ 90 on home, category and product pages.

---

## 16. Still open (ask Ahmed; do not guess)
1. Final logo file and brand colours (current black-and-white tokens are placeholders).
2. WhatsApp business number, Instagram and TikTok handles.
3. Delivery charges, delivery times, courier, and the returns/exchange policy.
4. Real prices (supplier prices are placeholders).
5. Whether to sell the supplier's designer-copy bags at all (not included; legal and Meta-ads risk).
6. Real product photos (only a few lifestyle shoots exist; most products have none).
7. Domain name.
8. Online payment (JazzCash / Easypaisa / Safepay) is **not** in version 1.
