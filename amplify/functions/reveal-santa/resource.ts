import { defineFunction } from "@aws-amplify/backend";

export const revealSanta = defineFunction({
  name: "reveal-santa",
  runtime: 22,
  resourceGroupName: "data",
});
