import asyncio
import shutil
import subprocess
import time
import urllib.request
from pathlib import Path

from playwright.async_api import async_playwright


ROOT = Path(__file__).resolve().parent.parent
ARTIFACTS = ROOT / "artifacts"
PORT = 43128
BASE = f"http://127.0.0.1:{PORT}"


def wait_for_server(url: str) -> None:
    last_error = None
    for _ in range(60):
        try:
            with urllib.request.urlopen(url, timeout=1) as response:
                if response.status == 200:
                    return
        except Exception as error:
            last_error = error
        time.sleep(0.1)
    raise RuntimeError("本地预览服务没有按时启动") from last_error


async def capture_all() -> None:
    captures = [
        {"route": "/before/", "filename": "before.png", "viewport": {"width": 1440, "height": 1000}},
        {"route": "/after/", "filename": "after.png", "viewport": {"width": 1440, "height": 1000}},
        {"route": "/", "filename": "lab.png", "viewport": {"width": 1440, "height": 1000}},
        {"route": "/after/", "filename": "mobile-after.png", "viewport": {"width": 390, "height": 844}},
        {
            "route": "/after/",
            "filename": "dark-after.png",
            "viewport": {"width": 1440, "height": 1000},
            "color_scheme": "dark",
        },
    ]

    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch()
        try:
            for item in captures:
                context = await browser.new_context(
                    viewport=item["viewport"],
                    color_scheme=item.get("color_scheme", "light"),
                )
                page = await context.new_page()
                await page.goto(f"{BASE}{item['route']}", wait_until="domcontentloaded")
                if item["route"] == "/":
                    await page.wait_for_selector(".gate-row")
                await page.wait_for_timeout(700)
                await page.screenshot(path=ARTIFACTS / item["filename"], full_page=True)
                await context.close()
                print(f"captured artifacts/{item['filename']}", flush=True)
        finally:
            await browser.close()


def main() -> None:
    ARTIFACTS.mkdir(parents=True, exist_ok=True)
    node = shutil.which("node")
    if not node:
        raise RuntimeError("找不到 Node.js，无法启动本地预览服务")

    server = subprocess.Popen(
        [node, "scripts/serve.mjs", "--port", str(PORT)],
        cwd=ROOT,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    try:
        wait_for_server(BASE)
        asyncio.run(capture_all())
    finally:
        server.terminate()
        try:
            server.wait(timeout=5)
        except subprocess.TimeoutExpired:
            server.kill()
            server.wait(timeout=5)


if __name__ == "__main__":
    main()
