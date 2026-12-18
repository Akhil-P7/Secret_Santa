import { defineFunction } from "@aws-amplify/backend";

export const answerQuestion = defineFunction({
  name: "answer-question",
  runtime: 22,
  resourceGroupName: "data",
});
