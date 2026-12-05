import { test } from "vite-plus/test";
import { europe } from "../../src/content/europe.ts";
import { expectDescriptions } from "../descriptions.ts";

test("Europe describes every Fact", () => expectDescriptions(europe));
