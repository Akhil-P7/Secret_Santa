import type { Schema } from "../../data/resource";
import { authorizeStub } from "../stub";

export const handler: Schema["saveAddress"]["functionHandler"] = async event =>
  authorizeStub("saveAddress", event.identity, event.arguments);
