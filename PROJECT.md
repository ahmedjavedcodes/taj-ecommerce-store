# TAJ (تاج) Webstore — PROJECT.md

Phase 3 of the TAJ brand: an editorial, 3D-accented online handbag store for Lahore.
Status: **planning**. Nothing is built yet. Items marked **OPEN** need Ahmed's decision before that part is built.

Last updated: 9 December 2026

---

## 1. Goal

Sell TAJ handbags online to women in Lahore (DHA, Model Town, Johar Town, Bahria Town) and across Pakistan, with a boutique feel that sets TAJ apart from marketplace listings, while staying fast on mid-range Android phones opened from Instagram.

Success for version 1:
- A buyer can browse, pick a bag and place a cash-on-delivery order in under 2 minutes on a phone.
- Ahmed can add a bag, change stock and move an order to "dispatched" without a developer.
- Running cost: PKR 0 per month (domain name only).

## 2. Constraints

- **Free services only.** No paid plans at launch (see section 6).
- **Brand is final.** Logo, colours and fonts follow `/mnt/project-files/taj-logo/logo.md`. The تاج mark is never redrawn or retyped.
- **No fake trust content.** Ratings, review counts and buyer quotes go live only when they are real.
- **Only confirmed promises.** Delivery times, dispatch speed and return policy appear only once Ahmed confirms them.
- **No third-party designer names or logos** in any photo, model or copy.

## 3. Brand on the web

### Logo
Use the finalised files in `/mnt/project-files/taj-logo/final-burgundy/`:
- Header: `taj-lockup-horizontal-burgundy.svg` on ivory, `taj-lockup-horizontal-ivory-on-burgundy.svg` on dark sections.
- Favicon and app icons: `final-burgundy/icons/`.
- On dark backgrounds, always use the **ivory** logo.

### Colour tokens
All colours live in one tokens file (`src/styles/tokens.css`) and are bound to Tailwind. No colour is hardcoded in components.

| Token | Value | Use | Status |
|---|---|---|---|
| `--ivory` | `#F7ECD4` | Main page background (about 60%) | Final |
| `--ivory-deep` | `#EFE2C6` | Alternate section background | Proposed (spec) |
| `--burgundy` | `#800020` | Brand colour: headings, buttons, logo | Final |
| `--burgundy-night` | `#3B0A12` | Dark section background only (hero, niche wall) | **OPEN**: retired as logo ink on 8 Dec; spec brings it back as a background |
| `--oxblood` | `#5E0F1A` | Dark surface, second tone | **OPEN** (spec) |
| `--hairline` | `#DCC8A3` | Dividers and borders | Proposed (spec) |
| `--brass` | `#C5A059` | Hardware highlights | **OPEN**: retired on 8 Dec |
| `--accent` | Caramel `#C68642` **or** Pistachio `#7A9A3D` / Emerald `#0F7656` | Small badges ("New", "Limited"), active states. Never on the logo | **OPEN**: Caramel was chosen on 8 Dec; spec says green |

Ahmed confirmed: burgundy may be used as a background with ivory cream as the foreground.

### Fonts

| Use | Final (8 Dec) | Spec suggestion | Status |
|---|---|---|---|
| Headings, big display words | Playfair Display | Cormorant Garamond or Playfair Display | **OPEN**, leaning Playfair |
| Body, prices, buttons | Raleway (tabular numbers for PKR) | Plus Jakarta Sans or Inter | **OPEN**, leaning Raleway |

## 4. Pages

| Page | Purpose |
|---|---|
| `/` Home | Hero, niche wall, craft section, catalogue index, trust strip |
| `/shop` and `/shop/[category]` | All bags, filter by the 4 categories |
| `/bag/[slug]` | Product page: photos, price, colours, stock, add to bag |
| `/cart` (drawer) and `/checkout` | Guest checkout, cash on delivery |
| `/order/[id]` | Confirmation, "Confirm on WhatsApp" button, order status |
| `/admin` | Ahmed only: products, stock, orders |
| `/about`, `/delivery`, `/returns`, `/contact` | Policies (text from Ahmed) |

Categories: **Fancy Clutches**, **Cross-body Bags**, **Premium Bags**, **Totes**.

## 5. Home page sections

Inspired by Ahmed's three reference recordings (jacket store with product over a giant brand word; property site with scroll-driven zoom; perfume bottles in lit stone niches).

**A. Preloader and hero**
- Short preloader on a dark burgundy screen with a fine hairline progress line (00 → 100). Shown on first visit only and capped at about 1 second.
- Full-screen hero: giant low-opacity تاج / TAJ behind the flagship bag, cursor-reactive warm spotlight.
- Floating top bar: logo, Collections, Craft, Lookbook, cart.
- Bottom left: one-line hook and "Explore Collection" button.
- Bottom right: rating badge. **Hidden until real reviews exist.**

**B. Niche wall (category selector)**
- Four lit, recessed niches, one per category, on a dark background.
- Click a niche: the camera glides to that bag on a lit pedestal and shows price, size and "Add to bag".

**C. Craft breakdown (pinned scroll section)**
- As the page scrolls, the bag turns and three callouts appear: Exterior finish, Hardware, Interior and capacity.
- Wording must match the real bags (no claims such as "tarnish-free" unless the supplier confirms them).

**D. Catalogue index**
- Numbered rows #01–#08 on ivory with 1 px hairline dividers: number, name, category, PKR price.
- Desktop: hovering a row shows a floating photo of the bag that follows the cursor. Mobile: tap to preview.

**E. Monogram / gift tag personaliser**: **OPEN**, deferred.
- Type 3–4 initials; choose Gold foil, Blind deboss or Urdu calligraphy charm; live preview.
- Built only if a supplier or local craftsman can actually do it.

**F. Reviews and Lahore trust strip**
- Fanned review cards that spread on hover or tap. **Hidden until real reviews exist**; placeholder content is clearly marked and never shipped live.
- Trust strip: cash on delivery, dispatch time, WhatsApp button. Each item shown only after Ahmed confirms it.

## 6. Tech stack (all free plans)

| Part | Choice | Free limits to watch |
|---|---|---|
| Framework | Next.js (App Router, TypeScript) | — |
| Styling | Tailwind CSS with tokens from `tokens.css` | — |
| Smooth scroll | Lenis, synced to GSAP ScrollTrigger through `gsap.ticker` | — |
| Scroll animation | GSAP + ScrollTrigger | — |
| 3D | three, @react-three/fiber, @react-three/drei | — |
| UI motion | motion (Framer Motion v11+) | — |
| Database, auth, server logic | **Supabase free** (Mumbai region if offered) | 500 MB database, 50k monthly users, 2 projects, **pauses after 1 week idle** |
| Photos and 3D files | **Cloudflare R2 free** | 10 GB storage, no download fees |
| Hosting | **Cloudflare Pages / Workers free** (Next.js through the OpenNext adapter) | Vercel's free plan is for personal projects, so not used |
| Order emails | Resend free | Daily and monthly send limits |
| Domain | `.com` or `.pk` | **The only cost**, about USD 10–15 a year |

Keeping the free plans healthy:
- A daily scheduled check keeps Supabase from pausing.
- A weekly automatic database export is stored outside Supabase (the free plan has no downloadable backups).
- Supabase project 1 = live store, project 2 = testing.

## 7. Data model (Supabase)

- `categories`: id, slug, name_en, name_ur, sort
- `products`: id, slug, name, category_id, price_pkr, compare_at_pkr, description, dimensions, material_notes, is_new, is_limited, is_active, model_url (optional .glb), created_at
- `product_images`: id, product_id, url (R2), alt, sort
- `variants`: id, product_id, colour_name, colour_hex, stock, sku
- `orders`: id, order_no, customer_name, phone, city, area, address, notes, subtotal_pkr, delivery_pkr, total_pkr, payment_method (`cod`), status (`placed` → `confirmed` → `dispatched` → `delivered` / `returned` / `cancelled`), whatsapp_confirmed_at, created_at
- `order_items`: id, order_id, variant_id, qty, unit_price_pkr
- `reviews` (later): id, product_id, name, area, quote, rating, is_verified, is_published

Security (row-level security):
- Anyone can read active products, images and categories.
- Anyone can create an order through a server function that checks stock and prices on the server.
- Only Ahmed's admin account can read orders and edit products or stock.

## 8. Checkout and orders

1. Guest checkout: name, phone, city, area, address. No account needed.
2. Payment: **cash on delivery only at launch** (**OPEN**: confirm). Online payment (Safepay, PayFast, JazzCash, Easypaisa) later, once a merchant account exists.
3. After placing an order, the buyer sees "Confirm on WhatsApp", which opens a chat with TAJ with the order number and items filled in.
4. Ahmed gets an email for each new order.
5. Ahmed dispatches only orders confirmed on WhatsApp. This cuts fake and refused COD orders.
6. Courier booking is manual at first. **OPEN**: which courier (affects dispatch promises).

## 9. 3D and photos

- **There are no 3D bag models or product photos yet.**
- Plan: one 3D hero bag at most; real studio photos and optional 360° photo spins for everything else. Stock changes too often to model every bag in 3D.
- Until real assets exist, the site uses clearly marked placeholder shapes and images, swappable by changing one file URL per product.
- 3D files: Draco-compressed `.glb`, under 1.5 MB, baked lighting, loaded only when near the screen, rendering paused when off screen.
- Photos: WebP, about 150 KB each, ivory or burgundy backdrop, no other brands' logos visible.

## 10. Performance and mobile

- First content on screen in about 1.2 seconds on a mid-range phone; 3D loads after.
- 3D pixel ratio capped at `dpr={[1, 1.5]}`; lighter or no 3D on low-end phones; respects "reduce motion".
- Every hover effect has a tap version on mobile.
- Test inside the Instagram in-app browser, since most visitors arrive that way.

## 11. Code structure

```
src/
  app/                  routes (shop, bag, checkout, order, admin)
  components/
    canvas/             3D scenes (hero bag, niche wall, craft bag)
    sections/           home sections with GSAP scroll timelines
    ui/                 buttons, drawer, tabs, cards (motion)
  lib/
    supabase/           client, server, types
    scroll/             Lenis + GSAP setup
  styles/tokens.css     all brand colours and fonts
public/brand/           copied logo and icon files
supabase/migrations/    database tables and security rules
```

## 12. Build order

1. **Foundation:** repo, tokens, fonts, logo, Supabase tables and security, admin login.
2. **Admin page:** add and edit bags, photos to R2, stock, order list and status.
3. **Shop and checkout:** catalogue, product page, cart drawer, COD checkout, WhatsApp confirm, order email.
4. **Home page, first pass:** hero (still image), niche wall with photos, catalogue index, trust strip.
5. **Motion:** Lenis + GSAP, preloader, hover previews, craft scroll section with photos.
6. **3D:** hero bag and niche camera moves, once a real model exists.
7. **Later:** reviews (real only), monogram personaliser, online payment, courier API.

## 13. Open decisions

1. Dark background: `#3B0A12` / `#5E0F1A`, or stay with `#800020`?
2. Accent: Caramel, pistachio or emerald?
3. Fonts: keep Playfair Display + Raleway, or switch?
4. Brass `#C5A059` for hairlines and highlights: bring back or not?
5. COD only at launch?
6. Who adds products: Ahmed or someone else?
7. Courier and real dispatch time for Lahore and the rest of Pakistan.
8. Delivery charge and free-delivery threshold, if any.
9. Return and exchange policy.
10. WhatsApp business number for the site.
11. Domain name.
12. Monogramming: can a supplier or craftsman do it?
13. Product photos: who shoots them, and when?
