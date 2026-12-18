import { defineFunction } from "@aws-amplify/backend";

export const runDraw = defineFunction({
  name: "run-draw",
  runtime: 22,
  resourceGroupName: "data",
});
