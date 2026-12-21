import plugin from "@opencode/plugin"
import ui from "@opencode/ui"

export default plugin.defineWindow((ctx) => {
  const Server = ctx.GetService("Server")
  const changed = ctx.CreateSignal()

  let cpu: number | null = null
  let mem: number | null = null
  let timer: any
  let disposed = false

  const label = (name: string, value: number | null) =>
    value === null ? `${name} –` : `${name} ${Math.round(value)}%`

  async function refresh() {
    if (disposed) return
    try {
      const res = await Server.RpcAsync("sysmon", "stats", {})
      const body = res.json
      const data = body && body.output ? body.output : body
      if (res.ok && data && typeof data.cpu === "number") {
        cpu = data.cpu
        mem = data.mem
        changed.Fire()
      } else if (!res.ok) {
        console.warn("sysmon: rpc unavailable", res.status, res.error)
      }
    } catch (error) {
      console.warn("sysmon: rpc threw", error)
    }
    if (!disposed) timer = task.delay(2, refresh)
  }

  ctx.AddSlot({
    id: "status",
    at: "titlebar.end",
    render: (view) =>
      view.Memo("sysmon-status", `${cpu}:${mem}:${view.dark}:${changed.Version()}`, () =>
        ui.row({ gap: 10, align: "center", px: 6 }, [
          ui.text(label("CPU", cpu), { size: 12, color: "text-weak", tabular: true, mono: true }),
          ui.text(label("MEM", mem), { size: 12, color: "text-weak", tabular: true, mono: true }),
        ]),
      ),
  })

  refresh()

  ctx.Disposing.Connect(() => {
    disposed = true
    if (timer) task.cancel(timer)
  })
})
