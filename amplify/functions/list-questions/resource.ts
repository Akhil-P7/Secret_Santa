import { defineFunction } from "@aws-amplify/backend";

export const listQuestions = defineFunction({
  name: "list-questions",
  runtime: 22,
  resourceGroupName: "data",
});
