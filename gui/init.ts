import plugin from "@opencode/plugin"
import ui from "@opencode/ui"

export default plugin.defineWindow((ctx) => {
  const Server = ctx.GetService("Server")
  const changed = ctx.CreateSignal()

  let cpu: number | null = null
  let mem: number | null = null
  let note = ""
  let timer: any
  let disposed = false

  const label = (name: string, value: number | null) =>
    value === null ? `${name} –` : `${name} ${Math.round(value)}%`

  async function fetchStats() {
    try {
      const res = await Server.RpcAsync("sysmon", "stats", {})
      if (res.ok) return res
      note = res.error || `HTTP ${res.status}`
      console.warn("sysmon: rpc failed", res.status, res.error, res.text)
    } catch (error) {
      note = String(error)
      console.warn("sysmon: rpc threw", error)
    }
    try {
      const res = await Server.RequestAsync("POST", "/api/rpc/sysmon/stats", { input: {} })
      if (res.ok) {
        note = ""
        return res
      }
      note = res.error || `HTTP ${res.status}`
      console.warn("sysmon: request failed", res.status, res.error, res.text)
    } catch (error) {
      note = String(error)
      console.warn("sysmon: request threw", error)
    }
    return null
  }

  async function refresh() {
    if (disposed) return
    const res = await fetchStats()
    if (res) {
      const body = res.json
      const data = body && body.output ? body.output : body
      if (data && typeof data.cpu === "number") {
        cpu = data.cpu
        mem = data.mem
        changed.Fire()
      }
    }
    if (!disposed) timer = task.delay(2, refresh)
  }

  ctx.AddSlot({
    id: "status",
    at: "titlebar.end",
    render: (view) =>
      view.Memo("sysmon-status", `${cpu}:${mem}:${note}:${view.dark}:${changed.Version()}`, () =>
        ui.row({ gap: 10, align: "center", px: 6 }, [
          ui.text(label("CPU", cpu), { size: 12, color: "text-weak", tabular: true, mono: true }),
          ui.text(label("MEM", mem), { size: 12, color: "text-weak", tabular: true, mono: true }),
          ...(note
            ? [ui.text(note, { size: 11, color: "status-danger", maxW: 320, truncate: true })]
            : []),
        ]),
      ),
  })

  refresh()

  ctx.Disposing.Connect(() => {
    disposed = true
    if (timer) task.cancel(timer)
  })
})
