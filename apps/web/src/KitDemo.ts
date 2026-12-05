import { UiSchema } from "@effect/ui";
import { Html } from "@effect/ui/html";
import { Dialog, Switch, Tabs } from "@effect/ui-kit";
import { Schema } from "effect";
import { ServerStatus } from "./ServerStatus.ts";

const KitDemoMessage = UiSchema.TaggedEnum({
  SelectedTab: { value: Schema.String },
  ToggledNotify: { checked: Schema.Boolean },
  RequestedOpenDialog: {},
  RequestedCloseDialog: {},
});

export const KitDemo = Html.component({
  name: "KitDemo",
  model: Schema.Struct({ tab: Schema.String, notify: Schema.Boolean, dialog: Schema.Boolean }),
  message: KitDemoMessage,
}).make({
  init: () => ({ tab: "server", notify: false, dialog: false }),
  update: {
    SelectedTab: ($, { value }) => $.evolve({ tab: value }),
    ToggledNotify: ($, { checked }) => $.evolve({ notify: checked }),
    RequestedOpenDialog: ($) => $.evolve({ dialog: true }),
    RequestedCloseDialog: ($) => $.evolve({ dialog: false }),
  },
  view: (h, model) =>
    Tabs(h, {
      props: { value: model.tab, tabs: [{ value: "server" }, { value: "controls" }] },
      onEmit: { Selected: ({ value }) => KitDemoMessage.SelectedTab({ value }) },
      view: (tabs) =>
        tabs.root(h.div.class("tabs")).children(
          tabs
            .list(h.div.class("tab-list"))
            .children(
              tabs.tab({ element: h.button.class("tab"), value: "server" }).children("Server"),
              tabs.tab({ element: h.button.class("tab"), value: "controls" }).children("Controls"),
              tabs.indicator(h.span.class("tab-indicator")),
            ),
          tabs
            .panel({ element: h.div.class("panel"), value: "server" })
            ?.children(ServerStatus(h, {})),
          tabs.panel({ element: h.div.class("panel"), value: "controls" })?.children(
            Switch(h, {
              props: { checked: model.notify, name: "notify" },
              onToggle: ({ checked }) => KitDemoMessage.ToggledNotify({ checked }),
              view: (parts) =>
                h.label
                  .class("setting")
                  .children(
                    parts
                      .root(h.button.class("switch"))
                      .children(parts.thumb(h.span.class("thumb"))),
                    `Notifications ${model.notify ? "on" : "off"}`,
                  ),
            }),
            Dialog(h, {
              props: { open: model.dialog },
              onEmit: {
                RequestedOpen: () => KitDemoMessage.RequestedOpenDialog(),
                RequestedClose: () => KitDemoMessage.RequestedCloseDialog(),
                Settled: () => undefined,
              },
              view: (dialog) =>
                h.div(
                  dialog.trigger(h.button.class("button")).children("Open dialog"),
                  dialog
                    .portal(h.div)
                    ?.children(
                      dialog.backdrop(h.div.class("backdrop")),
                      dialog
                        .viewport(h.div.class("viewport"))
                        .children(
                          dialog
                            .popup(h.div.class("popup"))
                            .children(
                              dialog.title(h.h2).children("Hello from ui-kit"),
                              dialog
                                .description(h.p)
                                .children("Escape, the backdrop or Close dismisses it."),
                              dialog.close(h.button.class("button")).children("Close"),
                            ),
                        ),
                    ),
                ),
            }),
          ),
        ),
    }),
});
