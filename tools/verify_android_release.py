"""Check locally built NodeUnion APKs and AAB before distribution."""
import argparse
import os
from pathlib import Path
import re
import struct
import subprocess
from zipfile import ZipFile


ABIS = ("arm64-v8a", "armeabi-v7a", "x86_64")


def run(*args):
    return subprocess.check_output(args, text=True, env={**os.environ, "LC_ALL": "C"})


def require(ok, message):
    if not ok:
        raise SystemExit(message)


def check_native(package, prefix, abis):
    with ZipFile(package) as archive:
        require(any(n.endswith("/CupertinoIcons.ttf") for n in archive.namelist()),
                f"{package}: missing search icon font")
        for abi in abis:
            base = f"{prefix}lib/{abi}/"
            core = archive.read(base + "libclash.so")
            require(b"main.handleUnlock" in core and b"main.probeUnlock" in core, f"{package}: stale core for {abi}")
            if abi == "armeabi-v7a":
                continue
            for name in archive.namelist():
                if not name.startswith(base) or not name.endswith(".so"):
                    continue
                elf = archive.read(name)
                require(elf[:6] == b"\x7fELF\x02\x01", f"Unexpected ELF: {name}")
                offset, = struct.unpack_from("<Q", elf, 32)
                size, count = struct.unpack_from("<HH", elf, 54)
                for i in range(count):
                    kind, _, filepos, va, _, _, _, align = struct.unpack_from(
                        "<IIQQQQQQ", elf, offset + size * i
                    )
                    if kind == 1:
                        require(align >= 16384 and (va - filepos) % 16384 == 0,
                                f"{package}: {name} lacks 16 KB alignment")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    parser.add_argument("--build-tools", type=Path, required=True)
    reference = parser.add_mutually_exclusive_group(required=True)
    reference.add_argument("--previous-apk", type=Path)
    reference.add_argument("--certificate-sha256")
    args = parser.parse_args()
    version, number = re.search(r"^version: ([\d.]+)\+(\d+)$",
                                Path("pubspec.yaml").read_text(), re.M).groups()
    tools = args.build_tools

    def signer(apk):
        info = run(tools / "apksigner", "verify", "--print-certs", apk)
        require("Android Debug" not in info, f"Debug signing: {apk}")
        return re.search(r"Signer #1 certificate SHA-256 digest: (\w+)", info)[1]

    expected = signer(args.previous_apk) if args.previous_apk else args.certificate_sha256
    require(re.fullmatch(r"[0-9a-f]{64}", expected), "Invalid signer SHA-256")
    prefix = f"NodeUnion-{version}-android"
    for abi in ABIS:
        apk = args.directory / f"{prefix}-{abi}.apk"
        require(signer(apk) == expected, f"Signing certificate changed: {apk}")
        meta = run(tools / "aapt", "dump", "badging", apk)
        for field in ("name='com.jichanglianmeng.app'", f"versionCode='{number}'",
                      f"versionName='{version}'", f"native-code: '{abi}'"):
            require(field in meta, f"{apk}: missing {field}")
        require("application-debuggable" not in meta, f"Debuggable APK: {apk}")
        manifest = run(tools / "aapt", "dump", "xmltree", apk, "AndroidManifest.xml")
        require("android.permission.REQUEST_INSTALL_PACKAGES" in manifest and
                "com.jichanglianmeng.app.updates" in manifest, f"{apk}: missing APK updater")
        for marker, field in (("E: application ", "allowBackup"),
                              ("com.jichanglianmeng.app.TempActivity", "exported"),
                              ("firebase_crashlytics_collection_enabled", "value")):
            attributes = manifest.partition(marker)[2].split("E: ", 1)[0]
            require(re.search(rf"android:{field}\(.*?\)=\(type 0x12\)0x0\b", attributes),
                    f"{apk}: expected {marker} {field}=false")
        run(tools / "zipalign", "-c", "-P", "16", "4", apk)
        check_native(apk, "", [abi])
        print(f"Verified {apk.name}", flush=True)

    bundle = args.directory / f"{prefix}.aab"
    verification = run("jarsigner", "-J-Duser.language=en", "-verify", bundle)
    require("jar verified." in verification and "unsigned entries" not in verification,
            "Bundle signature verification failed")
    cert = run("keytool", "-J-Duser.language=en", "-printcert", "-jarfile", bundle)
    digest = re.search(r"SHA256: ([A-Fa-f0-9:]+)", cert)[1]
    require(digest.replace(":", "").lower() == expected, "Bundle signer mismatch")
    with ZipFile(bundle) as archive:
        manifest = archive.read("base/manifest/AndroidManifest.xml")
        require(b"android.permission.REQUEST_INSTALL_PACKAGES" not in manifest and
                b"com.jichanglianmeng.app.updates" not in manifest, "APK updater in Play bundle")
    check_native(bundle, "base/", ABIS)
    print(f"Verified {bundle.name}")


if __name__ == "__main__":
    main()
