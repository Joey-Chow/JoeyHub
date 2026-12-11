from pathlib import Path
from shutil import copy2, copytree, ignore_patterns
from subprocess import run
from tempfile import TemporaryDirectory


ROOT = Path(__file__).resolve().parents[1]
SITE_FOLDERS = ("assets", "src")
IGNORE_METADATA = ignore_patterns(".DS_Store")


def build_site():
    destination = ROOT / "dist"
    three = ROOT / "node_modules" / "three"
    with TemporaryDirectory(prefix=".joeyhub-build-", dir=ROOT) as temporary:
        workspace = Path(temporary)
        site = workspace / "site"
        vendored_three = site / "vendor" / "three"
        (vendored_three / "build").mkdir(parents=True)
        copy2(three / "build" / "three.module.js", vendored_three / "build")
        copy2(three / "LICENSE", vendored_three)
        copytree(three / "examples" / "jsm", vendored_three / "examples" / "jsm")

        for folder in SITE_FOLDERS:
            copytree(ROOT / folder, site / folder, ignore=IGNORE_METADATA)
        homepage = (ROOT / "index.html").read_text(encoding="utf-8")
        (site / "index.html").write_text(
            homepage.replace("./node_modules/three/", "./vendor/three/"),
            encoding="utf-8",
        )

        portfolio = site / "joey"
        run(
            ["npm", "run", "build", "--", "--outDir", str(portfolio)],
            cwd=ROOT / "joey",
            check=True,
        )
        for metadata in portfolio.rglob(".DS_Store"):
            metadata.unlink()

        # Keep the last successful build available if staging or publishing fails.
        previous = workspace / "previous"
        if destination.exists():
            destination.rename(previous)
        try:
            site.rename(destination)
        except OSError:
            if previous.exists() and not destination.exists():
                previous.rename(destination)
            raise

    print(f"Built JoeyHub at {destination}")


if __name__ == "__main__":
    build_site()
