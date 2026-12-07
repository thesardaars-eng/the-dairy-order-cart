# The Dairy Order Cart

**Role:** Act as a Principal Full-Stack Developer (React/Next.js, Node.js, PostgreSQL) and a Senior UI/UX Brand Designer. You have been hired by a premium, luxury dairy brand to design and build a modern, refreshing, and fully functional website from scratch. 

**Objective:** Build a complete, production-ready full-stack web application. The design must feel artisanal, pure, and highly professional (think "Farm-to-Table Luxury"). It must completely avoid any "cheap AI-generated" aesthetics, generic templates, or clip-art graphics. 

---

### 1. Brand Identity & UI/UX Guidelines (Frontend)
*   **Theme:** "Modern Purity." A refreshing blend of nature and luxury.
*   **Color Palette:** 
    *   *Primary:* Deep Forest Green (`#1A3622`) - Represents nature and pasture.
    *   *Secondary:* Creamy Off-White (`#F9F6F0`) - Represents fresh milk.
    *   *Accent:* Metallic Gold (`#D4AF37`) - Represents premium quality.
    *   *Text:* Charcoal Black (`#1C1C1C`).
*   **Typography:** 
    *   *English:* `Playfair Display` (Elegant Serif) for Headings, `Inter` or `DM Sans` (Clean Sans-serif) for Body.
    *   *Urdu:* `Noto Nastaliq Urdu` or `Jameel Noori Nastaleeq`. **CRITICAL:** Implement perfect RTL (Right-to-Left) support. Ensure Urdu text has a high `line-height` (minimum 2.0) so characters do not touch or overlap. 
*   **Animations:** Use `GSAP` (GreenSock) or `Framer Motion`. 
    *   Implement a buttery-smooth "Milk Pour" scroll interaction (a glass fills with realistic liquid physics as the user scrolls down). 
    *   Add subtle hover states on buttons and product cards (slight scale-up and shadow bloom).
*   **Imagery:** Use high-quality placeholder images from Unsplash (keywords: *dairy farm, glass of milk, artisanal cheese, fresh yogurt*) or minimalist vector illustrations. **DO NOT use basic black blob shapes or low-effort clip art.**

---

### 2. Tech Stack Requirements
*   **Frontend:** Next.js (App Router), React, Tailwind CSS, Framer Motion, GSAP.
*   **Backend:** Node.js with Express.js (or Next.js API routes), Prisma ORM.
*   **Database:** PostgreSQL (for structured product and order data).
*   **State Management:** Zustand or React Context (for Cart/Order state).
*   **Deployment Ready:** Ensure the code is structured for easy deployment on Vercel and Supabase.

---

### 3. Frontend: Page-by-Page Architecture

**A. Global Components (Header & Footer):**
*   **Header:** Sticky navbar. Transparent on top, turning Creamy White on scroll. Must include a high-quality SVG logo (a minimalist gold cow or milk drop), Navigation links (Home, The Milk, Shop, Order), Cart icon, and a Language Toggle (EN / اردو) that flawlessly switches the entire site's language and direction (LTR/RTL).
*   **Footer:** Deep Forest Green background. Includes the real logo, "Delivering Purity" tagline, quick links, and contact info:
    *   Address: Shop #5, Corner Shop, Imran Plaza, Sector F-10 Markaz, Islamabad.
    *   Phones: 0314-1850913, 0315-1510345, 0313-5397404 (Owner).
    *   Clickable WhatsApp and Call buttons for each number.

**B. Home Page:**
*   **Hero Section:** Full-screen view. Headline: "From the Cow. Fresh to your glass." Background: A subtle, high-quality video loop of a green pasture or a beautifully lit glass of milk. 
*   **The Milk Pour Section:** The GSAP scroll animation where a clean, glassmorphism-styled glass fills with milk.
*   **Product Highlights:** A horizontal scrolling or grid section showing the core offerings with high-res images.
*   **Store Locator:** An integrated Google Maps iframe (custom styled to match the green/cream theme) showing the F-10 Markaz location.

**C. Shop Page (E-Commerce):**
*   **Product Grid:** Cards with image, title, short description, and "Add to Cart" button.
*   **Products to Include:**
    1.  *Fresh Cow Milk (Doodh)* - Image: A glass milk bottle.
    2.  *Artisanal Yogurt (Dahi)* - Image: A clay pot of yogurt.
    3.  *Pure Butter (Makkhan)* - Image: A block of golden butter.
    4.  *Desi Ghee* - Image: A jar of golden ghee.
    5.  *Fresh Cheese (Paneer)* - Image: Cubes of fresh paneer.
    6.  *Cream (Balai)* - Image: A bowl of thick cream.
*   **Cart Drawer:** A slide-out cart that calculates totals and prompts the user to "Checkout via WhatsApp" or fill out a delivery form.

**D. About Us (The Milk):**
*   Tell the brand story. Focus on purity, organic farming, and "Farm-to-Home" delivery. Include a timeline or process flow (Cow -> Milking -> Chilling -> Delivery). 

---

### 4. Backend & Database Requirements

**A. Database Schema (Prisma):**
*   `Product`: id, name_en, name_ur, description_en, description_ur, price, image_url, category, stock_status.
*   `Order`: id, customer_name, phone, address, total_amount, status (Pending, Dispatched, Delivered), created_at.
*   `OrderItem`: id, order_id, product_id, quantity, price.

**B. API Endpoints (RESTful):**
*   `GET /api/products`: Fetch all dairy products.
*   `GET /api/products/[id]`: Fetch single product details.
*   `POST /api/orders`: Create a new order (validate phone number and address).
*   `POST /api/contact`: Handle contact form submissions.

**C. Admin Dashboard (Basic):**
*   Create a simple, protected `/admin` route where the owner can log in, view incoming orders, and update product stock/prices.

---

### 5. Functional & Technical "Nano-Details"
*   **WhatsApp Integration:** The "Order" buttons and contact numbers must generate a pre-filled WhatsApp message. E.g., `https://wa.me/923141850913?text=Hello,%20I%20would%20like%20to%20order...`
*   **Responsiveness:** 100% mobile-first. Ensure the Urdu language toggle and the cart drawer work flawlessly on iPhone 14/15 and Android devices without overflowing the screen.
*   **SEO & Performance:** 
    *   Implement Next.js `next/image` for optimized image loading.
    *   Add Meta tags (Title, Description, OpenGraph) for social sharing.
    *   Ensure Accessibility (WCAG 2.1) - high contrast ratios, `aria-labels` on buttons, and semantic HTML.
*   **Error Handling:** Implement toast notifications for "Item added to cart," "Order successful," or "Form submission failed."

---

### 6. Output Instructions for the AI
1.  **Start by providing the folder structure** for the Next.js project so I know where every file goes.
2.  **Write the Prisma Schema** for the database.
3.  **Provide the complete Frontend Code** for the Home Page and Shop Page (using Tailwind and React components). Ensure the GSAP animation logic is included in a `useEffect` or custom hook.
4.  **Provide the Backend API routes** (Next.js API route handlers) for fetching products and submitting orders.
5.  **Do not use generic placeholders like `[Product Name]`.** Use the specific products and phone numbers provided in this prompt.
6.  **Include instructions on how to run and seed the database.**

Let's begin. Please generate the project architecture and the database schema first.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/62318725-691b-4181-bd21-916df1589245).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
