import { Command, UiSchema } from "@effect/ui";
import { Html } from "@effect/ui/html";
import { Api } from "@vca2/contracts";
import { Effect, Schema } from "effect";
import { HttpApiClient } from "effect/http-api";

export const ServerStatusMessage = UiSchema.TaggedEnum({
  ClickedRefresh: {},
  SucceededCheckHealth: { status: Schema.String },
  FailedCheckHealth: { reason: Schema.String },
});

export class CheckHealth extends Command.Service<CheckHealth>()("server/CheckHealth", {
  success: ServerStatusMessage,
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const client = yield* HttpApiClient.make(Api);
      return () =>
        client.health.check().pipe(
          Effect.match({
            onSuccess: ({ status }) => ServerStatusMessage.SucceededCheckHealth({ status }),
            onFailure: (error) => ServerStatusMessage.FailedCheckHealth({ reason: String(error) }),
          }),
        );
    }),
  );
}

export const ServerStatus = Html.component({
  name: "ServerStatus",
  model: Schema.Struct({ status: Schema.String }),
  message: ServerStatusMessage,
}).make({
  init: ($) => $.set({ status: "checking…" }).run(CheckHealth.make()),
  update: {
    ClickedRefresh: ($) => $.evolve({ status: "checking…" }).run(CheckHealth.make()),
    SucceededCheckHealth: ($, { status }) => $.evolve({ status }),
    FailedCheckHealth: ($, { reason }) => $.evolve({ status: `error: ${reason}` }),
  },
  view: (h, model) =>
    h.div(
      h.p(`Server: ${model.status}`),
      h.button.on("click", ServerStatusMessage.ClickedRefresh()).children("Refresh"),
    ),
});
