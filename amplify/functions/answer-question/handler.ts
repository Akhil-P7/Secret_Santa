import type { Schema } from "../../data/resource";
import { authorizeStub } from "../stub";

export const handler: Schema["answerQuestion"]["functionHandler"] = async event =>
  authorizeStub("answerQuestion", event.identity, event.arguments);
