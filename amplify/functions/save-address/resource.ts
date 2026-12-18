import { defineFunction } from "@aws-amplify/backend";

export const saveAddress = defineFunction({
  name: "save-address",
  runtime: 22,
  resourceGroupName: "data",
});
