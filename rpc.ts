import { Rpc } from "@opencode/plugin/rpc"

export const Sysmon = Rpc.define({
  id: "sysmon",
  methods: {
    stats: {
      input: {
        type: "object",
        additionalProperties: false,
      },
      output: {
        type: "object",
        properties: {
          cpu: { type: "number" },
          mem: { type: "number" },
        },
        required: ["cpu", "mem"],
        additionalProperties: false,
      },
    },
  },
  events: {},
})
