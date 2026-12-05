import { test } from "vite-plus/test";
import { asia } from "../../src/content/asia.ts";
import { expectDescriptions } from "../descriptions.ts";

test("Asia describes every Fact", () => expectDescriptions(asia));
