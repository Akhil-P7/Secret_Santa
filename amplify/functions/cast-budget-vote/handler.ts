import type { Schema } from "../../data/resource";
import { authorizeStub } from "../stub";

export const handler: Schema["castBudgetVote"]["functionHandler"] = async event =>
  authorizeStub("castBudgetVote", event.identity, event.arguments);
