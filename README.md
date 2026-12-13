# ComfyUI EDGE Monitor

Watch a ComfyUI generation from a second screen while keeping your workflow open on the main display. Designed for the **Corsair XENEON EDGE** at 2560 × 720. Runs in a browser or an iCUE iFrame widget on the same Windows PC as ComfyUI.

[![Cyberpunk dashboard with simulated progress, speed and GPU readings](docs/cyberpunk.png)](docs/cyberpunk.png)

[Browse all 15 themes](#theme-gallery) · [Live setup](#live-setup-on-windows)

## Try it without installing anything

Download the ZIP from **Code → Download ZIP**, extract the whole folder, and open **demo.html**. Tap the theme name in the header to switch layouts. The demo uses simulated readings, as do the screenshots here.

## Live setup on Windows

1. Install [Node.js](https://nodejs.org/) 24 or newer and start your local ComfyUI instance.
2. Double-click **Start EDGE.cmd** in the extracted folder. Keep the command window open.
3. Open [the dashboard](http://127.0.0.1:8791/) if it did not open automatically. Move it to your second screen and tap **Full screen**.
4. Run a workflow in ComfyUI. The monitor automatically checks ports 8188 and 8000.

No npm install, custom ComfyUI nodes, account, or cloud service required. The optional GPU panel reads the first NVIDIA GPU reported by nvidia-smi. System RAM and job monitoring work independently of GPU telemetry.

### Use the iCUE widget

Run **Start iCUE Monitor.cmd** instead of the browser launcher. If the server is already running, skip this step. In iCUE, open **XENEON EDGE → Widgets**, choose a spacious empty page, and add an **iFrame** widget. Use this embed code if the widget accepts HTML.

```html
<iframe src="http://127.0.0.1:8791/widget" width="100%" height="100%" style="border:0"></iframe>
```

For a URL-only field use `http://127.0.0.1:8791/widget`. If iFrame is unavailable or blocks local content, use the browser with Windows display mode set to Extend and turn off Show iCUE Widgets for that screen.

### Optional silent startup

Close the manual server first. Press **Win + R**, enter `shell:startup`, then place a **shortcut** to `Silent start.vbs` in that folder. Keep the extracted files together. At sign-in the hidden supervisor starts the dashboard and restarts it after a crash. This requires Windows Script Host and Node.js on PATH. If scripts are disabled, use the manual launcher.

Remove the shortcut and sign out to stop automatic startup. For manual sessions press **Ctrl+C** in the server window. To update, stop the monitor before replacing its files.

## How to read the display

- **Progress and ETA** apply to the current stage. A workflow can have several sampling stages. Loading, decoding, and saving may have no progress data.
- **Throughput** switches between iterations per second and seconds per iteration. The chart shows iterations per second over the last minute.
- **Session** counts jobs observed by the running monitor. Reloading the page resets chart history and peak VRAM. Restarting the server resets job counters.
- **Desktop fallback** reads a local rolling log when WebSocket events only go to the submitting window. It shows generic stage labels and estimates elapsed time from queue timestamps. Queued time can affect this estimate. Nodes that emit neither events nor recognizable progress lines may only show Processing. Short jobs can finish between polls.

## Theme gallery

Cyberpunk is the default. Tap the theme name at the top of the dashboard to switch layouts. Select any screenshot below to view it at full size.

[View all 15 themes in one shareable image](docs/themes.png)

**Cyberpunk**<br>[![Cyberpunk dashboard](docs/cyberpunk.png)](docs/cyberpunk.png)

| | |
|---|---|
| **Predator**<br>[![Predator dashboard](docs/hunter.png)](docs/hunter.png) | **AVP**<br>[![AVP dashboard](docs/outpost.png)](docs/outpost.png) |
| **Orbital**<br>[![Orbital dashboard](docs/orbit.png)](docs/orbit.png) | **Synthwave**<br>[![Synthwave dashboard](docs/wave.png)](docs/wave.png) |
| **Night watch**<br>[![Night watch dashboard](docs/quiet.png)](docs/quiet.png) | **Iron Man**<br>[![Iron Man dashboard](docs/iron.png)](docs/iron.png) |
| **TRON**<br>[![TRON dashboard](docs/tron.png)](docs/tron.png) | **Fallout**<br>[![Fallout dashboard](docs/fallout.png)](docs/fallout.png) |
| **Matrix**<br>[![Matrix dashboard](docs/matrix.png)](docs/matrix.png) | **Blade Runner**<br>[![Blade Runner dashboard](docs/blade.png)](docs/blade.png) |
| **Nostromo**<br>[![Nostromo dashboard](docs/nostromo.png)](docs/nostromo.png) | **F1 Racing**<br>[![F1 Racing dashboard](docs/f1.png)](docs/f1.png) |
| **Star Trek**<br>[![Star Trek dashboard](docs/trek.png)](docs/trek.png) | **Black Mesa**<br>[![Black Mesa dashboard](docs/mesa.png)](docs/mesa.png) |

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| ComfyUI offline | Confirm the port in ComfyUI. For a custom port run the PowerShell example below. |
| No speed yet | Wait for a completed step. Some workflows only report at stage boundaries. |
| GPU unavailable | Run `nvidia-smi` in a terminal and check that the NVIDIA driver reports metrics. |
| Port already in use | Open the existing dashboard or stop the other monitor. Only one launcher is needed. |
| Blank or cramped layout | Use the full ultrawide screen, reset browser zoom, and keep themes.js and themes.css beside the HTML files. |

For a custom setup, run these commands in PowerShell from the extracted folder. Update the widget URL if you change EDGE_PORT.

```powershell
$env:COMFY_PORT = '8189'
$env:EDGE_PORT = '8791'
node server.cjs
```

## Data and privacy

The dashboard listens on IPv4 loopback only. It reads ComfyUI queue, history, WebSocket and internal progress data locally. The server can receive workflow metadata and console text. It returns selected statistics and node labels to the display. The widget route allows embedding, so avoid sensitive information in node titles. Theme preferences use browser local storage where available. The app has no external analytics, sends no generation requests and never changes your workflow.

## Development

Run `node test.cjs` for tracking and display checks. Run `node check-themes.cjs` with Chrome installed to exercise all 15 layouts at two viewport sizes. Set CHROME_PATH if Chrome is installed elsewhere.

This independent community project has no affiliation with Corsair, ComfyUI, or the owners of the theme references.
