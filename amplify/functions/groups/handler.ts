import { router } from "../_lib/router.ts";

export const handler = router([
  "createGroup",
  "getGroup",
  "getGroupByInvite",
  "listMyGroups",
  "listGroupMembers",
  "updateDisplayName",
  "joinGroup",
]);
