import { test } from "vite-plus/test";
import { middleEast } from "../../src/content/middleEast.ts";
import { expectDescriptions } from "../descriptions.ts";

test("the Middle East describes every Fact", () => expectDescriptions(middleEast));
