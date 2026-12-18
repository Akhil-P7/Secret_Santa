import type { Schema } from "../../data/resource";
import { authorizeStub } from "../stub";

export const handler: Schema["listMyWishes"]["functionHandler"] = async event =>
  authorizeStub("listMyWishes", event.identity, event.arguments);
