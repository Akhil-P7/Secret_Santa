import { router } from "../_lib/router.ts";

export const handler = router([
  "createGroup",
  "getGroupByInvite",
  "listMyGroups",
  "listGroupMembers",
  "updateDisplayName",
  "joinGroup",
]);
