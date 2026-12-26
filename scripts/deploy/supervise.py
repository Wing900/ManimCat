"""Single-container launcher. Keep Redis running while the API drains work."""
import os
import signal
import subprocess
import sys
import time

stopping = False


def request_stop(*_):
    global stopping
    stopping = True


def stop(child, timeout):
    if child is None or child.poll() is not None:
        return
    child.terminate()
    try:
        child.wait(timeout)
    except subprocess.TimeoutExpired:
        child.kill()
        child.wait()


def main():
    mode = os.getenv("MANIMCAT_CONTAINER_SANDBOX", "required")
    if mode not in ("required", "disabled"):
        sys.exit("MANIMCAT_CONTAINER_SANDBOX must be required or disabled")
    for sig in (signal.SIGTERM, signal.SIGINT, signal.SIGQUIT):
        signal.signal(sig, request_stop)
    redis = api = None
    try:
        # A configured external host keeps existing deployments and volumes usable.
        if not os.getenv("REDIS_HOST"):
            os.environ["REDIS_HOST"] = "127.0.0.1"
            port = str(int(os.getenv("REDIS_PORT", "6379")))
            os.makedirs("/data/redis", exist_ok=True)
            redis = subprocess.Popen([
                "redis-server", "--bind", "127.0.0.1", "--port", port,
                "--dir", "/data/redis", "--appendonly", "yes",
                "--maxmemory", os.getenv("REDIS_MAXMEMORY", "256mb"),
                "--maxmemory-policy", "noeviction", "--daemonize", "no",
            ], env={"PATH": os.environ["PATH"]})
            deadline = time.monotonic() + 60
            while not stopping:
                if redis.poll() is not None or time.monotonic() > deadline:
                    sys.exit("Embedded Redis failed to start")
                result = subprocess.run(["redis-cli", "-p", port, "ping"],
                                        capture_output=True, timeout=3)
                if result.stdout.strip() == b"PONG":
                    break
                time.sleep(0.2)
        if not stopping:
            api = subprocess.Popen(["/app/manimcat"])
        while not stopping:
            if api.poll() is not None:
                return api.returncode
            if redis and redis.poll() is not None:
                sys.exit("Embedded Redis stopped unexpectedly")
            time.sleep(0.2)
        return 0
    finally:
        stop(api, 600)
        stop(redis, 10)


if __name__ == "__main__":
    sys.exit(main())
