# Venues Laxe website

Next.js, TypeScript and Tailwind CSS. Pages: Home, About us, Services, Gallery, Contact us, FAQ.

## Run it
Needs Node.js 20.9 or newer.

    npm install
    npm run dev          # http://localhost:3000

For production: `npm run build`, then `npm start`.

## 1. Add your content
Everything is in `src/content/site.ts`. Text in `[brackets]` is highlighted on the site until
you replace it. List what is left with:

    npm run check:content

- Remove services, reasons, values or FAQs you do not need.
- Set `testimonials` or `milestones` to `[]` to hide those sections.
- WhatsApp: enter the full number with country code.
- Social links: paste full `https://` addresses, or delete the ones you do not use.
- Read the headings and button text in `src/app` and `src/components` as well. They are draft copy.

## 2. Add your photos
The current pictures are original illustrations, not photos of any real place.

1. Put your files in `public/images/`.
2. In `site.ts`, update `src` and `alt`, and set `isPlaceholder: false`.
3. For gallery items, also set `width` and `height` to the photo's pixel size.
4. Replace `public/og.jpg` (1200 x 630), the picture shown when the site is shared.

Next.js resizes and converts images automatically. Give a replaced file a new name so old
cached copies are not shown.

## 3. Connect the contact form
Copy `.env.example` to `.env.local` and set ONE option:

- **Email:** `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` (a sender on a domain
  verified in Resend).
- **Webhook:** `CONTACT_WEBHOOK_URL`, which receives each enquiry as JSON.

Until then the form validates input and tells the visitor the message was not sent.
Send yourself a test message after setting it up.

## 4. Go live
Use a host that runs Next.js with a server (for example Vercel, or any Node.js host). A plain
static file host will not run the contact form. For PHP hosting, see the next section.

- Add the same environment variables on the host.
- Set `NEXT_PUBLIC_SITE_URL` to your real address.
- When no placeholders remain, set `NEXT_PUBLIC_ALLOW_INDEXING=true`. **Until you do, search
  engines are asked not to list the site.**
- Rebuild after changing any `NEXT_PUBLIC_` value.
- The form collects personal details, so check whether you need a privacy notice.

## InfinityFree (PHP hosting, no Node.js)

    npm install
    npm run build:infinityfree

Upload everything INSIDE `out/` to the `htdocs` folder, including the hidden `.htaccess` file.
Put the site at the root of the domain, not in a subfolder.

- Set `NEXT_PUBLIC_SITE_URL` (and later `NEXT_PUBLIC_ALLOW_INDEXING`) in `.env.local` BEFORE
  building. They are written into the pages.
- Content is written into the pages too: after editing `site.ts` or photos, build and upload again.
- Contact form: `send-enquiry.php` replaces the Node API. Fill in `mail-config.php` on the server
  (Gmail address, Google App Password, receiving inbox). It sends over port 587.
- When you upload again, do not overwrite your filled-in `mail-config.php`.

## Security notes
The contact route validates on the server, limits request size, rejects other origins, has a
hidden spam trap and limits each address to 5 requests in 10 minutes. The limit is held in
memory per server and relies on your host reporting the visitor's address correctly. Add a
CAPTCHA or a shared rate limiter if you receive heavy spam. Never commit `.env.local`.

## Structure

    src/app/          pages, contact API, sitemap, robots
    src/components/   header, footer, form, gallery and other shared parts
    src/content/      all editable content
    src/lib/          validation, delivery, rate limit, SEO helpers
    infinityfree/     PHP form handler, email settings and .htaccess for PHP hosting
