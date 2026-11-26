# Content to collect from 4:18 Defense

Items the client needs to provide or confirm before launch.

## Photos (placeholders in use)

All five photos in `src/assets/images/` came from the old Wix site and are AI-generated (garbled text on shirts,
signs and the whiteboard). They are shown in grayscale with dark overlays to keep them on-brand and hide the worst
artifacts. The most obvious AI giveaways have also been retouched out: the gibberish whiteboard text, the misspelled
"SECURITY" shirt patches and door plaques (now blank), the garbled background sign in the entrance photo, and the
bulletin-board papers on the right edge of the hallway photo (now out of focus). Replace them with real photos of 4:18 Defense trainings as they become available, keeping the same file
names to avoid code changes:

| File | Used on | Ideal replacement |
| --- | --- | --- |
| `entrance-greeters.jpg` | Home hero | Safety team / greeters at a church entrance (landscape, subject on the right) |
| `classroom-session.jpg` | Home pillars, Mission hero | Classroom portion of a training |
| `hallway-drill.jpg` | Training hero, Session 03 | Movement drill with inert training tools |
| `lobby-de-escalation.jpg` | Session 01 | De-escalation scenario in a lobby |
| `fellowship-hall.jpg` | How We Operate hero | A real training venue |

Session 02 ("Gray Zone") has no photo yet; add one in `src/pages/training.astro` (`photos` map).

## Quotes to verify (`src/pages/why-have-church-security-at-all.astro`)

These two could not be verified as direct quotations and read like paraphrases. Ask for sources or replace them:

- **Augustine of Hippo:** "Those who, by divine authority, defend the innocent and restrain the wicked act not from
  cruelty, but from love of order and peace."
- **John Chrysostom:** "To stand by and allow the wronged to suffer, when we are able to help, is itself a wrong; love
  requires that we defend the one who is oppressed."

The Calvin, Westminster Larger Catechism (Q. 135) and Thomas Watson quotes check out.

## Other

- **Inquiry email:** the address that should receive training inquiries. Needed for the launch steps below.
- **Public contact details** (optional): phone, email, service area. The old site listed none.
- **About / instructors** (optional): names and credentials of the officers who lead training would add a lot of
  credibility.
- **Logo approval:** the redrawn SVG set is in `brand/`. Confirm it with the client.
- **Copy edits made:** fixed "it's use" → "its use" and a stray space in the Organizing pillar; light rewording to
  split long sentences into session summaries and topic lists on the Training page.

## Launch checklist (after the client approves the site)

The contact form does nothing until these are done: Netlify Forms is currently **not enabled** on the `418defense`
site, so submissions are neither stored nor emailed.

1. In Netlify, open the `418defense` site → **Forms** and enable form detection.
2. Trigger a redeploy so Netlify detects the `training-inquiry` form.
3. Under **Forms → Form notifications**, add an email notification to the client's inquiry address.
4. Submit a test inquiry on the live site and confirm the email arrives.
5. Connect the custom domain (`418defense.com` / `www`) in Netlify and update DNS away from Wix.
