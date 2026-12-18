import type { Schema } from "../../data/resource";
import { authorizeStub } from "../stub";

export const handler: Schema["joinGroup"]["functionHandler"] = async event =>
  authorizeStub("joinGroup", event.identity, event.arguments);
