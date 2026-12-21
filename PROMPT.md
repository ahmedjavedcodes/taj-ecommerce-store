# Paste this into Claude Code

1. Unzip `taj-webstore-build.zip`. You get a folder called `taj-build-spec`.
2. In Terminal:
   ```
   mkdir taj-store && cd taj-store
   ```
   Move the `taj-build-spec` folder into `taj-store`, then run `claude`.
3. Paste the message below as your first message.

---

Read `taj-build-spec/SPEC.md` fully, then every file in `taj-build-spec/design/`. This is the TAJ handbag webstore. Build it in this folder, following SPEC.md exactly, phase by phase in the order of section 14.

- The design HTML files decide how everything looks; match them at 1440px and 390px. SPEC.md decides behaviour, data and rules.
- Copy `taj-build-spec/images/` to `public/images/`.
- Follow section 2 (hard rules) and section 3 (owner's style rules) without exceptions. Keep every placeholder like [PRICE] and [YOUR WHATSAPP] as it is.
- Use only free services (section 4).
- I'm not a developer. At the end of each phase run the build and lint, start `npm run dev`, and tell me in plain words what to open and check. Wait for my OK before starting the next phase.
- When you need something from me (Supabase keys, Resend key, my WhatsApp number), stop and tell me exactly where to click to get it.

Start with phase 1.
