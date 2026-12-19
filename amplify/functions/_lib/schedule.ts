import { CreateScheduleCommand, DeleteScheduleCommand, SchedulerClient } from "@aws-sdk/client-scheduler";
import type { Group } from "../../data/tables";
import { conflict, get } from "./db.ts";
import { runDraw } from "./draw.ts";
import { Failure } from "./policy.ts";

const client = new SchedulerClient({});
const target = (id: string) => ({Name: "draw-" + id, GroupName: process.env.DRAW_SCHEDULE_GROUP});

export async function schedule(g: Group) {
  // Round up so the second-resolution schedule can never precede lockAt.
  const date = new Date(Math.ceil(Date.parse(g.lockAt)/1000)*1000).toISOString().slice(0,19);
  await client.send(new CreateScheduleCommand({
    ...target(g.id), ActionAfterCompletion: "DELETE", FlexibleTimeWindow: {Mode:"OFF"},
    ScheduleExpression: "at(" + date + ")", ScheduleExpressionTimezone: "UTC",
    Target: {
      Arn: process.env.DRAW_TARGET_ARN!, RoleArn: process.env.DRAW_SCHEDULER_ROLE!,
      Input: JSON.stringify({scheduledDraw:g.id}),
      RetryPolicy: {MaximumEventAgeInSeconds:3600,MaximumRetryAttempts:5},
    },
  }));
}

export async function cancel(id: string) {
  await client.send(new DeleteScheduleCommand(target(id)));
}

// Only a direct Lambda event can enter here. GraphQL always supplies info and arguments.
export async function scheduledDraw(id: string) {
  for(let attempt=0; ; attempt++) {
    try {
      const g=await get("Group",id);
      if(!g || Date.parse(g.lockAt)>Date.now()) throw new Error("Group not yet due");
      return await runDraw(g,"schedule-"+id);
    } catch(e) {
      if(e instanceof Failure && (e.code==="DRAW_IMPOSSIBLE" || e.code==="VALIDATION")) return {code:e.code};
      if(!conflict(e) || attempt===3) throw new Error("Scheduled draw failed");
      await new Promise(resolve=>setTimeout(resolve,50*2**attempt));
    }
  }
}
