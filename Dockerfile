# syntax=docker/dockerfile:1

# Build the rendering venv from pinned wheels; ManimGX bundles its Linux lavapipe renderer.
FROM python:3.14-slim AS manim_builder
RUN python -m venv /opt/venv
ENV PATH=/opt/venv/bin:$PATH
COPY requirements.txt /tmp/render-requirements.txt
RUN pip install --no-cache-dir --only-binary=:all: -r /tmp/render-requirements.txt \
    && test -s /opt/venv/lib/python*/site-packages/manimgx/lavapipe/libvulkan_lvp.so

# Build the small ManimGX web adapter used for clean PNG readback. Keeping this in
# its own pinned stage avoids Docker-in-Docker during the Node build and makes the
# production image reproducible from a clean checkout.
FROM scratch AS engine_source
ADD --checksum=sha256:2637d63014ce10d16a092141e9436c3bf361dc2811bc688d02b2f1e221124de4 https://codeload.github.com/academa-labs/manimgx/tar.gz/0507708dc5d731478786de2f46ca8a1660d514d6 /manimgx.tar.gz

FROM rust:1.90-bookworm@sha256:3914072ca0c3b8aad871db9169a651ccfce30cf58303e5d6f2db16d1d8a7e58f AS browser_engine_builder
RUN apt-get update -qq \
    && apt-get install --no-install-recommends -y ca-certificates curl patch \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /engine-src
COPY scripts/browser-rendering/engine-patch/0001-clean-image-readback.patch /tmp/manimgx-clean-image.patch
COPY --from=engine_source /manimgx.tar.gz /tmp/manimgx.tar.gz
RUN echo "2637d63014ce10d16a092141e9436c3bf361dc2811bc688d02b2f1e221124de4  /tmp/manimgx.tar.gz" | sha256sum --check --strict \
    && tar -xzf /tmp/manimgx.tar.gz --strip-components=1 -C /engine-src \
    && patch -p1 -i /tmp/manimgx-clean-image.patch \
    && rustup target add wasm32-unknown-unknown \
    && cargo build --manifest-path rust/engine/Cargo.toml --locked --lib --release \
      --target wasm32-unknown-unknown --no-default-features --features web \
      --target-dir /engine-src/rust/target \
    && cargo install wasm-bindgen-cli --version 0.2.128 --locked \
    && mkdir -p /browser-engine \
    && wasm-bindgen --target web --out-dir /browser-engine --out-name engine \
      --no-typescript --omit-default-module-path \
      rust/target/wasm32-unknown-unknown/release/_engine.wasm

FROM oven/bun:1.5.0@sha256:01967713f1169462f5d7a800801b3371a1061262bb44b9425a9049cee5d8eed8 AS bun_toolchain
FROM node:22-bookworm-slim AS dependencies
WORKDIR /app
COPY package.json package-lock.json ./
COPY frontend/package.json frontend/package-lock.json ./frontend/
RUN npm ci --no-audit --no-fund && npm --prefix frontend ci --no-audit --no-fund

FROM dependencies AS web
COPY frontend ./frontend
COPY scripts/browser-rendering ./scripts/browser-rendering
COPY src/rendering/manim/narration_runtime.py ./src/rendering/manim/
COPY --from=browser_engine_builder /browser-engine /tmp/browser-engine
RUN NODE_USE_ENV_PROXY=1 node scripts/browser-rendering/build.mjs --prebuilt-dir /tmp/browser-engine

FROM dependencies AS backend
COPY --from=bun_toolchain /usr/local/bin/bun /usr/local/bin/bun
COPY tsconfig.json ./
COPY src ./src
COPY scripts ./scripts
# ONNX loads the pinned Emscripten module by absolute file URL at runtime.
RUN bun compile scripts/deploy/main.ts --aot-allow-code-from-disk --outfile /app/manimcat

# Runtime contains rendering and serving capabilities only.
FROM python:3.14-slim AS runtime
RUN groupadd --gid 1000 node \
    && useradd --uid 1000 --gid node --create-home node
ENV HOME=/home/node
ENV VIRTUAL_ENV=/opt/venv
ENV PATH=/opt/venv/bin:$PATH
ENV NODE_ENV=production
ENV MANIMCAT_BWRAP_PATH=/app/scripts/deploy/render-bwrap.sh

RUN sed -i 's|http://deb.debian.org|https://deb.debian.org|g' /etc/apt/sources.list.d/debian.sources \
    && apt-get -o Acquire::Retries=3 update -qq \
    && apt-get -o Acquire::Retries=3 install --no-install-recommends -y \
        bubblewrap \
        ca-certificates \
        ffmpeg \
        fontconfig \
        fonts-noto-cjk \
        fonts-noto-core \
        libegl1 \
        libgcc-s1 \
        libvulkan1 \
        libxext6 \
        libseccomp2 \
        libstdc++6 \
        redis-server \
        tini \
        util-linux \
    && rm -rf /var/lib/apt/lists/* \
    && fc-cache -f

COPY --from=manim_builder /opt/venv /opt/venv
WORKDIR /app
COPY scripts/deploy/supervise.py scripts/deploy/render-bwrap.sh scripts/deploy/render-filter.py ./scripts/deploy/
RUN python -I -S scripts/deploy/render-filter.py > scripts/deploy/render.bpf && chmod 755 scripts/deploy/render-bwrap.sh
COPY --from=web /app/public ./public
COPY --from=web /app/frontend/dist-browser-renderer ./renderer
COPY --from=backend /app/node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.mjs /app/node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm ./node_modules/onnxruntime-web/dist/
COPY data ./data
COPY src/prompts/templates ./src/prompts/templates
COPY src/studio-agent/prompts/templates ./src/studio-agent/prompts/templates
COPY src/rendering/manim/*.py ./src/rendering/manim/
# Keep app code, model, filter, prompts and WASM root-owned.
ENV MANIMCAT_QUEUE_KEY_FILE=/data/keys/queue.key
RUN mkdir -p /data/keys .studio-workspace media public/images public/videos tmp temp /data/redis && chown node:node /data/keys .studio-workspace media public/images public/videos tmp temp /data/redis
COPY --from=backend /app/manimcat ./manimcat
ENV PORT=7860
EXPOSE 7860
USER node
RUN --network=none ./manimcat --check-model
ENTRYPOINT ["/usr/bin/tini", "--"]
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 CMD ["/app/manimcat", "--health"]
CMD ["/usr/local/bin/python", "-I", "-S", "/app/scripts/deploy/supervise.py"]
