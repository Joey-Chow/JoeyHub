from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from subprocess import run


ROOT = Path(__file__).resolve().parents[1]


class DevHandler(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        resolved = Path(super().translate_path(path))
        relative = resolved.relative_to(self.directory)
        if relative.parts and relative.parts[0] == "joey":
            return str(ROOT.joinpath("joey", "dist", *relative.parts[1:]))
        return str(resolved)


if __name__ == "__main__":
    public_html = ROOT / "public_html"
    if public_html.is_dir():
        handler = partial(SimpleHTTPRequestHandler, directory=str(public_html))
    else:
        build = run(["npm", "run", "build"], cwd=ROOT / "joey")
        if build.returncode:
            raise SystemExit(build.returncode)
        handler = partial(DevHandler, directory=str(ROOT))
    address = ("127.0.0.1", 4173)
    with ThreadingHTTPServer(address, handler) as server:
        print("JoeyHub development site: http://127.0.0.1:4173/", flush=True)
        server.serve_forever()
