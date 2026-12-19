# UI requests to the backend

Requests from the UI agent. The UI keeps working against the mock until each one lands; nothing here blocks the demo path.

| # | Request | Why | Status |
| --- | --- | --- | --- |
| 1 | Add `isMe: boolean` to `Member` in `listGroupMembers` | Prefill "Your name in this group" in settings and mark "You" in the members list. Without it the UI can't tell which member is the caller (only organisers get `userId`). | Implemented. Every listGroupMembers row includes isMe, computed from the Cognito sub. Names can repeat. |
| 2 | A specific code when `runDraw` has fewer than 3 active members, e.g. `NOT_ENOUGH_MEMBERS` (today it would be `VALIDATION`) | So the organiser sees "Invite at least 3 people" instead of a generic form error. | Implemented as data.code = NOT_ENOUGH_MEMBERS with minimum and activeCount. Top-level VALIDATION keeps the existing three-person message working. A new top-level code would fall through to generic UI copy. |
| 3 | `getGroupByInvite` also returns `status` and `lockAt` | The join screen can say "This group is locked" before the person taps Join. | Implemented. Preview also includes status and lockAt in UTC. Disable joining if status differs from OPEN or now is at or past lockAt. |
| 4 | Organiser-only gift progress counts on `getGroup`, e.g. `sentCount` and `memberCount` | design.md's privacy table allows the organiser "7 of 10 sent"; nice to have after the demo path. | Implemented. Only the organiser gets memberCount (ACTIVE) and sentCount (current SENT assignments) on getGroup. Neither count appears in listMyGroups. |
