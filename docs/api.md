# Secret Santa, Sorted — API contract

## Breaking changes

20 Dec UI follow-up preserves all operation arguments, GraphQL result types and query/mutation kinds. For fewer than three active members, runDraw now reports VALIDATION with a specific detail code. Older handlers used DRAW_IMPOSSIBLE even for this case. Infeasible matching with at least three participants still returns DRAW_IMPOSSIBLE.

The original 22 stubs return OperationError only. Phase 0 retains their argument names and query/mutation kinds and extends the response to OperationResult. Old FORBIDDEN and INVALID_INPUT become the specific codes below. Select code, message and data together.

## Calling from the UI

Use Cognito userPool auth. Call client.queries or client.mutations with a single object of the arguments below. Check GraphQL errors first. On success result.data is {code: null, message: null, data: payload}. On rejection it is {code, message, data: null}, except the small-group case below and DRAW_IMPOSSIBLE, which carries {blockedGivers: string[], reachableReceivers: string[]} as display names in data. The payload is AWSJSON, parse it once if returned as a string. Raw GraphQL selects { code message data }. Never send the caller ID. Use the generated API endpoint and auth configuration from amplify_outputs.json.

Every row includes NOT_SIGNED_IN and VALIDATION. Hosting job 8 deployed the original operations. The UI request additions are documented below. The five-user sandbox runs are separate from deployment verification. AppSync may reject unauthenticated or malformed requests before Lambda. G adds GROUP_NOT_FOUND and NOT_MEMBER (inactive or unknown memberships fail closed). O adds NOT_ORGANISER. W adds CONFLICT after three retries. Stubs can return NOT_IMPLEMENTED. GROUP_LOCKED includes a wrong lifecycle state. Use the code for control flow. All IDs are strings. Q means query and M means mutation.

| Phase | Operation and arguments | Success payload | Additional errors | Status |
| --- | --- | --- | --- | --- |
| A | M createGroup(group: GroupForm) | Group | W | live on main |
| A | Q getGroup(groupId) | Group with organiser counts | G CONFLICT | live on main |
| A | Q getGroupByInvite(code) | {name, organiserDisplayName, status, lockAt} | GROUP_NOT_FOUND | live on main |
| A | Q listMyGroups() | Group[] | none | live on main |
| A | Q listGroupMembers(groupId) | (Member & {isMe: boolean})[] | G | live on main |
| A | M updateDisplayName(groupId, displayName) | Member | G W | live on main |
| A | M joinGroup(inviteCode) | Group | GROUP_NOT_FOUND GROUP_FULL GROUP_LOCKED W | live on main |
| A | M createWish(groupId, wish: WishForm) | Wish | G W OVER_BUDGET WISH_LOCKED | live on main |
| A | M updateWish(groupId, wish: WishForm) | Wish | G W OVER_BUDGET WISH_LOCKED | live on main |
| A | M deleteWish(groupId, rank: Int) | Ack | G W WISH_LOCKED | live on main |
| A | Q listMyWishes(groupId) | Wish[] | G | live on main |
| A | M saveAddress(groupId, address: AddressForm) | AddressForm | G W ADDRESS_LOCKED | live on main |
| A | Q getMyAddress(groupId) | AddressForm or null | G ADDRESS_LOCKED | live on main |
| A | M castBudgetVote(groupId, amount: Int) | {amount: number} | G W GROUP_LOCKED | live on main |
| A | Q getBudgetSummary(groupId) | {voteCount, myVote: number or null} before draw, {budgetInr} afterwards | G | live on main |
| A | M addExclusion(groupId, giverId, receiverId, bothWays: Boolean) | Rule | G O W GROUP_LOCKED | live on main |
| A | M removeExclusion(groupId, giverId, receiverId) | Ack | G O W GROUP_LOCKED | live on main |
| A | Q listExclusions(groupId) | Rule[] | G O GROUP_LOCKED | live on main |
| A/C | M leaveGroup(groupId) | Ack | G W ORGANISER_CANNOT_LEAVE GROUP_LOCKED DRAW_IMPOSSIBLE | live on main |
| B | M runDraw(groupId, requestId) | {drawId, budgetInr} | G O W DRAW_IMPOSSIBLE GROUP_LOCKED | live on main |
| B | Q myGiftee(groupId) | Giftee | G W GROUP_LOCKED | live on main |
| C | M removeMember(groupId, userId) | Ack | G O W ORGANISER_CANNOT_LEAVE GROUP_LOCKED DRAW_IMPOSSIBLE | live on main |
| C | M updateGiftStatus(groupId, status, chosenWishId?) | {giftStatus} | G W GROUP_LOCKED WISH_LOCKED OVER_BUDGET | live on main |
| C | M markGiftReceived(groupId) | Ack | G W GROUP_LOCKED | live on main |
| D | Q revealSanta(groupId) | {displayName} | G GROUP_LOCKED | live on main |
| D | Q listQuestions(groupId) | Question[] | G GROUP_LOCKED | live on main |
| D | Q listMyQuestions(groupId) | Question[] | G GROUP_LOCKED | live on main |
| D | M askQuestion(groupId, direction, text) | Question | G W GROUP_LOCKED | live on main |
| D | M answerQuestion(groupId, id, answer) | Question | G W GROUP_LOCKED | live on main |

## UI request additions

- On listGroupMembers every row includes isMe. Only the signed-in member has true, even with identical display names. The organiser still receives userId for targeting actions. Other users never receive roster IDs.
- getGroup returns memberCount and sentCount only to the organiser. These count ACTIVE memberships and current SENT assignments. Before the draw sentCount is zero. Neither field appears in other group responses.
- An authenticated invite preview exposes only the group name, organiser display name, status and UTC lockAt. Treat an OPEN group as closed to joins at or after lockAt.
- For fewer than three ACTIVE members runDraw returns code VALIDATION and data {code: "NOT_ENOUGH_MEMBERS", minimum: 3, activeCount: number}. The live adapter exposes the secondary code as error.data.code. No write occurs.

## Payloads and form fields

- GroupForm = {name, budgetMinInr, budgetMaxInr, lockAt, revealAt, exchangeMode}. Positive integer rupees, min < max. ISO UTC timestamps, now < lockAt < revealAt. SHIP or IN_PERSON.
- Group = GroupForm plus {id, organiserId, inviteCode, status, budgetInr, isOrganiser, giftReceived}. OPEN, DRAWN or REVEALED. budgetInr is null until drawn. Use inviteCode in /join/[code]. IDs and invite codes are distinct.
- Member = {displayName, status} with ACTIVE or LEFT. Only organisers also receive userId to select targets for rules and removals. Set a name via updateDisplayName after joining or creating.
- WishForm = {rank, title, priceInr, url?, notes?}. Rank 1–3 identifies a slot. HTTPS only. Update replaces that slot. Wish adds {id, lockedBySanta}. Use the returned opaque id for BOUGHT. Occupied create slots and missing update slots return VALIDATION.
- AddressForm = {recipientName, line1, line2?, landmark?, city, state, pinCode}. Six digits as a string. SHIP only. SENT blocks address editing.
- Rule = {giverId, receiverId, bothWays}. Remove by the original pair to remove the whole rule. Maximum 30 rules.
- Giftee = {displayName, wishes: Wish[], address: AddressForm or null, giftStatus, budgetInr, notice: string or null}. Status starts ASSIGNED. Send BOUGHT with optional chosenWishId, then SENT. Read notice once and preserve it for display.
- Ack = {ok: true}. Question = {id, direction, text, answer: string or null}. Direction TO_GIFTEE or TO_SANTA.
- Use a new UUID per draw action, reuse on retries. Draw requires 3–50 active members. A successful repeat returns the same drawId. Only the organiser can draw. No response includes the assignment list.

## Lock time and conversations

Group creation requests a one-time UTC draw, rounded up to the next whole second. Scheduler dispatch can lag the cutoff. The organiser can still draw manually. A failed impossible draw leaves the group OPEN for rule corrections. The time cutoff still applies to joins and votes. Re-read a wish after editing because its id changes. After a repair, refresh myGiftee to read the notice before buying. If a repair needs more than two changes or leaves fewer than three active participants it returns DRAW_IMPOSSIBLE without changing the group.

listQuestions and listMyQuestions return the same current-pair threads without user identifiers. Only the recipient of a question can answer, once. Messages are free text so users should avoid identifying details. revealSanta returns a name only when the server time reaches revealAt.
