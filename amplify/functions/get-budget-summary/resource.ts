import { defineFunction } from "@aws-amplify/backend";

export const getBudgetSummary = defineFunction({
  name: "get-budget-summary",
  runtime: 22,
  resourceGroupName: "data",
});
