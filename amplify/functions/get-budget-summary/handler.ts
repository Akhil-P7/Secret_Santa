import type { Schema } from "../../data/resource";
import { authorizeStub } from "../stub";

export const handler: Schema["getBudgetSummary"]["functionHandler"] = async event =>
  authorizeStub("getBudgetSummary", event.identity, event.arguments);
