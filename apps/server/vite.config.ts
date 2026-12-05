import { defineConfig } from "vite-plus";

// Uncached tasks, so they see the whole environment (DATABASE_URL, PORT) and
// always run: their effect depends on the database, not on files.
// Each also reads apps/server/.env when it exists.
export default defineConfig({
  run: {
    tasks: {
      dev: { command: "node --env-file-if-exists=.env --watch src/main.ts", cache: false },
      start: { command: "node --env-file-if-exists=.env src/main.ts", cache: false },
      /** Runs the pending migrations against DATABASE_URL. */
      migrate: { command: "node --env-file-if-exists=.env src/migrate.ts", cache: false },
      /** Dev only: runs the pending migrations, then replaces the demo Learner's progress. */
      "seed-demo": { command: "node --env-file-if-exists=.env src/seedDemo.ts", cache: false },
    },
  },
});
