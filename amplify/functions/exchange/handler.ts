import { router } from "../_lib/router.ts";
import { scheduledDraw } from "../_lib/schedule.ts";

const appSync = router(["getGroup","runDraw","leaveGroup","removeMember"]);
type Event = Parameters<typeof appSync>[0] | {scheduledDraw:string};

export async function handler(event:Event) {
  if ("scheduledDraw" in event) {
    if (Object.keys(event).length !== 1 || typeof event.scheduledDraw!=="string" ||
        !/^[a-f0-9-]{36}$/.test(event.scheduledDraw)) throw new Error("Invalid scheduled event");
    return scheduledDraw(event.scheduledDraw);
  }
  return appSync(event);
}
