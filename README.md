# Royal Council Compass

Build the first real, responsive WEBSITE for the product "I’m Ready". This is website-first; a mobile app will be built later from the shared architecture. The owner requires a strict $0 budget: use only features available in the current FREE workspace/tier, free/open-source dependencies, and browser-local functionality. Do NOT enable or provision any paid service, paid API, paid hosting, paid connector, subscription, premium template, database, Supabase, Stripe, or external integration. Do not ask to upgrade. Do not add billing or payment processing.

PRODUCT AND DESIGN
- Brand: I’m Ready (curly apostrophe), premium magical/futuristic, warm, clear, polished, friendly, not childish or cluttered.
- Palette: Tiffany turquoise #0ABAB5, deep navy #101B35, white, silver, with restrained purple/pink/green/soft-yellow accents and small gold details.
- The user’s existing mascot is a turquoise-blue winged unicorn with silver horn, pink speckles, copper/orange striped mane, blue wings and blue headphones. The original image asset is not attached to this project yet. Do NOT invent a different mascot or claim to reproduce the exact character. Create a tasteful mascot placeholder/asset slot and make it easy to replace with the owner’s exact original image later.
- Strong accessible contrast, readable typography, generous spacing, large touch targets, keyboard navigation, visible focus, semantic landmarks, responsive mobile/tablet/desktop layouts.

BUILD A FUNCTIONAL FRONT-END, NOT A STATIC MOCKUP
Create a polished landing/home dashboard and working navigation for:
1. Home / Queen Command Centre dashboard.
2. Royal AI Council: show all 24 user-selected detective personas as cards, each with a dedicated chat screen/route or view, personality, specialty, and skills. Roster:
   Cat Detective (Finder); Golden Retriever Detective (Reminders & loyalty); Dino Detective (Deep research); Koi Fish Detective (Money flow); Rockstar Lion (Hype & confidence); Mermaid Otter (Creativity & music); Cowboy Alien (Adventure & travel); Ballerina Robot (Health & movement); Wizard Frog (Fix-it); Pirate Parrot (free stuff & deals); Samurai Panda (safety); Owl Cowboy (night watch); Hamster (quick wins); Shark Lifeguard (emergency & health safety); Robo Grandma (comfort & home); Penguin Chef (food & meals); Dragon (big goals); Bunny Magician (fun & games); Snail (long-term goals); Wolf (friends & family); Koala (chill & rest); Jellyfish (gentle alerts); Sloth (sleep & rest); Capybara (stress relief).
   Important: these are persona/role profiles, NOT 24 separate connected AI models. Do not claim live AI functionality. Provide a clear demo/local chat experience with sample role-based replies and a visible note that live AI requires a separately available free model/service and has not been connected. Do not call paid APIs.
   Any Council member can assist outside their specialty; provide a collaboration/request-help UI affordance, but do not pretend separate bots are actually running.
3. Daily Life Organizer: add/edit/complete/delete tasks, due dates, priority, category, filters. Persist data in localStorage.
4. Bills Centre: add/edit/delete bills with name, amount, due date, frequency, paid/unpaid status, optional notes; totals for upcoming/unpaid and monthly estimate. Persist in localStorage. Currency should default to CAD and be editable in settings. No bank connection or payment processing.
5. Reminders & Alerts: local reminder list and due-soon/overdue indicators; no push/SMS/email promises. If browser notifications are supported, request permission only after an explicit user action and explain limitations.
6. Work & Income Finder: a well-designed placeholder/workspace with saved opportunity cards and external link field; do not fabricate live job listings or scrape. Clearly label as not connected to live listings yet.
7. My Apps / Integrations hub: cards and status labels; all integrations visibly "Not connected" until an authorized free connection is actually configured. No credential collection.
8. Device & Network Guardian: front-end guide/checklist for safe browser/device troubleshooting. Do not claim browser can inspect device/network signals it cannot access.
9. Accessibility & Settings: readable text size, reduced motion toggle, contrast option if practical, currency setting, clear local data/export data controls with confirmation.
10. Help / About: explain that current version stores user-entered information in this browser on this device only; it is not a secure cloud sync or backup. Provide JSON export/import for user-owned local data.

TECHNICAL REQUIREMENTS
- Use the default React + TypeScript + Tailwind stack and existing component system.
- No external AI API, no secret keys, no account integrations, no database provisioning, no payment integrations.
- Prefer simple, maintainable components and a clean feature-based structure so future mobile app can reuse business logic/types where practical.
- All visible buttons/controls must work or be clearly disabled with a reason. No dead buttons or fake loading.
- Persist app data in localStorage with defensive parsing, schema/version handling, and safe recovery from malformed data. Include a clear export/import backup feature. Never silently discard data on read/write failure; show a useful error.
- Include empty states, form validation, responsive navigation, loading/error states where relevant.
- Add tests for core data utilities/components if the existing free project setup supports tests without adding paid services.
- Do not use any paid feature or upgrade. If a feature is outside free-tier capability, leave it honestly marked "Not connected / Not available in this free version" and continue.
- Do not publish/deploy automatically. First build the preview and report exactly what was implemented, what was tested, what remains unavailable, and confirm no paid services were enabled.
Start by building the core visual system, dashboard, navigation, Council roster and functional local organizer/Bills Centre. Then continue the other listed sections as time/credits allow without changing the $0 rule.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://royal-council-compass.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/a6c9b2c8-b268-40cf-b535-26d1e1303be6).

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
