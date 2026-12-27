English | [简体中文](README.zh-CN.md)

<div align="center">

<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&color=455A64&height=120&section=header" alt="" />

<p><img src="frontend/public/logo.svg" width="200" alt="ManimCat Logo" /></p>
<p><img src="https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Animals/Paw%20Prints.png" width="40" alt="paws" /></p>

<h1><img src="https://readme-typing-svg.herokuapp.com?font=Fira+Code&size=40&duration=3000&pause=1000&color=455A64&center=true&vCenter=true&width=435&lines=ManimCat+%F0%9F%90%BE" width="435" alt="ManimCat" /></h1>

<p>∫ &nbsp; ∑ &nbsp; ∂ &nbsp; ∞</p>

<p><strong>Turn a math question into an animation or illustration</strong></p>
<p><a href="https://manimcat.5051001.xyz/">Try ManimCat online</a> · <a href="#quick-start">Make your first animation</a></p>

<p>◆ &nbsp; ◆ &nbsp; ◆</p>

<p>
<img src="https://img.shields.io/badge/ManimGX-0.1.1-455A64?style=for-the-badge&logo=python&logoColor=white" alt="ManimGX" />
<img src="https://img.shields.io/badge/React-19.2.0-455A64?style=for-the-badge&logo=react&logoColor=white" alt="React" />
<img src="https://img.shields.io/badge/License-AGPL--3.0--or--later-blue?style=for-the-badge" alt="License" />
</p>

<p><a href="#overview"><strong>Overview</strong></a> &nbsp;·&nbsp; <a href="#examples"><strong>Examples</strong></a> &nbsp;·&nbsp; <a href="#quick-start"><strong>Quick Start</strong></a> &nbsp;·&nbsp; <a href="#technology"><strong>Technology</strong></a> &nbsp;·&nbsp; <a href="#deployment"><strong>Deployment</strong></a> &nbsp;·&nbsp; <a href="#relationship-to-the-original-project"><strong>Relationship</strong></a> &nbsp;·&nbsp; <a href="#license-and-copyright"><strong>License</strong></a> &nbsp;·&nbsp; <a href="#maintenance-notes"><strong>Maintenance</strong></a></p>

<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&color=455A64&height=100&section=footer" alt="" />

</div>

## Overview

I am happy to introduce my new project, ManimCat. It is, after all, a cat.

ManimCat started from the direction of [manim-video-generator](https://github.com/rohitg00/manim-video-generator) and has since been **completely rewritten**; no code from it remains. It is now a full AI-assisted creation system for math teaching visuals rather than a single generation flow.

It is designed for classroom explanation, worked-example breakdowns, and visual reasoning tasks. You can use natural language to generate, modify, rerender, and organize both animated and static teaching visuals with `video` and `image` outputs.

The project is now organized around three clear axes: `dual-mode`, `dual-engine`, and `dual-studio`.

- `Workflow Mode` is for direct generation and rendering when you want fast outputs
- `Agent Mode` is for Studio-based collaborative work with longer-lived sessions, task state, review, and iteration (in development)
- `ManimGX` is used for animation and timeline-based mathematical storytelling
- `matplotlib` is used in Plot Studio for static math visuals, charts, and teaching figures
- `Plot Studio` is the more mature Studio path today for static visual work and iterative editing
- `Manim Studio` is the animation-oriented Studio path and is still at an earlier stage

### Interface

<div align="center">
  <img src="https://github.com/user-attachments/assets/6254cd17-d886-49ba-8c59-71c69e995253" width="100%" alt="Home" />
</div>
<p align="center"><sub>Describe what you want, then pick a resolution and output type.</sub></p>

<div align="center">
  <img src="https://github.com/user-attachments/assets/312a7966-2417-4526-a3cb-5125a0889000" width="100%" alt="Planning card" />
</div>
<p align="center"><sub>Settle the question, the answer, and the structure before generating.</sub></p>

<div align="center">
  <img src="https://github.com/user-attachments/assets/3ad5e084-c365-4ee1-89a4-9170c606586c" width="100%" alt="Generating" />
</div>
<p align="center"><sub>Render progress and status.</sub></p>

<div align="center">
  <img src="https://github.com/user-attachments/assets/9dbae977-337b-44d2-a3bb-62bc763cee4f" width="100%" alt="Result" />
</div>
<p align="center"><sub>Preview, download, modify, or regenerate.</sub></p>

#### Agent mode

Per-scene conversation, with every tool call in view.

<div align="center">
  <img src="https://github.com/user-attachments/assets/faa343ca-4424-402f-a805-1f9aab2d3e20" width="46%" alt="Manim Studio conversation" />
  <img src="https://github.com/user-attachments/assets/1378de9d-eb0c-431e-a81b-b18613eab5f8" width="46%" alt="Manim Studio tool calls" />
</div>

<details>
<summary>Settings and prompts</summary>

<br />

<div align="center">
  <img src="https://github.com/user-attachments/assets/2eb6cbfd-52b4-4150-932c-258f68de8ed6" width="46%" alt="AI connection" />
  <img src="https://github.com/user-attachments/assets/644642ae-d78a-46a2-957e-7f7f8b5c5cad" width="46%" alt="Prompt templates" />
</div>

</details>

## Examples

<div align="center">

> *Prove that $1/4 + 1/16 + 1/64 + \dots = 1/3$ using a beautiful geometric method, elegant zooming, smooth camera movement, a slow pace, at least two minutes of duration, clear logic, a creamy yellow background, and a macaroon-inspired palette.*

<br>

<a href="https://github.com/user-attachments/assets/112975af-8e6e-4b3a-ab3c-761778ab7049">
  <video src="https://github.com/user-attachments/assets/112975af-8e6e-4b3a-ab3c-761778ab7049" width="85%" autoplay loop muted playsinline>
  </video>
</a>

<sub>▲ Geometric Series Proof · ManimCat</sub>

</div>

## Quick Start

Open [ManimCat](https://manimcat.5051001.xyz/) in desktop Chrome. Configure a CatKey or your own model API in Settings. Close the credentials panel before recording or sharing your screen.

1. In Workflow, select video and enter the prompt below.
2. Start planning, review the scenes, edit as needed, then start generation.
3. Keep the tab open, preview the animation and export the MP4.

> Fix P(1, 1) on the parabola y = x². Move Q along the curve from (2, 4) toward P. Show the secant line and its changing slope, then draw the tangent y = 2x − 1.

ManimGX browser rendering requires WebGPU. MP4 export also requires H.264 encoding via WebCodecs.

| Mode | Browser rendering | Server sandbox |
| --- | --- | --- |
| Workflow videos and images | Yes | Yes |
| Manim Studio animations (experimental) | Yes | Yes |
| Plot Studio still images (experimental) | Yes | Yes |

The table describes the current source tree. The online demo may run an earlier release. Follow [Single-image deployment](#single-image-deployment) to run locally and choose the rendering location in Settings. See [`.env.example`](.env.example) for configuration.

Both Studios use the same rendering preference. Keep the tab open during a browser render. Reloading or closing it interrupts the active task. Model requests still run on the server. Manim videos stay in this browser’s IndexedDB, so download a copy to keep. Images return to the server as attachments, up to 24 PNGs totaling 7 MB per render. Plot Studio loads Matplotlib on demand. Browser scripts cannot read files directly from the server workspace.

A single API process coordinates each Studio browser run. Route all requests for the same run to that process in a replicated deployment.

## Technology

### Tech Stack

- Product structure: Workflow mode for direct generation, Agent mode for Studio-based collaborative work
- Visual engines: ManimGX for animation, `matplotlib` for Plot Studio static figures
- Backend: Express + TypeScript, Bull + Redis, OpenAI-compatible upstream routing, Studio agent runtime, optional Supabase persistence (CatKey validation, usage records, Studio sessions)
- Frontend: React 19, Vite, Tailwind CSS, classic generator UI, Studio workspace shell, Plot Studio minimal workspace UI, canvas (canvas 2D + perfect-freehand)
- Agent state model: session / run / task / work / result lifecycle for longer-lived studio interactions
- Realtime layer: polling for Workflow jobs, Server-Sent Events for Agent sessions, permission requests, and task updates
- Rendering runtime: Python 3.14, ManimGX 0.1.1 (Typst typesetting), `matplotlib` 3.10.8, `ffmpeg`, `edge-tts` 7.3.1; ManimGX bundles fonts and typesetting
- Retrieval: `onnxruntime-web` + MiniLM local embeddings for Manim / matplotlib API context
- Deployment: Docker / Docker Compose, Hugging Face Spaces

### Workflow Mode

```mermaid
flowchart LR
    classDef ui fill:#F6F7FB,stroke:#455A64,color:#263238,stroke-width:1.2px;
    classDef logic fill:#FFF8E1,stroke:#A1887F,color:#4E342E,stroke-width:1.2px;
    classDef api fill:#E8F5E9,stroke:#5D8A66,color:#1B4332,stroke-width:1.2px;
    classDef state fill:#E3F2FD,stroke:#5C6BC0,color:#1A237E,stroke-width:1.2px;
    classDef output fill:#FCE4EC,stroke:#AD5C7D,color:#6A1B4D,stroke-width:1.2px;

    U[User prompt] --> P1
    P1[Classic UI] --> P2[Problem framing]
    P1 --> P3[Generate / Modify requests]
    P2 --> A1[Workflow APIs]
    P3 --> A1
    A1 --> R1[Upstream routing + AI generation]
    R1 --> C1[Render failure retry / patch loop]
    C1 --> B1[Queue + job state]
    B1 --> B2[Render pipeline]
    B2 --> O1[Video / images / code / timings]
    P1 -. polling / cancel .-> B1
    O1 --> P1

    class P1 ui;
    class P2,P3,R1,C1 logic;
    class A1 api;
    class B1,B2 state;
    class O1 output;
```

### Agent Mode

```mermaid
flowchart LR
    classDef ui fill:#F6F7FB,stroke:#455A64,color:#263238,stroke-width:1.2px;
    classDef runtime fill:#FFF8E1,stroke:#A1887F,color:#4E342E,stroke-width:1.2px;
    classDef api fill:#E8F5E9,stroke:#5D8A66,color:#1B4332,stroke-width:1.2px;
    classDef state fill:#E3F2FD,stroke:#5C6BC0,color:#1A237E,stroke-width:1.2px;
    classDef event fill:#FCE4EC,stroke:#AD5C7D,color:#6A1B4D,stroke-width:1.2px;

    U[User instruction] --> S1
    S1[Studio UI] --> A1[Session / run APIs]
    A1 --> R1[Studio runtime service]
    R1 --> K1[Manim Studio / Plot Studio]
    K1 --> G1[Builder, Designer, Reviewer]
    G1 --> T1[Tools, skills, render / review actions]
    R1 --> S2[Session / run / task / work state]
    R1 --> E1[SSE events + permissions]
    S2 --> S1
    E1 --> S1

    class S1 ui;
    class A1 api;
    class R1,K1 runtime;
    class G1,T1,S2 state;
    class E1 event;
```

## Deployment

### Single-image deployment

Set `STUDIO_ENABLED=false` and restart the container to offer Workflow only. Both Studio buttons and shortcuts disappear, and the server no longer mounts `/api/studio-agent`. Leave it unset or use `true` to keep both Studios available. No image rebuild is needed when switching.

Compose and Hugging Face Spaces share a Dockerfile. Bun 1.5 compiles the backend and Vite builds the frontend. The runtime includes MiniLM, Python, ManimGX, Matplotlib, FFmpeg and the browser engine. Node.js, npm and Rust stay in build stages. The supervisor waits for Redis before starting the API and drains the API first on shutdown.

Use Linux with unprivileged user namespaces. On AppArmor hosts load the dedicated profile first. On hosts without AppArmor omit the apparmor line in your local Compose configuration. Keep seccomp and no-new-privileges. Never use privileged or unconfined mode. The default startup probe fails closed.

```bash
# Linux with AppArmor
sudo apparmor_parser -r config/docker/manimcat.apparmor
# For Colima use this instead, from a directory mounted at the same path in the VM
# colima ssh -- sudo apparmor_parser -r "$PWD/config/docker/manimcat.apparmor"
docker compose up -d --build --wait
docker compose exec manimcat /app/manimcat --check-model
```

Open http://127.0.0.1:3000 and choose a rendering location in Settings. The localhost:3000 origin serves only the isolated renderer. Browser rendering requires WebGPU and MP4 export requires H.264 encoding via WebCodecs.

In production forward two HTTPS hosts to the same container on port 7860, preserving Host. Set `BROWSER_RENDERER_MAIN_ORIGIN=https://app.example.org`, `BROWSER_RENDERER_HOST=render.example.org` and `BROWSER_RENDERER_URL=https://render.example.org/renderer`. Keep main-site cookies off the renderer. Only the public URL and capability flag go into HTML. Keep application code and ONNX modules read-only.

Drain jobs, stop old services and back up volumes first. Redis listens on loopback and uses a new exclusive `embedded-redis` volume at `/data/redis`. Old Redis data is not imported automatically. To retain an existing service set `REDIS_HOST` at runtime to skip embedded Redis. Never share a Redis data directory between processes. Restore the prior image, Compose file and volume backups to roll back. Avoid `down -v`.

Bull stores the provider configuration encrypted with a per-deployment key. Back up the private `queue-keys` volume separately from Redis. For workers sharing an external Redis queue, supply the same random 32-byte `MANIMCAT_QUEUE_KEY` as 64 hex characters via secrets. Keep it stable until queued jobs finish. Local development uses an ignored file named `.manimcat-queue-key`. This protects new job records only. Protect or retire old snapshots and logs separately.

When an AI-generated scene fails in the browser, the app sends a short diagnostic and line number to the backend. The backend requests a patch using the stored job source and the current model connection. The browser renders the updated video or image locally. The default is six automatic repair rounds per job. Set `CODE_RETRY_MAX_RETRIES` to zero to disable repair. A round can incur multiple model calls and can be cancelled. Manually submitted code is excluded. “Retry on this device” just reruns the existing code.

### Hugging Face Spaces (Docker)

Use port 7860. If the platform blocks user namespaces, explicitly set `MANIMCAT_CONTAINER_SANDBOX=disabled` to reject server rendering. Browser rendering still requires a separate origin and frame permissions configured for the actual app origin. Verify the direct Space application URL first. Embedding in nested frames also depends on every ancestor's policy.

Configure environment variables in Space Settings. Store sensitive values in Secrets, never in the repository, Dockerfile, or frontend:

| Configuration | Purpose |
| --- | --- |
| `MANIMCAT_CONTAINER_SANDBOX=disabled` | Browser-only Space deployment; Server-side rendering remains unavailable because bubblewrap is still mandatory. |
| `STUDIO_DATA_MODE=client` | Single-instance deployment with browser-owned sessions |
| `STUDIO_EVENT_TRANSPORT=redis`, `STUDIO_RUN_COORDINATION=redis` | Event delivery and run coordination |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | CatKey validation and usage recording when CatKey is enabled; the Service Role Key stays server-side |
| `CATKEY_UPSTREAM_URL`, `CATKEY_UPSTREAM_API_KEY`, `CATKEY_UPSTREAM_MODEL` | Fixed OpenAI-compatible server upstream when CatKey is enabled |

BYOK users configure their upstream in the UI. For server-side Studio session persistence, set `STUDIO_DATA_MODE=server` and `ENABLE_STUDIO_DB=true`, and configure Supabase with the required tables. Multiple replicas also require shared Redis and accessible render-file storage.

Before syncing to Spaces, install Git LFS and verify the target remote URLs. Commit the changes to publish on `main`, then run the portable publisher:

```bash
bash scripts/sync-space.sh
```

The production environment template is [`config/deploy/production.env.example`](config/deploy/production.env.example). For Compose, copy it to a local `.env` and fill in the required values; copying the file alone does not configure Space Settings.

The publisher publishes committed `main` to the `space` and `space-show` remotes by default, overwriting their remote `main`; check the remote URLs first. It injects Space metadata. Uncommitted changes are excluded from the deployment snapshot. Windows users can use a local copy of the PowerShell publisher; that helper is intentionally untracked.

Deployment notes:

- Without persistent storage, treat container videos, workspaces, and Redis data as temporary: rebuilds may remove them. Database-backed sessions do not preserve video files.
- Run `npm audit --omit=dev` and address security findings before public deployment. After startup, check `/health`, then verify a real model request and video playback.

## Relationship to the Original Project

This project has been **completely rewritten** and no longer inherits any code from [manim-video-generator](https://github.com/rohitg00/manim-video-generator).

The code and the approach are now completely different, but I am still grateful to the original author for the initial idea and the code prototype.

## Shipped: Workflow Mode

Workflow mode is the current main path: describe what you want in natural language and get a playable video or a usable image.

### Generation pipeline

- Natural language → editable planning card → Manim code → render; planning failures can be retried, including format-repair retries
- Two-stage generation: a concept designer produces the scene plan, a code generator produces the code
- Render failures are fed back to the model automatically; re-rendering from existing code, AI-assisted edits, cancellation, and stage timings are supported
- Video and image output, with `YON_IMAGE` anchor chunking for multi-image runs
- Reference images: upload, or draw them on the canvas (freehand, shapes, function plots)

### Canvas

- Freehand drawing (perfect-freehand strokes), eraser, selection
- Shapes: circle, ellipse, line segment, arrow, rectangle, triangle, polyline polygon, text
- Function plots: expression plus x / y ranges with live preview
- Undo / redo, multi-page documents, export whole pages as 1600×900 reference images

### Narration and subtitles

- Edge TTS synthesis aligned to sentence-level cues
- Browser previews and MP4 downloads show available narration captions by default. Uncheck **Burn subtitles** for a clean picture with narration.
- Server renders support a soft subtitle track and optional burn-in on download.
- Re-renders reuse the published audio track instead of synthesizing again

### Workspace

- Pre-generation planning and prompt template management (including narration prompts)
- CatKey / BYOK connection flows; failures jump straight back to the matching form
- Light / dark themes, a 2048 game for long waits, and a stage-timing panel

## In Development: Agent Mode

Agent mode is not an add-on to Workflow; it is a separate Studio runtime that is still under development.

The goal here is to think about and explore a way of *making* mathematical animation, not merely rendering out a single video.

- Long-lived state model built around Session / Scene / Run / Render
- A single builder agent with a workspace toolset (read, write, edit, glob, grep, ls, API search) and two render tools (manim / matplotlib)
- Server-Sent Events streaming text deltas, tool calls, and render status
- Two workspaces: Plot Studio (matplotlib static figures) is usable but early; Manim Studio is earlier still

## License and Copyright

The current version of this repository is licensed under **AGPL-3.0-or-later**. See `LICENSE` for the full text.

- Third-party attribution and notices: [THIRD_PARTY_NOTICES.md](docs/legal/THIRD_PARTY_NOTICES.md)
- Chinese third-party notices: [THIRD_PARTY_NOTICES.zh-CN.md](docs/legal/THIRD_PARTY_NOTICES.zh-CN.md)
- Contribution guide: `CONTRIBUTING.md`

### Historical Versions

ManimCat early versions included code from `manim-video-generator` (MIT). Historical commits and historical releases remain governed by the license terms that were published with those versions. The current version has removed or independently rewritten the corresponding implementations.

## Local development and verification

Use Node.js 22.x from 22.18 onward or Node.js 24 LTS to run TypeScript scripts directly. Install the backend and frontend dependencies separately. The production build still compiles the backend with Bun.

```bash
npm ci
npm --prefix frontend ci
npm run typecheck
npm test
npm run build
```

- `npm run dev` starts the API and main site. For browser rendering, run `npm --prefix frontend run dev:browser-renderer` in another terminal for the separate origin. The first engine build needs Docker and network access.
- `npm --prefix frontend run build:browser-renderer` builds both sites. Before release, check `/health` on the main site and `/renderer` on the renderer origin. Test both caption settings on a narrated video.
- HTTP rendering tests need a separate queue, Studio enabled and a Linux host with server sandbox support. Run `npm run test:rendering:stub` and `npm run test:rendering` in the same network namespace as the app. The default ports are 7860 for the app and 19001 for the stub. Override with `BASE_URL` and `STUB_BASE_URL`. The test layer in `scripts/rendering-e2e/Dockerfile.test` adds Node and an offline narration fixture to the production image.

## Repository Layout

- `src/`, `frontend/`: backend and frontend source
- `config/typescript/`: script and test configurations. The shared `tsconfig.json` stays at the root
- `config/deploy/`: deployment configuration examples
- `scripts/deploy/`: container startup scripts
- `scripts/`: Space publishing and catalog build tools
- `docs/legal/`: third-party notices
- Root files: package manifests, build/deployment entry points, READMEs, license, and contribution guide

## Maintenance Notes

Because my time is limited and I am an independent hobbyist rather than a full-time professional maintainer, I currently cannot provide fast review cycles or long-term maintenance for external contributions. Pull requests are welcome, but review may take time.

If you have good suggestions or discover a bug, feel free to open an Issue for discussion. I will improve the project at my own pace. If you want to make large-scale changes on top of this work, you are also welcome to fork it and build your own version.

If this project gave you useful ideas or helped you in some way, that is already an honor for me.

<details>
  <summary><b>If you like this project, you can also buy the author a Coke 🥤</b></summary>
  <br />
  <p>Mainland China:</p>
  <img src="https://github.com/user-attachments/assets/09fd8c5f-9644-4c02-97c1-61f10b0fdd1f" width="360" alt="Support ManimCat" />
  <br />
  <p>International:</p>
  <a href="https://afdian.com/a/wingflow/plan" target="_blank">
    <img src="https://img.shields.io/badge/Support-Aifadian-635cff?style=for-the-badge&logo=shopee&logoColor=white" alt="Support on Aifadian" />
  </a>
  <p><i>Thank you. Your support gives me more energy to keep maintaining the project.</i></p>
</details>

## Star History

[![Star History Chart](https://api.star-history.com/chart?repos=Wing900/ManimCat&type=date&legend=top-left&sealed_token=5HM5-kD8RiDHmHWp9CCFGIg5-i0nBlMtWYcivt97_UtbuZkWKQ5jUmGniB7XQtOVoQonrrp-S8r_BiwgX_xEOp52vyn3iqaVeTOVVYbrv_58rFrbAN8fwQ)](https://www.star-history.com/?repos=Wing900%2FManimCat&type=date&legend=top-left)

## Acknowledgements

- [rohitg00/manim-video-generator](https://github.com/rohitg00/manim-video-generator)
- [anomalyco/opencode](https://github.com/anomalyco/opencode)
- [academa-labs/manimgx](https://github.com/academa-labs/manimgx)
- [Linux.do](https://linux.do)
- [Alibaba Cloud Bailian](https://bailian.console.aliyun.com)
