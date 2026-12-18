import { defineFunction } from "@aws-amplify/backend";

export const askQuestion = defineFunction({
  name: "ask-question",
  runtime: 22,
  resourceGroupName: "data",
});
