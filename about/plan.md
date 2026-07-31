## Yaggapitiya Junction by Galax — full site build

### Stack note
The project runs on React + TypeScript + Tailwind v4 + TanStack Start (not Next.js — routing is fixed here, everything you asked for works the same). Animations via Framer Motion. Backend, auth, database and image storage via Lovable Cloud (Postgres + auth + storage, no external accounts).

### Design system
- Black `#000000` base, secondary `#111111`, cards `#1B1B1B`, white text, secondary `#CCCCCC`, orange `#D46A00` accent with gradients.
- Outfit for headings, Manrope for body (loaded via link tag in root).
- Rounded corners, soft shadows, subtle glass panels for nav/modals, large display typography, mobile-first.
- Logo added as a brand asset and used in nav + footer.
- Shared motion primitives: fade-up, slide, scale, hover-lift, image reveal, page transition.

### Pages
1. **Home** — hero (full-bleed atmosphere image, brand lockup, tagline, Explore Menu / Visit Us), masonry featured gallery with fullscreen lightbox, signature dish cards, Why Choose Us icon cards, customer-experience typographic section, Visit Today CTA banner.
2. **About** — About Us (Galax Group mention), story timeline, mission + vision cards, values grid, gallery.
3. **News Feed** — post cards (thumb, title, preview, date, like/comment counts, Read More); admin-only New Post button + editor (title, subtitle, rich text, up to 3 images, tags, publish / draft / preview); edit, delete with confirm, publish/unpublish.
4. **Post detail** — hero image, title, date, author, article body with up to 3 inline images, like button (one per user, live count), comments (avatar, name, date, newest first), back button.
5. **Menu** — grid tiles (image, name, category, price), category filter chips + search with no reload, animated detail modal (large image, description, ingredients, availability, price); admin add/edit/delete with confirm.
6. **Contact** — contact info, hours, map embed placeholder, social icons (Facebook, Instagram, TikTok, WhatsApp), feedback form stored in DB with success state.
7. **Auth** — email/password login + signup at `/auth`.
8. **Admin dashboard** — sidebar (Dashboard, Blog Posts, Menu Items, Feedback, Users, Settings) and stat cards: posts, menu items, users, comments, likes.

### Navigation & footer
Glass top bar: logo left; Home / About / News Feed / Menu / Contact; right side Login, or avatar dropdown (My Profile, Logout) plus Dashboard for admins. Mobile drawer. Footer with logo, quick links, opening hours, socials, contact, copyright.

### Database (Lovable Cloud)
`profiles` (id, name, email, avatar), `user_roles` (separate table, admin/user enum + `has_role` function — roles never on profiles, for security), `posts`, `comments`, `likes` (unique per user+post), `menu_items`, `feedback`. RLS on every table: public read for published posts / available menu items, authenticated write for own comments and likes, admin-only writes elsewhere, feedback insert public and read admin-only. Storage buckets for post and menu images. Seeded demo menu items and posts so the site looks alive immediately.

### Content
Placeholder contact details, hours and address (easy to swap later) and AI-generated café/food photography in the brand's warm, dark, industrial style.

### Build order
Design system + layout/nav/footer → Cloud setup, schema, auth → Home → About → Menu (+admin) → News Feed and post detail (+editor) → Contact → Admin dashboard → SEO metadata per route and a11y/responsive pass.
