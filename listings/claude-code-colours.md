# Paste this into Claude Code

Update the TAJ store with the clutches in `listings/products.json` (field mapping in `listings/FORMAT.md`). Copy `listings/images/` with them.

## Products
- Upsert by `slug`. Use the names in the JSON exactly, and replace any older name, price, colours or photos for these products.
- Every one of them is Rs.1,500 for now. No compare-at price, so no discount tag.
- Delete the old `flower-metal-clutch` entry (it is the Rose Flower Crystal Clutch) and `crystal-baguette-bow-clutch` if present (now two colours of the Bow Crystal Clutch).
- If the store also has `crystal-teddy-clutch` as a separate product, hide it and tell me.
- Size and stock are not confirmed. Keep the placeholders, never invent them. Don't mark anything sold out just because stock is blank.

## No colour is selected by default (this overrides SPEC.md)
- On the card, quick view and product page, start with no swatch ringed, the label "Choose a colour", and the group photo (the first image, `colour: null`).
- "Add to bag", "Buy it now" and any quick-add button must not add anything until a colour is picked. If tapped first, scroll to the colour row and show "Please choose a colour" under it. The quick-add on a card opens the quick view.
- The bag, checkout, order and WhatsApp message always include the chosen colour.

## The photo changes the moment a colour is tapped
- Swap the main photo (card, quick view and product page) to that colour's photo immediately: no page load, no spinner, no slow fade.
- Preload a product's colour photos as soon as its card is near the screen, so the swap is instant on a phone.
- Tapping a swatch on a card only changes the photo. It must not open the product page.
- Show photos with `object-fit: contain` on #F5F4F2 so no bag gets cut off.

## Colour row style (my reference, follow this)
- One thin line: selected colour name on the left (Archivo 400, 15px), round swatches on the right, 1px #E6E3DC divider underneath.
- Swatches 28px, 14px apart, 1px border rgba(0,0,0,0.12). Selected: 1px ink ring with a 3px white gap.
- If an entry has `swatch` (a CSS gradient, for multicolour, iridescent and two-tone), use it as the swatch background instead of `hex`. Store it as a nullable `swatch` column on `product_colours`.
- On cards use 18px swatches, 8px apart, and let them wrap to a second line (some clutches have 8 colours).
- Each swatch has an `aria-label` with the colour name.
- Remove any colour currently in the store for these products that is not in the JSON.

## When you finish
Run build and lint, then tell me which pages to open. Check on a phone width: nothing preselected, photo swaps on tap, and add to bag asks for a colour.

## Reference: products and colours
| Name | Slug | Colours | Names and hex |
|---|---|---|---|
| Rose Flower Crystal Clutch | `rose-flower-crystal-clutch` | 3 | Gold #D9B95A, Black #3A3A3C, Silver #BDBDBD |
| Bow Crystal Clutch | `crystal-bow-clutch` | 6 | Red #B0121F, Smoke grey #6E6961, Silver #C6C6C4, Champagne gold #BF9F72, Wine red #7A0F1C, Purple #3D2A7A |
| Teddy Bear Crystal Clutch | `crystal-bear-clutch` | 5 | Champagne silver #D8CDB8, Black #1A1A1C, Silver #C4C4C6, Antique gold #A98656, Gold with red bow #C49A68 |
| Cat Crystal Clutch | `cat-crystal-clutch` | 4 | Antique gold #9C7A4E, Silver #BEBFBF, Black #1C1B1D, Champagne iridescent #D6CCB4 |
| Swan Crystal Clutch | `crystal-swan-clutch` | 8 | Multicolour #D8707A, Silver with black head #C9C9C9, Black #171719, Gold #B8935C, Silver #BFC0C2, Pink #D66F8A, Iridescent with black head #C3CCD9, Iridescent #C9D2DC |
| Bird Crystal Clutch | `crystal-bird-clutch` | 8 | Silver #C9CACC, Gold #C9A566, Champagne #CDBB97, Turquoise multicolour #4FB3C4, Red multicolour #B9545A, Dark green #14342A, Black #2B2B2E, Rose gold #C99A84 |
| Horse Crystal Clutch | `crystal-horse-clutch` | 2 | Iridescent silver #C9D2D0, Clear on gold #D5C3A0 |
| Cupcake Crystal Clutch | `flower-basket-clutch` | 5 | Red #8F101C, Iridescent silver #C8CCD4, Dark green #0F3A25, Silver #BDBEC0, Pink #D78C98 |
| Pineapple Crystal Clutch | `crystal-pineapple-clutch` | 3 | Gold #B99A68, Silver #C3C5C7, Multicolour #2E7D4F |
| Globe Crystal Clutch | `crystal-globe-clutch` | 5 | Champagne #D6C6A2, Iridescent #C7CFE0, Antique gold #A88A5A, Lilac #A995C8, Silver #C2C4C8 |
| Butterfly Crystal Clutch | `crystal-butterfly-clutch` | 5 | Silver #C1C3C6, Antique gold #A9854F, Champagne #BFAE8C, Iridescent #B9CDE0, Pink #C98A99 |
