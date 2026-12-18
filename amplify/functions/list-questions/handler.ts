import type { Schema } from "../../data/resource";
import { authorizeStub } from "../stub";

export const handler: Schema["listQuestions"]["functionHandler"] = async event =>
  authorizeStub("listQuestions", event.identity, event.arguments);
