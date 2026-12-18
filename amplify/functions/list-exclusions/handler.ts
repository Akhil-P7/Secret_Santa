import type { Schema } from "../../data/resource";
import { authorizeStub } from "../stub";

export const handler: Schema["listExclusions"]["functionHandler"] = async event =>
  authorizeStub("listExclusions", event.identity, event.arguments);
