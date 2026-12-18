import type { Schema } from "../../data/resource";
import { authorizeStub } from "../stub";

export const handler: Schema["leaveGroup"]["functionHandler"] = async event =>
  authorizeStub("leaveGroup", event.identity, event.arguments);
