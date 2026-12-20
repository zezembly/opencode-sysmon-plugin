import { Plugin } from "@opencode/plugin"
import fs from "node:fs"
import os from "node:os"
import { Sysmon } from "./rpc.js"

function readCpu() {
  let idle = 0
  let total = 0
  for (const cpu of os.cpus()) {
    idle += cpu.times.idle
    total += cpu.times.user + cpu.times.nice + cpu.times.sys + cpu.times.idle + cpu.times.irq
  }
  return { idle, total }
}

function readMem() {
  try {
    const info = fs.readFileSync("/proc/meminfo", "utf8")
    const total = Number(/^MemTotal:\s+(\d+)/m.exec(info)?.[1])
    const available = Number(/^MemAvailable:\s+(\d+)/m.exec(info)?.[1])
    if (total > 0 && Number.isFinite(available)) {
      return Math.round((1 - available / total) * 100)
    }
  } catch {}
  return Math.round((1 - os.freemem() / os.totalmem()) * 100)
}

export default Plugin.define({
  id: "sysmon",
  async setup(ctx) {
    let prev = readCpu()

    await ctx.rpc.register(Sysmon, {
      stats: async () => {
        const next = readCpu()
        const totalDelta = next.total - prev.total
        const cpu = totalDelta > 0 ? Math.round((1 - (next.idle - prev.idle) / totalDelta) * 100) : 0
        prev = next
        return { cpu, mem: readMem() }
      },
    })
  },
})
