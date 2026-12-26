#!/bin/sh
set -eu
# bwrap consumes and closes fd 3 before starting the isolated program.
exec /usr/bin/bwrap --seccomp 3 "$@" 3</app/scripts/deploy/render.bpf
