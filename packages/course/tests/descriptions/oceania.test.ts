import { test } from "vite-plus/test";
import { oceania } from "../../src/content/oceania.ts";
import { expectDescriptions } from "../descriptions.ts";

test("Oceania describes every Fact", () => expectDescriptions(oceania));
