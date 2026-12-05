# Google Business Profile: local session handoff prompt

Run this from a Claude Code session started **on Temi's computer**, in this project folder, with Chrome open, the Claude in Chrome extension connected, and both Chrome profiles signed in. The cloud session cannot reach Chrome, so this has to run locally.

## Paste this into the local session

```
Read CLAUDE.md, AGENTS.md and docs/reddit-seo/brand-context.md first. Then elevate the Google Business Profile for Gleam by Temi (https://www.gleambytemi.com) using Claude in Chrome.

Accounts and profiles
- The Google Business Profile is open in my default Chrome profile (paulluskelvin@gmail.com).
- The Google Drive folder with photo and video assets is in a different Chrome profile signed in as shyllontemilola@gmail.com. Open it in a new tab in that profile.
- Ask me before you do anything that needs a password, 2-step verification, a verification code or a payment.

Phase 1: study the assets (no edits yet)
1. List every file in the Drive folder. Open each one and note what it shows: service (bridal, traditional/gele, soft glam, editorial, training class, behind the scenes, kit), skin tone and look, setting, and image quality.
2. Download the files you plan to upload to a new folder outside the repo, for example ~/gbp-uploads. Never commit them to the repo.
3. Give each image a descriptive, keyword-based filename: lowercase, hyphenated, with no personal data. Examples: bridal-makeup-lagos-dark-skin-white-wedding.jpg, traditional-wedding-gele-makeup-lagos.jpg, soft-glam-makeup-lekki.jpg, makeup-training-class-lagos.jpg. Do not claim a location or a service the photo does not show.
4. Show me a table of original name, new name, target category and a one-line reason. Wait for my OK.

Phase 2: profile (after my OK)
- Upload by category: logo, cover, work/portfolio, team, at-work, and videos if allowed. Choose the strongest image as the cover.
- Fill every empty field. Use Makeup artist as the primary category. Add secondary categories such as Bridal shop or Wedding service only where they apply, and Beauty school or Training center only if the profile allows it.
- Write a 750-character description with natural keywords: bridal and traditional wedding makeup, soft glam, home service, training, Lagos, Lekki, VI, Ikoyi, Ajah. Take facts only from brand-context.md.
- Add services with descriptions. Leave out hard Naira prices unless the site's /pricing page shows them. Add service areas, hours and attributes. Add the website link https://www.gleambytemi.com/links?utm_source=google&utm_medium=organic&utm_campaign=gbp, and a booking/appointment link if the profile supports one.
- Do not invent a street address. If the profile is service-area only, keep it that way.

Phase 3: posts
- Publish 4 posts: a bridal-portfolio update, a soft glam post, a training enrolment post and a weekly tip. Use real photos from the folder, a clear call to action, and the matching site page as the link. Keep each post under 1,500 characters. Show me the drafts first.

Phase 4: visibility
- Seed 5 to 8 Q&As that the owner posts and answers, covering bridal price range, home service areas, training, and travel for destination weddings.
- Find the profile's review link and short link. Draft a short review-request message I can send to past clients. Do not post fake reviews.
- Check the name, address and phone details against the website and Instagram, and list any mismatch.
- Add the Google profile URL to the site's structured data sameAs (lib/seo/structured-data.tsx) and a "Leave a Google review" link if there is a natural place. Then run the build and commit on a new branch.

Report at the end: what changed, what is pending my approval, and what needs Google verification time.
```

## Notes
- Site files related to this: `lib/seo/structured-data.tsx`, `components/seo/JsonLd.tsx`.
- Do not use `createOrReplace` on existing Sanity documents; see AGENTS.md.
