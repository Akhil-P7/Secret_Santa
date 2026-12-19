# UI requests to the backend

Requests from the UI agent. The UI keeps working against the mock until each one lands; nothing here blocks the demo path.

| # | Request | Why | Status |
| --- | --- | --- | --- |
| 1 | Add `isMe: boolean` to `Member` in `listGroupMembers` | Prefill "Your name in this group" in settings and mark "You" in the members list. Without it the UI can't tell which member is the caller (only organisers get `userId`). | open |
| 2 | A specific code when `runDraw` has fewer than 3 active members, e.g. `NOT_ENOUGH_MEMBERS` (today it would be `VALIDATION`) | So the organiser sees "Invite at least 3 people" instead of a generic form error. | open |
| 3 | `getGroupByInvite` also returns `status` and `lockAt` | The join screen can say "This group is locked" before the person taps Join. | open |
| 4 | Organiser-only gift progress counts on `getGroup`, e.g. `sentCount` and `memberCount` | design.md's privacy table allows the organiser "7 of 10 sent"; nice to have after the demo path. | open |
