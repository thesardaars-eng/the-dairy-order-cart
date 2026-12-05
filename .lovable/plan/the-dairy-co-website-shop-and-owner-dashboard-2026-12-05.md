# The Dairy Co. — website, shop and owner dashboard

## One thing to know first
This project runs on Lovable's own setup, not Next.js, Express or Prisma, and those cannot be swapped in here. Everything you asked for is still built: the same pages, the same database tables, the same four web addresses for products, orders and contact, and a protected owner area. The database is PostgreSQL (Lovable Cloud). Because of this, I will build the working site directly rather than hand over Next.js and Prisma code listings and seed instructions; the products are loaded into the database for you.

## What you will get

### Look and feel
- Forest green, cream, gold and charcoal exactly as specified; Playfair Display headings, Inter body text.
- Your uploaded gold cow seal as the logo in the header, footer and browser tab.
- Urdu in Noto Nastaliq Urdu with generous line spacing, and the whole site flipping right-to-left when اردو is chosen. The choice is remembered on the next visit.
- Soft scale-and-glow on buttons and product cards; motion is reduced for visitors who ask their device for less animation.

### Pages
1. Home
   - Full-screen opening with "From the Cow. Fresh to your glass." over a quiet looping pasture video, with a still image fallback.
   - Milk pour: a frosted glass that fills with a rippling milk surface as you scroll, with short lines of copy revealed at each level.
   - Product highlights: the six products in a horizontal strip linking to the shop.
   - Store locator: Google map of Imran Plaza, F-10 Markaz in a green-and-gold frame, with address and Call / WhatsApp buttons.
2. The Milk (About): brand story plus a four-step journey: Cow, Milking, Chilling, Delivery.
3. Shop: product cards (photo, name, short description, price, stock badge, Add to Cart) for Doodh, Dahi, Makkhan, Desi Ghee, Paneer and Balai.
4. Order: delivery form (name, phone, address, notes) with the cart summary, plus a contact form.
5. Owner area (/admin): sign in, see incoming orders, move them between Pending, Dispatched and Delivered, and edit each product's price and stock.

### Everywhere
- Sticky header: clear at the top, cream once you scroll; links Home, The Milk, Shop, Order; cart icon with item count; EN / اردو toggle; a tidy menu on phones.
- Slide-out cart: change quantities, see the total, then "Checkout via WhatsApp" (opens WhatsApp with the full order pre-written to 0314-1850913) or "Fill delivery form".
- Footer in forest green: logo, "Delivering Purity", quick links, address and the three numbers, each with Call and WhatsApp buttons.
- Small pop-up confirmations: item added, order placed, message sent, something went wrong.
- Sharing titles and descriptions for every page; readable contrast, labelled buttons, keyboard-friendly.

## Things I will fill in until you give me the real ones
- Prices in rupees (invented placeholders, editable from the owner area).
- Product photos, the hero video and the story text: created for the brand rather than borrowed stock, so they match each other.
- Urdu wording: written by me; worth a read by a native speaker.

## Limits worth knowing
- The embedded Google map cannot be recoloured; it is framed in brand colours instead. A fully green/cream map needs a Google Maps connection, which can be added later.
- The first owner account: you sign up on the owner sign-in page, then tell me the email and I mark it as the owner. Nobody else who signs up can see the dashboard.

## Build order
1. Brand colours, fonts, logo, language switch and right-to-left support.
2. Header, footer, cart and pop-up messages.
3. Database tables and the six products.
4. Shop and Order pages with real saving of orders.
5. Home page, including the milk pour.
6. The Milk page.
7. Owner sign-in and dashboard.
8. Check on phone and desktop sizes in both languages.

## Technical details
- Stack: TanStack Start (React 19, Vite), Tailwind v4 tokens in `src/styles.css`, Lovable Cloud (PostgreSQL + auth). Added packages: `gsap` (ScrollTrigger for the pour), `motion` (hover and reveal), `zustand` (cart, persisted).
- Routes: `index.tsx`, `the-milk.tsx`, `shop.tsx`, `order.tsx`, `admin.login.tsx`, `_authenticated/admin.tsx`; each with its own `head()`.
- i18n: a dictionary in `src/lib/i18n` plus a context that sets `lang` and `dir` on `<html>`; logical Tailwind classes (`ms-`, `pe-`, `text-start`) so layouts mirror.
- Tables:
  - `products`: id, name_en, name_ur, description_en, description_ur, price, image_url, category, stock_status
  - `orders`: id, customer_name, phone, address, notes, total_amount, status (pending / dispatched / delivered), created_at
  - `order_items`: id, order_id, product_id, quantity, price
  - `contact_messages`: id, name, phone, message, created_at
  - `user_roles` with a `has_role` function for the owner check
- Access rules: anyone can read products; orders, order items and contact messages are written only by server code and read only by admins; only admins update products and order status.
- Endpoints under `src/routes/api/public/`: `GET products`, `GET products/$id`, `POST orders`, `POST contact`. Inputs validated with zod (Pakistani mobile format, address length); order totals are recalculated on the server from stored prices, never trusted from the browser.
- The app itself uses server functions in `src/lib/*.functions.ts` sharing the same helpers.
- Images: logo via Lovable Assets, generated product photos with fixed dimensions and lazy loading below the first screen (stands in for `next/image`).
- Tests: order total calculation, phone validation and WhatsApp message building.
