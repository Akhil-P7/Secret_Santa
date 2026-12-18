import type { Schema } from "../../data/resource";
import { authorizeStub } from "../stub";

export const handler: Schema["createGroup"]["functionHandler"] = async event =>
  authorizeStub("createGroup", event.identity, event.arguments);
