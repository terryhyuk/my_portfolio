# DoTogether · portfolio entry

Prepared from the local checkout of the [DoTogether repository](https://github.com/terryhyuk/dotogether) at commit `c8441ec`. The source establishes the workflows and implementation choices described here. The deployed site was reviewed at its public sign-in entry.

## Paste into the portfolio editor

**Title**

DoTogether

**Technologies**

React, TypeScript, Vite, React Router, FastAPI, PostgreSQL

**Story**

> DoTogether is a calendar-based web app for planning personal work and coordinating shared tasks. Its React and TypeScript interface turns individual dates and date ranges into projects, renders multi-day work across calendar weeks, and keeps invitations and notifications accessible while the calendar stays open.
>
> The frontend separates calendar layout and selection logic from its API repositories and views. Shared projects use a single record, while each participant can choose a private display color. An authenticated Server-Sent Events connection tells the UI when to refresh projects, invitations, or notifications. The client then fetches authorized data over REST and reconciles its views after reconnecting.
>
> FastAPI handles project and collaboration workflows and applies the access rules for employee and manager views. PostgreSQL stores projects, invitations, deadline extensions, notifications, and personal color preferences. The frontend is served from Vercel and connects to the FastAPI service on Render.

**Project links**

```json
[
  { "type": "live", "url": "https://dotogether-omega.vercel.app" },
  { "type": "github", "url": "https://github.com/terryhyuk/dotogether" }
]
```

**Project image**

The portfolio editor accepts a single image. Use [the desktop sign-in screenshot](live-sign-in-desktop.png) as a verified public preview. The [mobile sign-in screenshot](live-sign-in-mobile.png) is an alternate view. Both images come from the deployed application. They show the public sign-in screen. Calendar and collaboration screens require an authorized demo session.

## Interview notes

| Topic | Details |
|---|---|
| Calendar interactions | Date and date-range selection supports project creation. Multi-day work is rendered in weekly segments. Owners can move eligible single-day personal projects by dragging them to a different date. |
| Collaboration | Invitations have their own lifecycle. Accepting an invitation places the existing shared project on the invitee’s calendar. Deadline changes can follow a direct or request-and-approve flow according to the project and the viewer’s role. |
| Frontend architecture | React Router separates public authentication screens from authenticated application routes. Feature repositories handle API access. Calendar layout and selection logic live outside the API layer. The sidebar notification panel can open over the current calendar. |
| Live updates | The authenticated layout uses one SSE connection per tab for project, invitation, and notification invalidations. REST supplies current data after connection and reconnection. The in-process publisher is designed for one API worker and instance. |
| Permissions and preferences | FastAPI applies role and visibility rules to employee schedule views. Per-user color preferences are stored separately from the shared project record. |
| Verification in the repo | The repository includes component and API-mock tests plus browser flows for scheduling, invitations, notification sync, and isolation. These suites were inspected as source evidence for this write-up. |

Sources in the reviewed checkout include [the README](https://github.com/terryhyuk/dotogether/blob/c8441ecc0bd8fb9eca27d08d161be5e42c2ef845/README.md), [calendar layout](https://github.com/terryhyuk/dotogether/blob/c8441ecc0bd8fb9eca27d08d161be5e42c2ef845/frontend/src/features/calendar/calendarLayout.ts), [calendar selection](https://github.com/terryhyuk/dotogether/blob/c8441ecc0bd8fb9eca27d08d161be5e42c2ef845/frontend/src/features/calendar/hooks/useCalendarSelection.ts), [session event client](https://github.com/terryhyuk/dotogether/blob/c8441ecc0bd8fb9eca27d08d161be5e42c2ef845/frontend/src/api/projectEvents.ts), [backend models](https://github.com/terryhyuk/dotogether/blob/c8441ecc0bd8fb9eca27d08d161be5e42c2ef845/backend/app/models.py), and [deployment documentation](https://github.com/terryhyuk/dotogether/blob/c8441ecc0bd8fb9eca27d08d161be5e42c2ef845/docs/DEPLOYMENT.md).

## Production admin handoff

Once the Portfolio migration, backend API, and link editor are released, open the existing admin login through the five-click shortcut. Select **All Projects → New project**, enter the title and story above, add the technology tags, choose the desktop screenshot, and add the two URL rows in the order shown. The portfolio uses the three newest records as featured projects. After saving, review the project detail and both external links.
