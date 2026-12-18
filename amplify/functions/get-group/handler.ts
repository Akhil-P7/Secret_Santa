import type { Schema } from "../../data/resource";
import { authorizeStub } from "../stub";

export const handler: Schema["getGroup"]["functionHandler"] = async event =>
  authorizeStub("getGroup", event.identity, event.arguments);
