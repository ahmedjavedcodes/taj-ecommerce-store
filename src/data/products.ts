/**
 * The storefront's bags. Generated from the Supabase catalogue (products, colours, prices, photos)
 * by a one-off script, so the site shows exactly what is in the database. It replaces the earlier
 * placeholder catalogue. Components never import this file directly: src/data/catalogue.ts serves it
 * and src/lib/products.ts reads that, so it can be swapped for live Supabase reads later (Phase 5).
 * Photos are the supplier's, kept in public/products/<slug>/.
 */

export type ProductColour = {
  name: string;
  hex: string;
  /** Photos of this colour. Empty means it uses the product's own photos. */
  images: string[];
};

export type SampleProduct = {
  slug: string;
  name: string;
  /** Display string, e.g. "Rs.23,500" or the "[PRICE]" placeholder. */
  price: string;
  compareAt: string | null;
  /** Chips on the photo: "New", "Sold out" or a discount like "-22%". */
  tags: string[];
  soldOut: boolean;
  images: string[];
  colours: ProductColour[];
  /** Colour of the heart and plus on the photo, so they stay visible. */
  iconTone: "light" | "dark";
};

export const sampleProducts: SampleProduct[] = [
  {
    "slug": "rose-flower-crystal-clutch",
    "name": "Rose Flower Crystal Clutch",
    "price": "Rs.1,500",
    "compareAt": null,
    "tags": [
      "New"
    ],
    "soldOut": false,
    "images": [
      "/products/rose-flower-crystal-clutch/1.webp",
      "/products/rose-flower-crystal-clutch/2.webp",
      "/products/rose-flower-crystal-clutch/3.webp",
      "/products/rose-flower-crystal-clutch/4.webp"
    ],
    "colours": [
      {
        "name": "Gold",
        "hex": "#F2D04B",
        "images": []
      },
      {
        "name": "Silver",
        "hex": "#BDBDBD",
        "images": []
      },
      {
        "name": "Black",
        "hex": "#000000",
        "images": []
      }
    ],
    "iconTone": "dark"
  },
  {
    "slug": "bow-crystal-clutch",
    "name": "Bow Crystal Clutch",
    "price": "Rs.15,500",
    "compareAt": "Rs.19,500",
    "tags": [
      "New"
    ],
    "soldOut": false,
    "images": [
      "/products/bow-crystal-clutch/1.webp",
      "/products/bow-crystal-clutch/2.webp",
      "/products/bow-crystal-clutch/3.webp",
      "/products/bow-crystal-clutch/4.webp",
      "/products/bow-crystal-clutch/5.webp",
      "/products/bow-crystal-clutch/6.webp",
      "/products/bow-crystal-clutch/7.webp",
      "/products/bow-crystal-clutch/8.webp",
      "/products/bow-crystal-clutch/9.webp",
      "/products/bow-crystal-clutch/10.webp",
      "/products/bow-crystal-clutch/11.webp",
      "/products/bow-crystal-clutch/12.webp",
      "/products/bow-crystal-clutch/13.webp",
      "/products/bow-crystal-clutch/14.webp",
      "/products/bow-crystal-clutch/15.webp",
      "/products/bow-crystal-clutch/16.webp",
      "/products/bow-crystal-clutch/17.webp",
      "/products/bow-crystal-clutch/18.webp",
      "/products/bow-crystal-clutch/19.webp",
      "/products/bow-crystal-clutch/20.webp",
      "/products/bow-crystal-clutch/21.webp",
      "/products/bow-crystal-clutch/22.webp",
      "/products/bow-crystal-clutch/23.webp",
      "/products/bow-crystal-clutch/24.webp",
      "/products/bow-crystal-clutch/25.webp",
      "/products/bow-crystal-clutch/26.webp",
      "/products/bow-crystal-clutch/27.webp",
      "/products/bow-crystal-clutch/28.webp",
      "/products/bow-crystal-clutch/29.webp",
      "/products/bow-crystal-clutch/30.webp",
      "/products/bow-crystal-clutch/31.webp",
      "/products/bow-crystal-clutch/32.webp",
      "/products/bow-crystal-clutch/33.webp",
      "/products/bow-crystal-clutch/34.webp",
      "/products/bow-crystal-clutch/35.webp",
      "/products/bow-crystal-clutch/36.webp",
      "/products/bow-crystal-clutch/37.webp",
      "/products/bow-crystal-clutch/38.webp",
      "/products/bow-crystal-clutch/39.webp",
      "/products/bow-crystal-clutch/40.webp",
      "/products/bow-crystal-clutch/41.webp"
    ],
    "colours": [],
    "iconTone": "dark"
  },
  {
    "slug": "teddy-bear-crystal-clutch",
    "name": "Teddy Bear Crystal Clutch",
    "price": "Rs.15,500",
    "compareAt": "Rs.22,500",
    "tags": [
      "New"
    ],
    "soldOut": false,
    "images": [
      "/products/teddy-bear-crystal-clutch/1.webp",
      "/products/teddy-bear-crystal-clutch/2.webp",
      "/products/teddy-bear-crystal-clutch/3.webp",
      "/products/teddy-bear-crystal-clutch/4.webp",
      "/products/teddy-bear-crystal-clutch/5.webp",
      "/products/teddy-bear-crystal-clutch/6.webp",
      "/products/teddy-bear-crystal-clutch/7.webp",
      "/products/teddy-bear-crystal-clutch/8.webp",
      "/products/teddy-bear-crystal-clutch/9.webp",
      "/products/teddy-bear-crystal-clutch/10.webp",
      "/products/teddy-bear-crystal-clutch/11.webp",
      "/products/teddy-bear-crystal-clutch/12.webp",
      "/products/teddy-bear-crystal-clutch/13.webp",
      "/products/teddy-bear-crystal-clutch/14.webp",
      "/products/teddy-bear-crystal-clutch/15.webp"
    ],
    "colours": [
      {
        "name": "Rose gold",
        "hex": "#E0A899",
        "images": []
      },
      {
        "name": "Gold",
        "hex": "#F2D04B",
        "images": []
      },
      {
        "name": "Silver",
        "hex": "#BDBDBD",
        "images": []
      },
      {
        "name": "Bronze",
        "hex": "#B08D57",
        "images": []
      },
      {
        "name": "Black",
        "hex": "#000000",
        "images": []
      },
      {
        "name": "Floral",
        "hex": "#E7B7C4",
        "images": []
      }
    ],
    "iconTone": "dark"
  },
  {
    "slug": "cat-crystal-clutch",
    "name": "Cat Crystal Clutch",
    "price": "Rs.15,500",
    "compareAt": "Rs.19,500",
    "tags": [
      "New"
    ],
    "soldOut": false,
    "images": [
      "/products/cat-crystal-clutch/1.webp",
      "/products/cat-crystal-clutch/2.webp",
      "/products/cat-crystal-clutch/3.webp",
      "/products/cat-crystal-clutch/4.webp",
      "/products/cat-crystal-clutch/5.webp",
      "/products/cat-crystal-clutch/6.webp",
      "/products/cat-crystal-clutch/7.webp"
    ],
    "colours": [
      {
        "name": "Gold",
        "hex": "#F2D04B",
        "images": []
      },
      {
        "name": "Silver",
        "hex": "#BDBDBD",
        "images": []
      },
      {
        "name": "Bronze",
        "hex": "#B08D57",
        "images": []
      },
      {
        "name": "Black",
        "hex": "#000000",
        "images": []
      }
    ],
    "iconTone": "dark"
  },
  {
    "slug": "swan-crystal-clutch",
    "name": "Swan Crystal Clutch",
    "price": "Rs.15,500",
    "compareAt": "Rs.19,500",
    "tags": [
      "-21%"
    ],
    "soldOut": false,
    "images": [
      "/products/swan-crystal-clutch/1.webp",
      "/products/swan-crystal-clutch/2.webp",
      "/products/swan-crystal-clutch/3.webp",
      "/products/swan-crystal-clutch/4.webp",
      "/products/swan-crystal-clutch/5.webp",
      "/products/swan-crystal-clutch/6.webp",
      "/products/swan-crystal-clutch/7.webp",
      "/products/swan-crystal-clutch/8.webp",
      "/products/swan-crystal-clutch/9.webp",
      "/products/swan-crystal-clutch/10.webp",
      "/products/swan-crystal-clutch/11.webp",
      "/products/swan-crystal-clutch/12.webp",
      "/products/swan-crystal-clutch/13.webp",
      "/products/swan-crystal-clutch/14.webp",
      "/products/swan-crystal-clutch/15.webp",
      "/products/swan-crystal-clutch/16.webp",
      "/products/swan-crystal-clutch/17.webp",
      "/products/swan-crystal-clutch/18.webp",
      "/products/swan-crystal-clutch/19.webp",
      "/products/swan-crystal-clutch/20.webp",
      "/products/swan-crystal-clutch/21.webp"
    ],
    "colours": [
      {
        "name": "Grey",
        "hex": "#9A9A9A",
        "images": []
      },
      {
        "name": "Gold",
        "hex": "#F2D04B",
        "images": []
      },
      {
        "name": "Floral",
        "hex": "#E7B7C4",
        "images": []
      },
      {
        "name": "Multicolor",
        "hex": "#C9A0DC",
        "images": []
      },
      {
        "name": "Pink",
        "hex": "#F0A6C0",
        "images": []
      },
      {
        "name": "Silver",
        "hex": "#BDBDBD",
        "images": []
      }
    ],
    "iconTone": "dark"
  },
  {
    "slug": "bird-crystal-clutch",
    "name": "Bird Crystal Clutch",
    "price": "Rs.15,500",
    "compareAt": null,
    "tags": [],
    "soldOut": false,
    "images": [
      "/products/bird-crystal-clutch/1.webp",
      "/products/bird-crystal-clutch/2.webp",
      "/products/bird-crystal-clutch/3.webp",
      "/products/bird-crystal-clutch/4.webp",
      "/products/bird-crystal-clutch/5.webp",
      "/products/bird-crystal-clutch/6.webp",
      "/products/bird-crystal-clutch/7.webp",
      "/products/bird-crystal-clutch/8.webp",
      "/products/bird-crystal-clutch/9.webp",
      "/products/bird-crystal-clutch/10.webp",
      "/products/bird-crystal-clutch/11.webp",
      "/products/bird-crystal-clutch/12.webp",
      "/products/bird-crystal-clutch/13.webp",
      "/products/bird-crystal-clutch/14.webp",
      "/products/bird-crystal-clutch/15.webp",
      "/products/bird-crystal-clutch/16.webp",
      "/products/bird-crystal-clutch/17.webp",
      "/products/bird-crystal-clutch/18.webp",
      "/products/bird-crystal-clutch/19.webp",
      "/products/bird-crystal-clutch/20.webp",
      "/products/bird-crystal-clutch/21.webp",
      "/products/bird-crystal-clutch/22.webp",
      "/products/bird-crystal-clutch/23.webp",
      "/products/bird-crystal-clutch/24.webp",
      "/products/bird-crystal-clutch/25.webp",
      "/products/bird-crystal-clutch/26.webp",
      "/products/bird-crystal-clutch/27.webp",
      "/products/bird-crystal-clutch/28.webp",
      "/products/bird-crystal-clutch/29.webp"
    ],
    "colours": [
      {
        "name": "Rose gold",
        "hex": "#E0A899",
        "images": []
      },
      {
        "name": "Silver",
        "hex": "#BDBDBD",
        "images": []
      },
      {
        "name": "Gold",
        "hex": "#F2D04B",
        "images": []
      },
      {
        "name": "Multicolor",
        "hex": "#C9A0DC",
        "images": []
      },
      {
        "name": "Red",
        "hex": "#E53A2A",
        "images": []
      },
      {
        "name": "Green",
        "hex": "#3E8E5A",
        "images": []
      },
      {
        "name": "Black",
        "hex": "#000000",
        "images": []
      },
      {
        "name": "Gold & silver",
        "hex": "#D8C58A",
        "images": []
      }
    ],
    "iconTone": "dark"
  },
  {
    "slug": "horse-crystal-clutch",
    "name": "Horse Crystal Clutch",
    "price": "Rs.15,500",
    "compareAt": "Rs.19,500",
    "tags": [
      "-21%"
    ],
    "soldOut": false,
    "images": [
      "/products/horse-crystal-clutch/1.webp",
      "/products/horse-crystal-clutch/2.webp"
    ],
    "colours": [],
    "iconTone": "dark"
  },
  {
    "slug": "cupcake-crystal-clutch",
    "name": "Cupcake Crystal Clutch",
    "price": "Rs.15,500",
    "compareAt": null,
    "tags": [],
    "soldOut": false,
    "images": [
      "/products/cupcake-crystal-clutch/1.webp",
      "/products/cupcake-crystal-clutch/2.webp",
      "/products/cupcake-crystal-clutch/3.webp",
      "/products/cupcake-crystal-clutch/4.webp",
      "/products/cupcake-crystal-clutch/5.webp"
    ],
    "colours": [
      {
        "name": "Pink",
        "hex": "#F0A6C0",
        "images": []
      },
      {
        "name": "Green",
        "hex": "#3E8E5A",
        "images": []
      },
      {
        "name": "Silver",
        "hex": "#BDBDBD",
        "images": []
      },
      {
        "name": "Multicolor",
        "hex": "#C9A0DC",
        "images": []
      },
      {
        "name": "Red",
        "hex": "#E53A2A",
        "images": []
      }
    ],
    "iconTone": "dark"
  },
  {
    "slug": "pineapple-crystal-clutch",
    "name": "Pineapple Crystal Clutch",
    "price": "Rs.15,500",
    "compareAt": null,
    "tags": [],
    "soldOut": false,
    "images": [
      "/products/pineapple-crystal-clutch/1.webp",
      "/products/pineapple-crystal-clutch/2.webp",
      "/products/pineapple-crystal-clutch/3.webp",
      "/products/pineapple-crystal-clutch/4.webp"
    ],
    "colours": [],
    "iconTone": "dark"
  },
  {
    "slug": "globe-crystal-clutch",
    "name": "Globe Crystal Clutch",
    "price": "Rs.15,500",
    "compareAt": null,
    "tags": [],
    "soldOut": false,
    "images": [
      "/products/globe-crystal-clutch/1.webp",
      "/products/globe-crystal-clutch/2.webp",
      "/products/globe-crystal-clutch/3.webp",
      "/products/globe-crystal-clutch/4.webp",
      "/products/globe-crystal-clutch/5.webp",
      "/products/globe-crystal-clutch/6.webp",
      "/products/globe-crystal-clutch/7.webp"
    ],
    "colours": [],
    "iconTone": "dark"
  },
  {
    "slug": "butterfly-crystal-clutch",
    "name": "Butterfly Crystal Clutch",
    "price": "Rs.15,500",
    "compareAt": null,
    "tags": [],
    "soldOut": false,
    "images": [
      "/products/butterfly-crystal-clutch/1.webp",
      "/products/butterfly-crystal-clutch/2.webp",
      "/products/butterfly-crystal-clutch/3.webp",
      "/products/butterfly-crystal-clutch/4.webp",
      "/products/butterfly-crystal-clutch/5.webp",
      "/products/butterfly-crystal-clutch/6.webp"
    ],
    "colours": [],
    "iconTone": "dark"
  },
  {
    "slug": "coach-tabby-bag",
    "name": "Coach Tabby Bag",
    "price": "Rs.12,500",
    "compareAt": "Rs.16,500",
    "tags": [
      "New"
    ],
    "soldOut": false,
    "images": [
      "/products/coach-tabby-bag/1.webp",
      "/products/coach-tabby-bag/2.webp",
      "/products/coach-tabby-bag/3.webp",
      "/products/coach-tabby-bag/4.webp",
      "/products/coach-tabby-bag/5.webp",
      "/products/coach-tabby-bag/6.webp",
      "/products/coach-tabby-bag/7.webp",
      "/products/coach-tabby-bag/8.webp",
      "/products/coach-tabby-bag/9.webp",
      "/products/coach-tabby-bag/10.webp",
      "/products/coach-tabby-bag/11.webp",
      "/products/coach-tabby-bag/12.webp",
      "/products/coach-tabby-bag/13.webp",
      "/products/coach-tabby-bag/14.webp",
      "/products/coach-tabby-bag/15.webp",
      "/products/coach-tabby-bag/16.webp",
      "/products/coach-tabby-bag/17.webp",
      "/products/coach-tabby-bag/18.webp"
    ],
    "colours": [
      {
        "name": "Blue",
        "hex": "#4A78D0",
        "images": []
      },
      {
        "name": "Black",
        "hex": "#000000",
        "images": []
      },
      {
        "name": "Multicolor",
        "hex": "#C9A0DC",
        "images": []
      },
      {
        "name": "Tie-dye",
        "hex": "#8FB3E0",
        "images": []
      },
      {
        "name": "Animal",
        "hex": "#B8905A",
        "images": []
      }
    ],
    "iconTone": "dark"
  },
  {
    "slug": "chanel-classic-flap-quilted-bag",
    "name": "Chanel Classic Flap Quilted Bag",
    "price": "Rs.12,500",
    "compareAt": "Rs.15,550",
    "tags": [
      "New"
    ],
    "soldOut": false,
    "images": [
      "/products/chanel-classic-flap-quilted-bag/1.webp",
      "/products/chanel-classic-flap-quilted-bag/2.webp",
      "/products/chanel-classic-flap-quilted-bag/3.webp",
      "/products/chanel-classic-flap-quilted-bag/4.webp",
      "/products/chanel-classic-flap-quilted-bag/5.webp",
      "/products/chanel-classic-flap-quilted-bag/6.webp",
      "/products/chanel-classic-flap-quilted-bag/7.webp"
    ],
    "colours": [],
    "iconTone": "dark"
  },
  {
    "slug": "aldo-floral-flap-bag",
    "name": "Aldo Floral Flap Bag",
    "price": "Rs.8,500",
    "compareAt": "Rs.10,500",
    "tags": [
      "-19%"
    ],
    "soldOut": false,
    "images": [
      "/products/aldo-floral-flap-bag/1.webp",
      "/products/aldo-floral-flap-bag/2.webp",
      "/products/aldo-floral-flap-bag/3.webp",
      "/products/aldo-floral-flap-bag/4.webp"
    ],
    "colours": [
      {
        "name": "Floral",
        "hex": "#E7B7C4",
        "images": []
      },
      {
        "name": "Black",
        "hex": "#000000",
        "images": []
      },
      {
        "name": "Blue",
        "hex": "#4A78D0",
        "images": []
      },
      {
        "name": "Shocking pink",
        "hex": "#F0449B",
        "images": []
      },
      {
        "name": "Red",
        "hex": "#E53A2A",
        "images": []
      }
    ],
    "iconTone": "dark"
  },
  {
    "slug": "coach-teri-hobo-bag",
    "name": "Coach Teri Hobo Bag",
    "price": "Rs.8,500",
    "compareAt": "Rs.11,500",
    "tags": [
      "-26%"
    ],
    "soldOut": false,
    "images": [
      "/products/coach-teri-hobo-bag/1.webp",
      "/products/coach-teri-hobo-bag/2.webp",
      "/products/coach-teri-hobo-bag/3.webp",
      "/products/coach-teri-hobo-bag/4.webp",
      "/products/coach-teri-hobo-bag/5.webp",
      "/products/coach-teri-hobo-bag/6.webp",
      "/products/coach-teri-hobo-bag/7.webp",
      "/products/coach-teri-hobo-bag/8.webp",
      "/products/coach-teri-hobo-bag/9.webp",
      "/products/coach-teri-hobo-bag/10.webp",
      "/products/coach-teri-hobo-bag/11.webp",
      "/products/coach-teri-hobo-bag/12.webp",
      "/products/coach-teri-hobo-bag/13.webp"
    ],
    "colours": [
      {
        "name": "Black",
        "hex": "#000000",
        "images": []
      },
      {
        "name": "Brown",
        "hex": "#8B5A3C",
        "images": []
      },
      {
        "name": "White",
        "hex": "#F5F5F0",
        "images": []
      },
      {
        "name": "Green",
        "hex": "#3E8E5A",
        "images": []
      }
    ],
    "iconTone": "dark"
  },
  {
    "slug": "coach-hobo-with-chain-bag",
    "name": "Coach Hobo with Chain Bag",
    "price": "Rs.6,500",
    "compareAt": null,
    "tags": [],
    "soldOut": false,
    "images": [
      "/products/coach-hobo-with-chain-bag/1.webp",
      "/products/coach-hobo-with-chain-bag/2.webp",
      "/products/coach-hobo-with-chain-bag/3.webp",
      "/products/coach-hobo-with-chain-bag/4.webp",
      "/products/coach-hobo-with-chain-bag/5.webp",
      "/products/coach-hobo-with-chain-bag/6.webp",
      "/products/coach-hobo-with-chain-bag/7.webp",
      "/products/coach-hobo-with-chain-bag/8.webp",
      "/products/coach-hobo-with-chain-bag/9.webp",
      "/products/coach-hobo-with-chain-bag/10.webp",
      "/products/coach-hobo-with-chain-bag/11.webp",
      "/products/coach-hobo-with-chain-bag/12.webp"
    ],
    "colours": [],
    "iconTone": "dark"
  },
  {
    "slug": "small-crescent-moon-bag",
    "name": "Small Crescent / Moon Bag",
    "price": "Rs.12,500",
    "compareAt": null,
    "tags": [],
    "soldOut": false,
    "images": [
      "/products/small-crescent-moon-bag/1.webp",
      "/products/small-crescent-moon-bag/2.webp",
      "/products/small-crescent-moon-bag/3.webp"
    ],
    "colours": [],
    "iconTone": "dark"
  },
  {
    "slug": "coach-bucket-bag",
    "name": "Coach Bucket Bag",
    "price": "Rs.7,500",
    "compareAt": "Rs.9,500",
    "tags": [
      "-21%"
    ],
    "soldOut": false,
    "images": [
      "/products/coach-bucket-bag/1.webp",
      "/products/coach-bucket-bag/2.webp",
      "/products/coach-bucket-bag/3.webp",
      "/products/coach-bucket-bag/4.webp",
      "/products/coach-bucket-bag/5.webp",
      "/products/coach-bucket-bag/6.webp",
      "/products/coach-bucket-bag/7.webp",
      "/products/coach-bucket-bag/8.webp",
      "/products/coach-bucket-bag/9.webp",
      "/products/coach-bucket-bag/10.webp",
      "/products/coach-bucket-bag/11.webp",
      "/products/coach-bucket-bag/12.webp",
      "/products/coach-bucket-bag/13.webp"
    ],
    "colours": [
      {
        "name": "Beige",
        "hex": "#E8DCC2",
        "images": []
      },
      {
        "name": "Pink",
        "hex": "#F0A6C0",
        "images": []
      },
      {
        "name": "Multicolor",
        "hex": "#C9A0DC",
        "images": []
      },
      {
        "name": "Blue",
        "hex": "#4A78D0",
        "images": []
      }
    ],
    "iconTone": "dark"
  },
  {
    "slug": "chanel-kelly-style-top-handle-bag",
    "name": "Chanel Kelly Style Top Handle Bag",
    "price": "Rs.13,500",
    "compareAt": "Rs.16,500",
    "tags": [
      "-18%"
    ],
    "soldOut": false,
    "images": [
      "/products/chanel-kelly-style-top-handle-bag/1.webp"
    ],
    "colours": [],
    "iconTone": "dark"
  },
  {
    "slug": "lv-onthego-tote-bag",
    "name": "LV OnTheGo Tote Bag",
    "price": "Rs.18,500",
    "compareAt": "Rs.22,500",
    "tags": [
      "-18%"
    ],
    "soldOut": false,
    "images": [
      "/products/lv-onthego-tote-bag/1.webp",
      "/products/lv-onthego-tote-bag/2.webp",
      "/products/lv-onthego-tote-bag/3.webp",
      "/products/lv-onthego-tote-bag/4.webp"
    ],
    "colours": [
      {
        "name": "Floral",
        "hex": "#E7B7C4",
        "images": []
      },
      {
        "name": "Black",
        "hex": "#000000",
        "images": []
      }
    ],
    "iconTone": "dark"
  },
  {
    "slug": "coach-city-tote-bag",
    "name": "Coach City Tote Bag",
    "price": "Rs.11,500",
    "compareAt": "Rs.16,500",
    "tags": [
      "-30%"
    ],
    "soldOut": false,
    "images": [
      "/products/coach-city-tote-bag/1.webp",
      "/products/coach-city-tote-bag/2.webp"
    ],
    "colours": [],
    "iconTone": "dark"
  },
  {
    "slug": "coach-signature-tote-bag",
    "name": "Coach Signature Tote Bag",
    "price": "Rs.8,500",
    "compareAt": "Rs.12,500",
    "tags": [
      "-32%"
    ],
    "soldOut": false,
    "images": [
      "/products/coach-signature-tote-bag/1.webp",
      "/products/coach-signature-tote-bag/2.webp",
      "/products/coach-signature-tote-bag/3.webp",
      "/products/coach-signature-tote-bag/4.webp",
      "/products/coach-signature-tote-bag/5.webp",
      "/products/coach-signature-tote-bag/6.webp",
      "/products/coach-signature-tote-bag/7.webp",
      "/products/coach-signature-tote-bag/8.webp",
      "/products/coach-signature-tote-bag/9.webp",
      "/products/coach-signature-tote-bag/10.webp",
      "/products/coach-signature-tote-bag/11.webp",
      "/products/coach-signature-tote-bag/12.webp"
    ],
    "colours": [
      {
        "name": "Beige",
        "hex": "#E8DCC2",
        "images": []
      },
      {
        "name": "Brown",
        "hex": "#8B5A3C",
        "images": []
      },
      {
        "name": "Black",
        "hex": "#000000",
        "images": []
      },
      {
        "name": "Floral",
        "hex": "#E7B7C4",
        "images": []
      },
      {
        "name": "White",
        "hex": "#F5F5F0",
        "images": []
      }
    ],
    "iconTone": "dark"
  },
  {
    "slug": "coach-mollie-tote-bag",
    "name": "Coach Mollie Tote Bag",
    "price": "Rs.12,500",
    "compareAt": "Rs.20,300",
    "tags": [
      "-38%"
    ],
    "soldOut": false,
    "images": [
      "/products/coach-mollie-tote-bag/1.webp",
      "/products/coach-mollie-tote-bag/2.webp",
      "/products/coach-mollie-tote-bag/3.webp",
      "/products/coach-mollie-tote-bag/4.webp",
      "/products/coach-mollie-tote-bag/5.webp",
      "/products/coach-mollie-tote-bag/6.webp",
      "/products/coach-mollie-tote-bag/7.webp",
      "/products/coach-mollie-tote-bag/8.webp",
      "/products/coach-mollie-tote-bag/9.webp",
      "/products/coach-mollie-tote-bag/10.webp",
      "/products/coach-mollie-tote-bag/11.webp",
      "/products/coach-mollie-tote-bag/12.webp",
      "/products/coach-mollie-tote-bag/13.webp",
      "/products/coach-mollie-tote-bag/14.webp",
      "/products/coach-mollie-tote-bag/15.webp",
      "/products/coach-mollie-tote-bag/16.webp",
      "/products/coach-mollie-tote-bag/17.webp",
      "/products/coach-mollie-tote-bag/18.webp",
      "/products/coach-mollie-tote-bag/19.webp",
      "/products/coach-mollie-tote-bag/20.webp",
      "/products/coach-mollie-tote-bag/21.webp",
      "/products/coach-mollie-tote-bag/22.webp",
      "/products/coach-mollie-tote-bag/23.webp",
      "/products/coach-mollie-tote-bag/24.webp",
      "/products/coach-mollie-tote-bag/25.webp",
      "/products/coach-mollie-tote-bag/26.webp",
      "/products/coach-mollie-tote-bag/27.webp",
      "/products/coach-mollie-tote-bag/28.webp",
      "/products/coach-mollie-tote-bag/29.webp",
      "/products/coach-mollie-tote-bag/30.webp",
      "/products/coach-mollie-tote-bag/31.webp",
      "/products/coach-mollie-tote-bag/32.webp",
      "/products/coach-mollie-tote-bag/33.webp"
    ],
    "colours": [
      {
        "name": "Beige",
        "hex": "#E8DCC2",
        "images": []
      },
      {
        "name": "Pink",
        "hex": "#F0A6C0",
        "images": []
      },
      {
        "name": "Yellow",
        "hex": "#F4E04D",
        "images": []
      },
      {
        "name": "Navy",
        "hex": "#1F2A5C",
        "images": []
      },
      {
        "name": "Bronze",
        "hex": "#B08D57",
        "images": []
      }
    ],
    "iconTone": "dark"
  }
];

/** Which category each bag is in. Home rows hide the New Arrivals bags, so this is kept apart from them. */
export const categoryBySlug: Record<string, "fancy-clutches" | "cross-body" | "premium-bags" | "totes"> = {
  "rose-flower-crystal-clutch": "fancy-clutches",
  "bow-crystal-clutch": "fancy-clutches",
  "teddy-bear-crystal-clutch": "fancy-clutches",
  "cat-crystal-clutch": "fancy-clutches",
  "swan-crystal-clutch": "fancy-clutches",
  "bird-crystal-clutch": "fancy-clutches",
  "horse-crystal-clutch": "fancy-clutches",
  "cupcake-crystal-clutch": "fancy-clutches",
  "pineapple-crystal-clutch": "fancy-clutches",
  "globe-crystal-clutch": "fancy-clutches",
  "butterfly-crystal-clutch": "fancy-clutches",
  "coach-tabby-bag": "cross-body",
  "chanel-classic-flap-quilted-bag": "cross-body",
  "aldo-floral-flap-bag": "cross-body",
  "coach-teri-hobo-bag": "cross-body",
  "coach-hobo-with-chain-bag": "cross-body",
  "small-crescent-moon-bag": "cross-body",
  "coach-bucket-bag": "cross-body",
  "chanel-kelly-style-top-handle-bag": "premium-bags",
  "lv-onthego-tote-bag": "totes",
  "coach-city-tote-bag": "totes",
  "coach-signature-tote-bag": "totes",
  "coach-mollie-tote-bag": "totes"
};

/** Home page rows. A bag appears in one row only, so New Arrivals bags are not repeated in their category row. */
export const rows = {
  "newArrivals": [
    "rose-flower-crystal-clutch",
    "bow-crystal-clutch",
    "teddy-bear-crystal-clutch",
    "cat-crystal-clutch",
    "coach-tabby-bag",
    "chanel-classic-flap-quilted-bag"
  ],
  "premium": [
    "chanel-kelly-style-top-handle-bag"
  ],
  "crystal": [
    "swan-crystal-clutch",
    "bird-crystal-clutch",
    "horse-crystal-clutch",
    "cupcake-crystal-clutch",
    "pineapple-crystal-clutch",
    "globe-crystal-clutch",
    "butterfly-crystal-clutch"
  ],
  "totes": [
    "lv-onthego-tote-bag",
    "coach-city-tote-bag",
    "coach-signature-tote-bag",
    "coach-mollie-tote-bag"
  ],
  "crossBody": [
    "aldo-floral-flap-bag",
    "coach-teri-hobo-bag",
    "coach-hobo-with-chain-bag",
    "small-crescent-moon-bag",
    "coach-bucket-bag"
  ]
} as const;
