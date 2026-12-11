# SitWell: Chrome Web Store submission

Everything below is ready to paste into the Chrome Web Store Developer Dashboard.
Upload file: `SitWell-1.4.0-chrome-web-store.zip`

---

## 1. Store listing tab

**Name** (comes from the extension, max 75 characters)
SitWell – posture & desk stretches

**Summary** (comes from the extension's description, max 132 characters; already set)
Gentle posture reminders and short seated stretches picked for where you hurt. No camera, no account, nothing leaves your browser.

**Description**

Stiff neck. Sore back. Tight shoulders. Long days at a desk quietly slow us down, mostly because we skip the bare minimum our body asks for: a stretch.

SitWell makes two minutes of stretching a habit, without breaking your focus.

POSTURE CHECK-INS
Every 25 minutes or so (you choose), a short cue like "Chin back, stack your head over your shoulders" reminds you to sit tall.

NUDGES, NOT INTERRUPTIONS
Reminders appear as a small card in the corner of the page you're on. It never takes keyboard focus, so finish your sentence first and stretch when you're ready. Prefer system notifications? Switch styles in Settings.

TWO-MINUTE STRETCH BREAKS
Each break is two to four gentle seated stretches with simple drawings, step-by-step instructions and a hold timer. It runs right in the toolbar popup, so you never leave your page.

PICKED FOR WHAT HURTS
Rate your neck, shoulders, upper back, lower back, wrists and hips, and breaks focus on the areas that need it most. Tap "This hurts" on any stretch and SitWell stops suggesting it.

QUIET WHEN IT MATTERS
SitWell goes quiet while you share your screen or are on a call in Google Meet, Zoom, Teams, Webex, Slack huddles or Whereby in the browser. Need focus time? Click "Quiet for 1 hour" or press Alt+Shift+M (Option+Shift+M on Mac). Reminders wait instead of being lost.

SNOOZE, WITH A WINK
Hit snooze and SitWell answers with a one-liner ("Your spine has logged this as technical debt"), plus an easy way back into stretching.

PRIVATE BY DESIGN
No camera. No account. No analytics. Your settings, pain ratings and streaks are stored only in your browser.

A gentle note: the stretches are for everyday desk stiffness. They should feel like a mild pull, never pain. If you have numbness, tingling, or pain that spreads or gets worse, please see a doctor or physiotherapist.

**Category**
Lifestyle › Well-being (alternative: Productivity › Workflow & planning)

**Language**
English

**Graphic assets** (all in this folder)
- Store icon 128×128: `icons/icon128.png` from the extension
- Screenshots 1280×800 (upload in this order):
  1. `screenshot-1-nudge.png`
  2. `screenshot-2-posture.png`
  3. `screenshot-3-stretch.png`
  4. `screenshot-4-pain-map.png`
  5. `screenshot-5-quiet.png`
- Small promo tile 440×280: `small-promo-440x280.png`
- Marquee promo tile 1400×560 (optional): `marquee-1400x560.png`
- Promo video (optional): upload `SitWell-film.mp4` to YouTube and paste the link

**Additional fields**
- Homepage URL: https://sitwell.priyankaindrajeet.com
- Support URL: https://github.com/priyankaNav/sitwell-chrome-extension/issues
- Mature content: No

---

## 2. Privacy practices tab

**Single purpose**

SitWell helps people who work at a computer take care of their posture: it shows periodic reminders to sit tall and guides short seated stretch breaks chosen for the areas where the user feels discomfort.

**Permission justifications**

- **alarms**: Runs SitWell's one-minute timer that counts active minutes and decides when a posture reminder or stretch break is due.
- **notifications**: Shows reminders as system notifications when the user picks the Notification style, and as a fallback on pages where the in-page reminder card can't be shown (for example the new-tab page).
- **storage**: Saves the user's settings, pain ratings, stretches marked "This hurts", and daily break counts locally in the browser so reminders and stretches match their preferences.
- **idle**: Checks whether the user is active, idle or locked so only minutes actually spent at the computer count toward the next reminder, and time away counts as a break.
- **offscreen**: Plays a short reminder chime from an offscreen document, because the extension's service worker can't play audio.
- **scripting**: Inserts SitWell's small reminder card into the active tab and removes it when the user responds. The card's code ships inside the extension.
- **Host permission (all URLs)**: Needed so the reminder card can appear on whatever page the user is working on. SitWell does not read, collect or modify page content; it only adds and removes its own card. On the listed meeting websites, a content script detects only whether the page is using the microphone, camera or screen sharing, so SitWell can stay quiet during calls and presentations. It never accesses the audio, video or screen content.

**Are you using remote code?**
No, I am not using remote code. All scripts are included in the extension package.

**Data usage** (what the extension handles)
- ☑ **Health information**: pain ratings (0–10 per body area) the user enters. Stored only on the user's device, used only to choose stretches, never transmitted.
- All other categories: not collected.

**Certifications** (tick all three)
- ☑ I do not sell or transfer user data to third parties, outside of the approved use cases
- ☑ I do not use or transfer user data for purposes that are unrelated to my item's single purpose
- ☑ I do not use or transfer user data to determine creditworthiness or for lending purposes

**Privacy policy URL**
https://sitwell.priyankaindrajeet.com/privacy.html

---

## 3. Distribution tab
- Payments: Free of charge
- Visibility: Public (or Unlisted first, to test the store install with friends)
- Regions: All regions

## 4. Before you click Submit
- [ ] Push the website update so the privacy policy URL is live
- [ ] Upload the ZIP, then fill in all three tabs above
- [ ] Choose **Publish manually after review** if you want to time the launch with your LinkedIn post
