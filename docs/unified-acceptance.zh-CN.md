# ManimCat 统一镜像本地验收

2026-12-26 · bin王 · 基线 `378e4dc` 加本地工作区改动

## 交付状态

本机 Linux arm64 已跑通同一镜像的服务端渲染和浏览器渲染。镜像为 `manimcat:latest`，本次本地镜像 ID 为 `834b4ee60746`。只运行一个容器，主站为 http://127.0.0.1:3000 ，隔离渲染源为 http://localhost:3000/renderer 。内部端口为 7860。未推送 GitHub、镜像仓库或 HF。

当前机器保留了本地网络代理配置。已构建后可在仓库根目录启动。

```bash
docker compose -f docker-compose.yml -f tmp/colima.yml up -d --no-build --wait
docker compose exec manimcat /app/manimcat --check-model
```

`tmp/colima.yml` 只覆盖本机代理，不随仓库发布。通用安装和 AppArmor 加载步骤见 [中文部署说明](../README.zh-CN.md#部署)。本次从排除忽略文件的工作区快照构建，ManimGX 的源码压缩包通过 BuildKit 的 engine_source 本地缓存传入，Dockerfile 校验 SHA-256。Rust 和 wasm-bindgen 在构建阶段生成浏览器引擎，Pyodide 和 wheel 文件使用经过哈希校验的本地缓存。未验证完全无缓存、从远端下载该源码包的构建。

Bun 1.5.0 AOT 编译后端，运行镜像不含 Node.js、npm 或 Bun 命令。构建允许 ONNX 动态加载磁盘模块，配套 JS 和 WASM 由 root 持有，应用进程无写权限。模型、Python 和媒体工具仍随镜像提供，Docker 本机列出的磁盘占用约 1.97 GB。未做性能对比。

## 实测结果

| 范围 | 结果 |
| --- | --- |
| 离线 MiniLM | 禁网检索首位分别为 manimgx.Circle 和 matplotlib.pyplot.scatter。模型目录为 /app/data/models/all-MiniLM-L6-v2 |
| 真实生成 | 经 RPI 的 DeepSeek 配置调用 deepseek-v4-1-flash-1017。BYOK 无需 Supabase。浏览器自动化复用了此前真实生成的预设计，测试工具在请求发出时注入凭据。健康页 openai=false 表示未配置固定 CatKey 上游 |
| 同源代码对照 | 题目为三角形内角和。DeepSeek 生成后去掉与 180° 重叠的 O 标签。同一份 Python 分别送入两条路径。Chrome 播放和抽帧检查通过。两份 H.264 均为 854×480、7.333 秒，浏览器 88 帧，服务端 76 帧 |
| 独立生成 | 服务端真实生成已出片。浏览器独立生成曾遇到 Typst 不认识 ^circ，界面显示本地错误且未自动上传重渲。补充度数写法后新生成并导出 7.583 秒 MP4。不能保证每次生成的代码都可执行 |
| 浏览器自动修复 | 在 Chrome 回放此前失败的《圆的半径》源码，复现 START 未定义。真实 DeepSeek 以 high 修复一次，上游报告 148 个推理 token。浏览器自动重渲染，导出 H.264，854×480，61 帧，5.083 秒，已抽帧检查。图片修复和连续两轮视频修复使用模拟模型，均成功。重复请求返回 409，其他客户端返回 403 |
| 提交前复测 | Chrome 可视窗口从头提交《直径与半径》，使用真实 DeepSeek high 预设计、分镜与代码生成。关闭旁白，未触发修复，预览后导出 release-diameter.mp4，H.264，854×480，73 帧，6.083 秒。末帧可见直径及 d = 2r |
| 旁白开关 | 关闭旁白时，模型曾额外输出非 JSON 的 cue_plan，导致代码生成前中断。现由工作流决定是否启用旁白。回归测试覆盖新设计和历史分镜，启用旁白时仍校验提示点 |
| 发布脚本 | 在本机临时 Git 仓库演练发布，12 个 Git LFS 对象写入本地测试仓库，快照保留 frontend/public 源文件，排除根目录 public 构建产物。未访问 HF |
| 配音字幕 | 服务端另一轮真实生成在提示点冲突后自动修复。Edge TTS 经本机代理合成中文，验证 37.667 秒视频、AAC、mov_text、VTT 和烧录字幕版。浏览器带配音导出未单独实测 |
| 隔离 | Bubblewrap 隔离用户、挂载、PID 和网络。任务看不到宿主密钥、其他任务和宿主进程，无法创建嵌套用户命名空间。隔离源请求 API 返回 404。无策略时默认启动拒绝服务，显式仅浏览器模式返回 503 拒绝服务端渲染 |
| 停止生成 | Chrome 中使用延迟 4 秒的模拟上游。确认停止后保留原文，刷新不重提。任务状态接口和摘要返回 cancelled，取消信号日志到摘要为 4 毫秒，模拟上游确认连接断开。选择继续生成时能恢复预览。未验证真实供应商的计费截止时间 |
| 出错后重试 | 断网、429、错误地址和导出中断均有中文提示。无效地址返回 HTTP 400，未保存。模拟第 4 帧编码失败未产生残缺下载，重试导出 61 帧 H.264 视频 |
| 启停和队列 | 单容器重启后 Redis 测试值及视频保留。已删除测试值。旧队列曾在 Redis 追加日志留下上游密钥，已重写本机测试日志。新增队列配置加密，复查真实请求后的应用日志、Redis 追加文件、项目文件和验收目录均未检测到该密钥明文 |
| 测试 | Node 22 下 npm test 通过。macOS 使用规范化 TMPDIR，前端 392 项通过，工作流 80 项通过、7 项平台相关跳过，Access 和 Studio 通过。Linux 挂载测试用 Node 和依赖后工作流 85 项全部通过，覆盖 ManimGX、Matplotlib 和字幕。两平台按沙箱能力注册的用例不同。后端及前端两套 TypeScript 检查通过 |

本地产物在 `tmp/acceptance/`，未提交视频。对照组为 `scene.py`、`server.mp4`、`browser.mp4`。另有 `fresh-browser.mp4`、`narrated.mp4` 和 `三角形内角和.mp4`。沙箱内禁用了 procfs，Lavapipe 会报告无法读取 /proc/cpuinfo，已确认本机仍可出片。

## 尚未验证及回滚

HF 实例权限、x86_64 构建、独立域名证书、Space 嵌入及休眠恢复、线上 CatKey 与 Supabase 未实测。未对执行中强制重启、跨副本恢复、无 WebGPU 真机及全部取消和超时场景做端到端验证。HF 若禁止创建命名空间，只能显式开启仅浏览器模式，仍需独立渲染源。没有另建服务，也未改变线上设置。

发布前记录目标 Space 当前版本，备份原卷与配置。新部署的 queue-keys 和 embedded-redis 需要分别保护，旧 Redis 卷不会自动导入。回退时先排空任务，停止新服务，恢复原镜像、配置及配套卷。不要删除数据卷。旧快照不会被新队列加密改写。
