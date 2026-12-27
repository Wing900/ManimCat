简体中文 | [English](README.md)

<div align="center">

<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&color=455A64&height=120&section=header" alt="" />

<p><img src="frontend/public/logo.svg" width="200" alt="ManimCat Logo" /></p>
<p><img src="https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Animals/Paw%20Prints.png" width="40" alt="paws" /></p>

<h1><img src="https://readme-typing-svg.herokuapp.com?font=Fira+Code&size=40&duration=3000&pause=1000&color=455A64&center=true&vCenter=true&width=435&lines=ManimCat+%F0%9F%90%BE" width="435" alt="ManimCat" /></h1>

<p>∫ &nbsp; ∑ &nbsp; ∂ &nbsp; ∞</p>

<p><strong>用一句话生成数学动画和插图</strong></p>
<p><a href="https://manimcat.5051001.xyz/">在线体验 ManimCat</a> · <a href="#快速开始">试做一段动画</a></p>

<p>◆ &nbsp; ◆ &nbsp; ◆</p>

<p>
<img src="https://img.shields.io/badge/ManimGX-0.1.1-455A64?style=for-the-badge&logo=python&logoColor=white" alt="ManimGX" />
<img src="https://img.shields.io/badge/React-19.2.0-455A64?style=for-the-badge&logo=react&logoColor=white" alt="React" />
<img src="https://img.shields.io/badge/License-AGPL--3.0--or--later-blue?style=for-the-badge" alt="License" />
</p>

<p><a href="#项目简介"><strong>项目简介</strong></a> &nbsp;·&nbsp; <a href="#样例"><strong>样例</strong></a> &nbsp;·&nbsp; <a href="#快速开始"><strong>快速开始</strong></a> &nbsp;·&nbsp; <a href="#技术"><strong>技术</strong></a> &nbsp;·&nbsp; <a href="#部署"><strong>部署</strong></a> &nbsp;·&nbsp; <a href="#与原项目的关系"><strong>与原项目的关系</strong></a> &nbsp;·&nbsp; <a href="#开源与版权声明"><strong>版权</strong></a> &nbsp;·&nbsp; <a href="#维护说明"><strong>维护</strong></a></p>

<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&color=455A64&height=100&section=footer" alt="" />

</div>

## 项目简介

很荣幸在这里介绍我的新项目ManimCat，它是~一只猫~

本项目最初以 [manim-video-generator](https://github.com/rohitg00/manim-video-generator) 的方向为起点，现已**完全重写**，不再包含它的任何代码。今天它是一个完整的 AI 数学教学可视化创作系统，而不只是一条生成流程。

它面向课堂讲解、例题拆解与数形结合表达等场景，用户可以通过自然语言生成、修改、重渲染并组织动画与静态两类教学可视化内容，支持 `video` 与 `image` 两种输出。

项目现在可以从三个维度理解：`双模式`、`双引擎`、`双 Studio`。

- `Workflow Mode` 用于直接生成与渲染，适合快速产出
- `Agent Mode` 用于基于 Studio 的协作式创作、审阅、任务跟踪与迭代（开发中）
- `ManimGX` 负责动画、镜头与时间线驱动的数学叙事
- `matplotlib` 负责 Plot Studio 中的静态数学图像、函数图、图表与教学插图
- `Plot Studio` 是目前更成熟的 Studio 路径，主要面向静态可视化与迭代编辑
- `Manim Studio` 面向动画创作，但目前仍处于相对更早期的阶段

### 界面

<div align="center">
  <img src="https://github.com/user-attachments/assets/6254cd17-d886-49ba-8c59-71c69e995253" width="100%" alt="主界面" />
</div>
<p align="center"><sub>描述需求，选择分辨率与输出类型。</sub></p>

<div align="center">
  <img src="https://github.com/user-attachments/assets/312a7966-2417-4526-a3cb-5125a0889000" width="100%" alt="规划卡" />
</div>
<p align="center"><sub>生成前整理问题、答案与讲解结构。</sub></p>

<div align="center">
  <img src="https://github.com/user-attachments/assets/3ad5e084-c365-4ee1-89a4-9170c606586c" width="100%" alt="生成中" />
</div>
<p align="center"><sub>渲染进度与状态。</sub></p>

<div align="center">
  <img src="https://github.com/user-attachments/assets/9dbae977-337b-44d2-a3bb-62bc763cee4f" width="100%" alt="结果页" />
</div>
<p align="center"><sub>预览、下载、修改与重新生成。</sub></p>

#### Agent 模式

分场景对话，工具调用全程可见。

<div align="center">
  <img src="https://github.com/user-attachments/assets/faa343ca-4424-402f-a805-1f9aab2d3e20" width="46%" alt="Manim Studio 对话" />
  <img src="https://github.com/user-attachments/assets/1378de9d-eb0c-431e-a81b-b18613eab5f8" width="46%" alt="Manim Studio 工具调用" />
</div>

<details>
<summary>设置与提示词</summary>

<br />

<div align="center">
  <img src="https://github.com/user-attachments/assets/2eb6cbfd-52b4-4150-932c-258f68de8ed6" width="46%" alt="AI 连接" />
  <img src="https://github.com/user-attachments/assets/644642ae-d78a-46a2-957e-7f7f8b5c5cad" width="46%" alt="提示词模板" />
</div>

</details>

## 样例

<div align="center">

> *$1/4 + 1/16 + 1/64 + \dots = 1/3$，证明这个等式，美丽的图形方法，优雅的缩放平稳镜头移动，慢节奏，至少两分钟，逻辑清晰，奶黄色背景，马卡龙色系*

<br>

<a href="https://github.com/user-attachments/assets/112975af-8e6e-4b3a-ab3c-761778ab7049">
  <video src="https://github.com/user-attachments/assets/112975af-8e6e-4b3a-ab3c-761778ab7049" width="85%" autoplay loop muted playsinline>
  </video>
</a>

<sub>▲ 几何级数证明 · ManimCat 生成</sub>

</div>

## 快速开始

用桌面版 Chrome 打开[在线体验](https://manimcat.5051001.xyz/)，在设置中配置 CatKey 或自己的模型 API。录屏或分享截图前请关闭密钥设置页。

1. 在 Workflow 中选择视频，输入下面的示例。
2. 开始规划，检查分镜，按需要修改后开始生成。
3. 保持页面打开，预览动画，确认后导出 MP4。

> 在抛物线 y = x² 上固定 P(1, 1)，让 Q 从 (2, 4) 沿曲线逐渐靠近 P。同步显示割线和斜率变化，最后画出切线 y = 2x − 1。

ManimGX 浏览器渲染需要 WebGPU，导出 MP4 还需要 WebCodecs 支持 H.264 编码。

| 创作方式 | 浏览器渲染 | 服务器沙箱渲染 |
| --- | --- | --- |
| Workflow 生成动画或图片 | 支持 | 支持 |
| Manim Studio 生成动画（实验性） | 支持 | 支持 |
| Plot Studio 生成静态图（实验性） | 支持 | 支持 |

上表对应当前源码。在线体验可能仍在运行较早的版本。按[单镜像启动](#单镜像启动)在本地运行后，可在设置里选择渲染位置。环境变量见 [`.env.example`](.env.example)。

两个 Studio 共用渲染设置。使用浏览器渲染时，请保持当前标签页打开，刷新或关闭页面会中断进行中的任务。模型仍由服务端调用。Manim 视频保存在当前浏览器的 IndexedDB 中，请及时下载。图片会作为附件回传服务端，每次最多 24 张，PNG 合计不超过 7 MB。Plot Studio 首次绘图时按需加载 Matplotlib。浏览器无法直接读取服务器工作区文件。

Studio 浏览器任务由单个 API 进程协调。多实例部署需要把同一任务的请求路由到同一进程。

## 技术

### 技术栈

- 产品结构：Workflow 模式用于直接生成，Agent 模式用于 Studio 协作式工作流
- 图形引擎：ManimGX 用于动画，`matplotlib` 用于 Plot Studio 静态图像
- 后端：Express + TypeScript、Bull + Redis、兼容 OpenAI 的上游路由、Studio Agent 运行时、可选 Supabase 持久化（CatKey 校验、用量记录、Studio 会话）
- 前端：React 19、Vite、Tailwind CSS、经典生成界面、Studio 工作台界面、Plot Studio 极简工作区 UI、画布（canvas 2D + perfect-freehand）
- Agent 状态模型：围绕 session / run / task / work / result 组织长生命周期 Studio 交互
- 实时层：Workflow 任务使用轮询，Agent 会话使用 Server-Sent Events 推送事件、权限请求与任务更新
- 渲染运行时：Python 3.14、ManimGX 0.1.1（Typst 排版）、`matplotlib` 3.10.8、`ffmpeg`、`edge-tts` 7.3.1；ManimGX 内置字体与排版组件
- 检索：`onnxruntime-web` + MiniLM 本地向量检索，为 Manim / matplotlib API 提供上下文
- 部署：Docker / Docker Compose、Hugging Face Spaces

### Workflow Mode

```mermaid
flowchart LR
    classDef ui fill:#F6F7FB,stroke:#455A64,color:#263238,stroke-width:1.2px;
    classDef logic fill:#FFF8E1,stroke:#A1887F,color:#4E342E,stroke-width:1.2px;
    classDef api fill:#E8F5E9,stroke:#5D8A66,color:#1B4332,stroke-width:1.2px;
    classDef state fill:#E3F2FD,stroke:#5C6BC0,color:#1A237E,stroke-width:1.2px;
    classDef output fill:#FCE4EC,stroke:#AD5C7D,color:#6A1B4D,stroke-width:1.2px;

    U[用户输入] --> P1
    P1[经典生成界面] --> P2[问题规划]
    P1 --> P3[生成 / 修改请求]
    P2 --> A1[Workflow API]
    P3 --> A1
    A1 --> R1[上游路由 + AI 生成]
    R1 --> C1[静态检查 + 重试 / 修补循环]
    C1 --> B1[队列 + 任务状态]
    B1 --> B2[渲染流水线]
    B2 --> O1[视频 / 图片 / 代码 / 耗时]
    P1 -. 轮询 / 取消 .-> B1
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

    U[用户指令] --> S1
    S1[Studio 界面] --> A1[Session / Run API]
    A1 --> R1[Studio Runtime Service]
    R1 --> K1[Manim Studio / Plot Studio]
    K1 --> G1[Builder、Designer、Reviewer]
    G1 --> T1[工具、渲染 / 审查动作]
    R1 --> S2[Session / Run / Task / Work 状态]
    R1 --> E1[SSE 实时事件 + 权限]
    S2 --> S1
    E1 --> S1

    class S1 ui;
    class A1 api;
    class R1,K1 runtime;
    class G1,T1,S2 state;
    class E1 event;
```

## 部署

### 单镜像启动

只想开放首页生成时，在部署环境中设置 `STUDIO_ENABLED=false` 并重启容器。首页隐藏两个 Studio 按钮，关键词入口失效，服务端停用 `/api/studio-agent` 下的全部接口。默认开启，改回 `true` 即可恢复，切换时无需重建镜像。

同一份 Dockerfile 供 Compose 和 Hugging Face Spaces 使用。Bun 1.5 在构建时编译后端，Vite 构建前端。运行时无需 Node.js、npm 或 Rust。镜像保留 MiniLM、Python、ManimGX、Matplotlib、FFmpeg 和浏览器引擎。启动器等待内置 Redis 就绪后启动 API，退出时先等待 API 结束。

在允许非特权用户命名空间的 Linux 上运行。启用 AppArmor 的主机须先加载仓库中的专用配置。若宿主没有 AppArmor，从本机 Compose 配置中去掉对应的 apparmor 行。保留 seccomp 和 no-new-privileges，禁止特权容器和 unconfined。默认启动探测失败时拒绝提供服务。

```bash
# Linux with AppArmor
sudo apparmor_parser -r config/docker/manimcat.apparmor
# For Colima use this instead, from a directory mounted at the same path in the VM
# colima ssh -- sudo apparmor_parser -r "$PWD/config/docker/manimcat.apparmor"
docker compose up -d --build --wait
docker compose exec manimcat /app/manimcat --check-model
```

打开 http://127.0.0.1:3000 。localhost:3000 专供隔离渲染页面使用。通过设置选择本机或服务器渲染。浏览器需要 WebGPU，导出 MP4 需要 WebCodecs 的 H.264 编码支持。若设备不支持，可以手动选择服务器。

生产环境将两个 HTTPS 主机名转发到同一容器的 7860 端口，保留 Host。设置 `BROWSER_RENDERER_MAIN_ORIGIN=https://app.example.org`、`BROWSER_RENDERER_HOST=render.example.org`、`BROWSER_RENDERER_URL=https://render.example.org/renderer`。渲染源不得获得主站 Cookie。只将公开 URL 注入页面。ONNX 从镜像只读目录加载配套的模块与 WASM，请勿将可写卷挂到代码或依赖目录。

升级前排空任务、停止旧服务并备份数据卷。新卷 `embedded-redis` 独占挂载到 `/data/redis`，只监听容器回环地址，旧 Redis 数据不会自动迁移。需要沿用旧数据时可用运行时变量 `REDIS_HOST` 连接原 Redis，启动器会跳过内置实例。不要让多个进程共写一份 Redis 目录。回退时使用原镜像、原 Compose 配置和备份卷。不要执行 `down -v`。

Bull 入队前会加密上游配置。请将 `queue-keys` 私有卷和 Redis 分开备份。若多个实例共享外部队列，须通过密钥配置给每个实例提供相同的 `MANIMCAT_QUEUE_KEY`，使用 32 个随机字节的 64 位十六进制表示。任务排空前保持密钥不变。本地开发使用 Git 忽略的 `.manimcat-queue-key`。加密仅覆盖新入队的任务，旧快照和日志仍须单独保护。

浏览器渲染 AI 生成的场景时，如果场景代码报错，应用会把异常摘要和行号发给后端。后端使用已保存的任务源码和当前模型连接申请补丁，浏览器再在本机渲染。视频和图片共享这套机制。每个任务默认最多自动修复 6 轮，可用 `CODE_RETRY_MAX_RETRIES` 调整，设为 0 可关闭。每轮可能调用模型多次并产生费用，可在界面取消。手动编辑后重新提交的代码不自动修复。“在本机重试”仅重新执行已有代码。

### Hugging Face Spaces（Docker）

设置端口 7860。若平台禁止用户命名空间，可明确设置 `MANIMCAT_CONTAINER_SANDBOX=disabled`，此时服务端拒绝渲染。仍须为浏览器引擎提供独立来源，并用 Space 的实际来源配置嵌入权限。先直接访问 Space 应用域名验证，嵌套 iframe 还受所有上层页面的权限限制。

在 Space 的 Settings 中配置环境变量；敏感值放入 Secrets，勿写入仓库、Dockerfile 或前端：

| 配置 | 用途 |
| --- | --- |
| `MANIMCAT_CONTAINER_SANDBOX=disabled` | HF browser-only 部署：服务端渲染保持不可用 |
| `STUDIO_DATA_MODE=client` | 单实例、浏览器保存会话的部署方式 |
| `STUDIO_EVENT_TRANSPORT=redis`、`STUDIO_RUN_COORDINATION=redis` | 事件推送与运行协调 |
| `SUPABASE_URL`、`SUPABASE_SERVICE_ROLE_KEY` | 启用 CatKey 时校验密钥、记录用量；Service Role Key 仅供后端使用 |
| `CATKEY_UPSTREAM_URL`、`CATKEY_UPSTREAM_API_KEY`、`CATKEY_UPSTREAM_MODEL` | 启用 CatKey 时指定兼容 OpenAI 的服务端上游 |

BYOK 用户在页面设置自己的上游。若需要服务端保存 Studio 会话，使用 `STUDIO_DATA_MODE=server`、`ENABLE_STUDIO_DB=true`，并配置 Supabase 和对应表结构；多副本部署还需要共享 Redis 与可访问的渲染文件存储。

生产环境模板位于 [`config/deploy/production.env.example`](config/deploy/production.env.example)。使用 Compose 时，可复制为本地 `.env` 并补齐所需配置；复制模板不会自动配置 Space Settings。

同步到 Space 前，先安装 Git LFS 并确认目标 remote 地址。将需要发布的改动提交到 `main`，再运行可移植发布脚本：

```bash
bash scripts/sync-space.sh
```

脚本默认发布已提交的 `main` 到 `space`、`space-show` 两个 remote，并覆盖其远端 `main`；请先核对 remote 地址。脚本会注入 Space 配置，未提交的改动不会进入发布快照。Windows 用户可使用本地的 PowerShell 发布脚本；该 `.ps1` 辅助脚本有意不纳入版本控制。

部署注意：

- 未配置持久存储时，将容器中的视频、工作区和 Redis 数据视为临时数据，重建后可能丢失；数据库保存会话不等于保存视频文件。
- 上线前运行 `npm audit --omit=dev` 并处理安全告警。启动后检查 `/health`，再验证真实模型调用与视频播放。

## 与原项目的关系

本项目已经**完全重写**，不再继承 [manim-video-generator](https://github.com/rohitg00/manim-video-generator) 的任何代码。

虽然代码和思路上都已经完全面目一新，但依然感谢原作者提供的思路和代码雏形。

## 已经可用：Workflow 模式

Workflow 模式是当前的主路径：输入自然语言，直接产出可播放的视频或可用的图片。

### 生成流水线

- 自然语言 → 可编辑规划卡 → Manim 代码 → 渲染；规划卡生成失败可重试，并带格式修复重试
- 两阶段生成：概念设计者产出场景方案，代码生成者产出代码
- 渲染失败自动把错误回喂模型并重新生成；支持基于现有代码重渲染、AI 修改后再渲染、取消与阶段耗时统计
- 视频与图片双输出，图片支持 `YON_IMAGE` 锚点分块多图
- 参考图：上传，或用画布绘制（手绘、基础图形、函数图像）

### 画布

- 手绘（perfect-freehand 笔锋）、橡皮、选择
- 基础图形：圆、椭圆、线段、箭头、矩形、三角形、连线多边形、文字
- 函数图像：输入表达式与 x / y 区间，实时预览
- 撤销 / 重做、多页管理、整页导出为 1600×900 参考图

### 旁白与字幕

- Edge TTS 合成，按 cue（句级时间点）对时
- 浏览器渲染有字幕的旁白时，默认预览并烧录字幕。取消勾选「烧录字幕」后下载的 MP4 保留旁白，画面不带字幕。
- 服务器渲染支持软字幕轨，下载时可选烧录。
- 重渲染复用已发布的音轨，避免重复合成

### 工作台

- 生成前问题规划、提示词模板管理（含旁白提示词）
- CatKey / BYOK 两种连接方式；失效时直接跳回对应配置
- 暗色 / 亮色主题、长等待时的 2048 小游戏、阶段耗时面板

## 正在开发：Agent 模式

Agent 模式不是 Workflow 的附属页面，而是一套独立的 Studio runtime，仍在开发中。

我们希望在这里思考与探索一种数学动画的制作模式，而不仅仅是一次性地渲染出一段视频。

- 围绕 Session / Scene / Run / Render 的长生命周期状态模型
- 单一 builder agent，配一组工作区工具（读、写、编辑、glob、grep、ls、API 检索）与 manim / matplotlib 两个渲染工具
- 基于 Server-Sent Events 的实时事件流：文本增量、工具调用、渲染状态
- 两个工作区：Plot Studio（matplotlib 静态图）已可用但仍属早期；Manim Studio 更早期

##  开源与版权声明

本项目当前版本以 **AGPL-3.0-or-later** 授权，全文见 `LICENSE`。

*   第三方来源与归属说明见 [THIRD_PARTY_NOTICES.md](docs/legal/THIRD_PARTY_NOTICES.md)。
*   中文版第三方来源与归属说明见 [THIRD_PARTY_NOTICES.zh-CN.md](docs/legal/THIRD_PARTY_NOTICES.zh-CN.md)。
*   贡献说明见 `CONTRIBUTING.md`。

### 历史版本

ManimCat 早期版本包含 `manim-video-generator`（MIT）的代码。历史 Commit 与历史发布继续受当时发布的许可条款约束。当前版本已删除或独立重写对应实现。

## 本地开发与验证

推荐 Node.js 22.18+（22.x）或 24 LTS，直接运行 TypeScript 工程脚本。根目录和前端分别安装依赖。生产容器仍由 Bun 编译后端。

```bash
npm ci
npm --prefix frontend ci
npm run typecheck
npm test
npm run build
```

- `npm run dev` 启动 API 和主站。浏览器渲染需要独立来源，在另一终端执行 `npm --prefix frontend run dev:browser-renderer`。首次准备引擎需要 Docker 和网络。
- `npm --prefix frontend run build:browser-renderer` 同时生成主站和隔离渲染页。发布前分别检查主站的 `/health` 和渲染域的 `/renderer`，并验证旁白视频的字幕开关。
- HTTP 渲染测试需要独立的测试队列、启用 Studio 和支持服务端沙箱的 Linux 环境。在同一网络命名空间运行 `npm run test:rendering:stub` 和 `npm run test:rendering`。默认连接本机 7860 端口的应用和 19001 端口的模拟上游。可用 `BASE_URL` 和 `STUB_BASE_URL` 覆盖。测试专用的 `scripts/rendering-e2e/Dockerfile.test` 复用生产镜像，提供 Node 和离线旁白测试音。

## 目录结构

- `src/`、`frontend/`：后端与前端源码
- `config/typescript/`：脚本与测试编译配置。共享的 `tsconfig.json` 保留在根目录
- `config/deploy/`：部署配置示例
- `scripts/deploy/`：容器启动脚本
- `scripts/`：Space 发布与目录数据构建工具
- `docs/legal/`：第三方声明
- 根目录：依赖清单、构建与部署入口、README、许可证和贡献指南

## 维护说明

由于作者精力有限（个人业余兴趣开发者，非专业背景），目前完全无法对外部代码进行有效的审查和长期维护。因此，本项目欢迎 PR，不过代码审查周期长。感谢理解。

如果你有好的建议或发现了 Bug，欢迎提交 Issue 进行讨论，我会根据自己的节奏进行改进。如果你希望在本项目基础上进行大规模修改，欢迎 Fork 出属于你自己的版本。

如果你觉得有启发与帮助，那是我的荣幸。


<details>
  <summary><b>如果你觉得这个作品很好，也欢迎请作者喝可乐🥤</b></summary>
  <br />
  <p>中国大陆用户：</p>
  <img src="https://github.com/user-attachments/assets/09fd8c5f-9644-4c02-97c1-61f10b0fdd1f" width="360" alt="赞助 ManimCat" />
  <br />
  <p>海外用户：</p>
  <a href="https://afdian.com/a/wingflow/plan" target="_blank">
    <img src="https://img.shields.io/badge/赞助-爱发电-635cff?style=for-the-badge&logo=shopee&logoColor=white" alt="爱发电赞助" />
  </a>
  <p><i>感谢你的支持，我会更有动力维护这个项目！</i></p>
</details>

## Star History

<a href="https://www.star-history.com/?repos=Wing900%2FManimCat&type=date&legend=top-left">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/image?repos=Wing900/ManimCat&type=date&theme=dark&legend=top-left" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/image?repos=Wing900/ManimCat&type=date&legend=top-left" />
   <img alt="Star History Chart" src="https://api.star-history.com/image?repos=Wing900/ManimCat&type=date&legend=top-left" />
 </picture>
</a>

## 致谢

- [rohitg00/manim-video-generator](https://github.com/rohitg00/manim-video-generator)
- [anomalyco/opencode](https://github.com/anomalyco/opencode)
- [academa-labs/manimgx](https://github.com/academa-labs/manimgx)
- [Linux.do](https://linux.do)
- [阿里云百炼](https://bailian.console.aliyun.com)
