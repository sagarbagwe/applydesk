# Applydesk

A browser-local job application workspace for India and worldwide remote engineering roles. Node 22.13+ or 24. Run npm ci, npm test, then npm run dev. Use npm run build for production. Deploy as a Vite project on Vercel with the included /api/jobs function.

## Workflow
- The initial 100 public listings are a snapshot from 19 December 2026. Relative posting ages refer to that snapshot. Check current availability, location, work authorization and experience on the employer's site.
- Find jobs queries a fixed set of public Greenhouse and Ashby boards, with a 30-minute Vercel cache. New URLs enter the queue. Filtering is heuristic. The API receives no candidate profile.
- My résumé reads text, TXT or up to 12 pages of a text PDF locally. Paste a full job description for better overlap. Keyword fit is the fraction of distinct filtered posting words in the résumé, not an estimate of hiring probability.
- Prepare draft uses the browser LanguageModel API if installed and available. Otherwise it selects relevant lines from the résumé. Edit and check all claims. No paid API keys required.
- Open application goes to the employer. The optional Chrome extension helps fill visible labeled fields. Review and submit directly on the site. Record the official confirmation in the dashboard. Records are self-reported, not independently verified. No emails or unattended submissions.
- Export CSV regularly. This app stores résumé text, notes and job states unencrypted in localStorage on this browser and origin. Use a private OS account, avoid shared devices, and clear site data to reset. No server-side accounts, cloud sync or tracking.

## Optional Chrome extension
Download the repository ZIP and extract it. In chrome://extensions enable Developer mode, click Load unpacked, and choose extension/. Open an Ashby, Workable, Greenhouse or Lever form, then select the extension. Review the domain before filling. Contact fields persist in extension session storage until cleared or the browser session ends. Select a résumé PDF per use. Hidden, embedded or custom controls may need manual entry. The helper skips recognized challenges and never clicks Submit.
