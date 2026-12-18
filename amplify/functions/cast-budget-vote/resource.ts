import { defineFunction } from "@aws-amplify/backend";

export const castBudgetVote = defineFunction({
  name: "cast-budget-vote",
  runtime: 22,
  resourceGroupName: "data",
});
