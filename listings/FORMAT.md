# products.json format (for Claude Code)

Maps to the tables in build-spec/SPEC.md section 7. `null` means the owner has not confirmed it: show the placeholder from SPEC section 9, never invent a value.

One entry in `products`:

| Field | Type | Goes to |
|---|---|---|
| slug | text, unique | products.slug |
| name | text, sentence case | products.name |
| category | one of `categories` | products.category_id (look up by slug) |
| type | text or null, e.g. "crystal" | products.type |
| price_pkr | whole number or null | products.price_pkr (null is stored as 0, shown as [PRICE]) |
| compare_at_pkr | whole number or null | products.compare_at_pkr |
| description | text | products.description |
| details | list of lines | products.details |
| dimensions | text or null | products.dimensions |
| is_new, is_active | true/false | same names |
| colours | list of {name, hex, stock, sku} | product_colours, `sort` = position. stock null is imported as 0 |
| images | list of {file, kind, colour, alt, needs_replacement} | product_images, `sort` = position. colour null = all colours |

Image `kind` is "product" (studio shot, always first), "model" (woman shot) or "photo" (the owner's own photo, used until the shoots arrive). It is only for ordering.
File names: `<slug>-<colour>-product.jpg` and `<slug>-<colour>-model.jpg`, 4:5.
Import must upsert by `slug`, so the file can be loaded again as bags are added.

A colour may also have `swatch`: a CSS background for multicolour, iridescent or two-tone swatches.
The first image of each product is the group photo (`colour: null`), shown before a colour is chosen.
