# opencode-sysmon-plugin

CPU and memory monitor for OpenCode, packaged as one plugin with three parts:

| Part | Entry | What it does |
| --- | --- | --- |
| Server | `index.ts` | Registers the `sysmon.stats` RPC (`{ cpu, mem }` percentages) |
| TUI | `tui.tsx` | Shows `CPU xx% · MEM xx%` in the terminal footer status |
| GUI | `plugin.toml` + `gui/init.ts` | Shows the same figures in the titlebar of OpenCode Web and Desktop |

`web/stats.html` is a standalone page that polls the RPC over HTTP.

## Install

Copy this folder into your global plugins directory:

```sh
git clone https://github.com/zezembly/opencode-sysmon-plugin \
  ~/.config/opencode/plugins/sysmon
```

The server discovers plugins under `~/.config/opencode/plugins/` automatically.
The TUI part loads through `cli.json`:

```json
{ "plugins": ["./plugins/sysmon"] }
```

For the GUI part, approve the plugin in the trust dialog, then enable it under
**Settings › Extensions › Plugins**. No restart is needed.

## RPC

```sh
curl -u opencode:<password> -X POST http://127.0.0.1:49374/api/rpc/sysmon/stats \
  -H 'content-type: application/json' -d '{"input":{}}'
# → {"output":{"cpu":7,"mem":39}}
```

## Layout

```text
plugin.toml      GUI manifest
index.ts         server part (RPC implementation)
rpc.ts           RPC contract
tui.tsx          terminal UI part
gui/init.ts      GUI window half
web/stats.html   standalone browser demo
```
