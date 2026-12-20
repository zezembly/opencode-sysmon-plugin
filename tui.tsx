import { Plugin } from "@opencode/plugin/tui"
import { createSignal } from "solid-js"
import os from "node:os"

function readCpu() {
  let idle = 0
  let total = 0
  for (const cpu of os.cpus()) {
    idle += cpu.times.idle
    total += cpu.times.user + cpu.times.nice + cpu.times.sys + cpu.times.idle + cpu.times.irq
  }
  return { idle, total }
}

const readMem = () => Math.round((1 - os.freemem() / os.totalmem()) * 100)

export default Plugin.define({
  id: "sysmon.tui",
  setup(context) {
    const [cpu, setCpu] = createSignal(0)
    const [mem, setMem] = createSignal(readMem())

    let prev = readCpu()
    const timer = setInterval(() => {
      const next = readCpu()
      const totalDelta = next.total - prev.total
      if (totalDelta > 0) {
        setCpu(Math.round((1 - (next.idle - prev.idle) / totalDelta) * 100))
      }
      setMem(readMem())
      prev = next
    }, 2000)

    const Status = () => (
      <text fg={context.theme.text.base}>
        {`CPU ${String(cpu()).padStart(3)}% · MEM ${String(mem()).padStart(3)}%`}
      </text>
    )

    const offHome = context.ui.slot({ append: "home.footer.status", render: () => <Status /> })
    const offPrompt = context.ui.slot({ append: "prompt.footer.status", render: () => <Status /> })

    return () => {
      clearInterval(timer)
      offHome()
      offPrompt()
    }
  },
})
