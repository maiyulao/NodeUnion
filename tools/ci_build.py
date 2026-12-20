"""NodeUnion Actions build inputs and artifact checks. Run from the repo root."""
import base64
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
from zipfile import ZipFile

RUNNERS = {
    "android": "ubuntu-24.04",
    "windows": "windows-2025",
    "macos": "macos-26",
    "linux": "ubuntu-24.04",
}
OUTPUT = Path("artifacts")


def plan():
    version = re.search(r"^version: (\d+\.\d+\.\d+)\+\d+$",
                        Path("pubspec.yaml").read_text(encoding="utf-8"), re.M)[1]
    ref = os.environ.get("GITHUB_REF", "")
    if ref.startswith("refs/tags/") and ref != f"refs/tags/v{version}":
        raise SystemExit(f"Expected tag v{version} to match pubspec.yaml")
    target = os.environ.get("PLATFORM", "all")
    rows = [{"platform": name, "runner": runner} for name, runner in RUNNERS.items()
            if target in ("all", name)]
    if not rows:
        raise SystemExit("Unknown platform")
    print("version=" + version)
    print("matrix=" + json.dumps({"include": rows}))


def configure():
    urls = os.getenv("BRAND_CONFIG_URLS", "").strip()
    key = os.getenv("BRAND_CONFIG_KEY", "").strip()
    if bool(urls) != bool(key) or (key and not re.fullmatch("[0-9a-fA-F]{64}", key)):
        raise SystemExit("Set both BRAND_CONFIG_URLS and BRAND_CONFIG_KEY (64 hex digits), or neither")
    # Explicit blanks override the sample values merged by setup.dart.
    with Path("env.json").open("x", encoding="utf-8") as f:
        json.dump({"APP_ENV": "stable", "BRAND_CONFIG_URLS": urls, "BRAND_CONFIG_KEY": key}, f)
    OUTPUT.mkdir()


def java_property(value):
    # java.util.Properties.load(InputStream) expects ISO-8859-1 and escapes.
    raw = value.encode("utf-16-be")
    return "".join("\\u" + raw[i:i+2].hex() for i in range(0, len(raw), 2))


def signing():
    names = ("ANDROID_KEYSTORE_BASE64", "ANDROID_STORE_PASSWORD",
             "ANDROID_KEY_ALIAS", "ANDROID_KEY_PASSWORD")
    missing = [name for name in names if not os.getenv(name)]
    if missing:
        raise SystemExit("Missing signing secrets: " + ", ".join(missing))
    os.umask(0o077)
    temp = Path(os.environ["RUNNER_TEMP"])
    key = temp / "nodeunion.jks"
    with key.open("xb") as f:
        f.write(base64.b64decode("".join(os.environ[names[0]].split()), validate=True))
    alias = os.environ["ANDROID_KEY_ALIAS"]
    cert = subprocess.check_output([
        "keytool", "-exportcert", "-keystore", str(key), "-alias", alias,
        "-storepass:env", "ANDROID_STORE_PASSWORD",
    ], stdin=subprocess.DEVNULL)
    (temp / "android-signer.sha256").write_text(hashlib.sha256(cert).hexdigest())
    props = {"storeFile": str(key), "keyAlias": alias,
             "storePassword": os.environ["ANDROID_STORE_PASSWORD"],
             "keyPassword": os.environ["ANDROID_KEY_PASSWORD"]}
    with Path("android/key.properties").open("x", encoding="ascii") as f:
        for name, value in props.items():
            f.write(f"{name}={java_property(value)}\n")


def windows():
    for ext in ("exe", "zip"):
        files = list(Path("dist").glob(f"NodeUnion-*-windows-*.{ext}"))
        if len(files) != 1:
            raise SystemExit(f"Expected one Windows {ext} in dist")
        package = files[0]
        if ext == "zip":
            with ZipFile(package) as archive:
                if any(i.is_dir() and i.compress_type and not i.compress_size
                       for i in archive.infolist()) or archive.testzip() is not None:
                    raise SystemExit("Invalid Windows ZIP entries")
                names = set(archive.namelist())
                required = {"NodeUnionCore.exe", "NodeUnionHelperService.exe", "jichanglianmeng.exe"}
                if not required <= names:
                    raise SystemExit("Portable ZIP missing application or native binaries")
        shutil.copy2(package, OUTPUT / package.name)


def checksums():
    files = sorted(OUTPUT.iterdir())
    if not files:
        raise SystemExit("No packages produced")
    with (OUTPUT / "SHA256SUMS").open("x", encoding="ascii", newline="\n") as out:
        for package in files:
            if not package.is_file() or not package.stat().st_size:
                raise SystemExit(f"Invalid artifact: {package}")
            with package.open("rb") as stream:
                digest = hashlib.file_digest(stream, "sha256").hexdigest()
            out.write(f"{digest}  {package.name}\n")


if __name__ == "__main__":
    {"plan": plan, "configure": configure, "signing": signing,
     "windows": windows, "checksums": checksums}[sys.argv[1]]()
