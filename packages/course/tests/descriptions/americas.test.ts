import { test } from "vite-plus/test";
import { americas } from "../../src/content/americas.ts";
import { expectDescriptions } from "../descriptions.ts";

test("Americas describes every Fact", () => expectDescriptions(americas));
