import { test } from "vite-plus/test";
import { africa } from "../../src/content/africa.ts";
import { expectDescriptions } from "../descriptions.ts";

test("Africa describes every Fact", () => expectDescriptions(africa));
