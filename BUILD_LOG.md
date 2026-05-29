# Build Log

Name: GitHub Copilot

1. What I built, and what I chose to leave out (and why):
- Built a meeting cost calculator with attendee management, hourly rates, meeting duration, live cost updates, agenda-based recommendation, and saved meeting history.
- Left out optional timezone and currency conversion features because the task focuses on meeting cost/value rather than scheduling logistics, and USD keeps the interface simple.

Date: 2026-05-29

2. One place AI gave me something wrong or weak, and how I spotted it:
- The AI initially suggested using a simple keyword match for agenda evaluation, which could be too brittle. I spotted this by reasoning that ambiguous agenda language needs more careful handling, so I added both strong and weak keyword categories and cost thresholds.

3. Paste or write ONE point where you pushed back on the AI (you said it was wrong / changed what it gave you):
- I changed the recommendation logic to avoid saying "justified" for any expensive meeting without agenda context, because a high-cost meeting should only be recommended if the agenda clearly supports business impact.

4. A starred point I had to decide myself — what I chose:
- I chose USD as the default currency and decided timezones do not matter for this tool; it is a cost/value estimator, not a scheduler.

5. Something that broke or got me stuck, and what I tried before it worked:
- I had to ensure input and button alignment stayed consistent on smaller screens. I fixed it by converting the attendee controls to a responsive grid and checking the layout with the browser inspector.

6. What I would do next if I had one more hour:
- I would add persistent user settings for currency and rate labels, plus a more advanced agenda scoring model with weighted themes and a clearer "worth it" badge.

## Decisions made
- Part A: Implemented attendee management, hourly cost, meeting duration input, and live cost calculation.
- Part B: Added a recommendation engine that uses agenda keywords and cost thresholds to suggest whether the meeting is worth it.
- Part C: Added saved meetings via browser localStorage, with a past meetings list and remove action.

## What counts as too expensive
- Under $100: low cost.
- $250–$600: moderate cost; evaluate agenda and duration.
- $600+: high cost, only justified for decision-making, launch, risk review, or urgent approval.

## Part-time / hourly assumptions
- Hourly cost is entered directly per attendee, so part-time or senior roles can be represented by their real blended hourly rate.
- No separate full-time / part-time toggle is needed; the rate is the single source of truth.

## Currency and timezone
- Currency is shown in USD for consistency and simplicity.
- Timezones are not used because the tool focuses on meeting value and cost rather than scheduling logistics.

## Agenda judgment criteria
- Strong agenda terms: decision, launch, risk, approval, deadline, incident, strategy, review, contract, board.
- Weak agenda terms: sync, status, catch up, update, touchpoint, standup, weekly.
- Recommendation balances cost with whether the agenda sounds strategic and outcome-driven.
