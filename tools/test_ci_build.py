import base64
import contextlib
import io
import json
import os
from pathlib import Path
import plistlib
import tempfile
import unittest
from unittest.mock import patch
from zipfile import ZipFile

import ci_build as ci


class BuildTest(unittest.TestCase):
    def setUp(self):
        folder = self.enterContext(tempfile.TemporaryDirectory())
        self.enterContext(contextlib.chdir(folder))
        self.enterContext(patch.dict(os.environ, {}, clear=True))
        Path("pubspec.yaml").write_text("version: 2.1.0+5\n")

    def targets(self):
        with contextlib.redirect_stdout(io.StringIO()) as output:
            ci.plan()
        lines = output.getvalue().splitlines()
        self.assertEqual(lines[0], "version=2.1.0")
        return [row["platform"] for row in json.loads(lines[1].split("=", 1)[1])["include"]]

    def test_matrix(self):
        self.assertEqual(self.targets(), ["android", "windows", "macos", "linux"])
        os.environ.update(PLATFORM="windows", GITHUB_REF="refs/tags/v2.1.0")
        self.assertEqual(self.targets(), ["windows"])
        os.environ["PLATFORM"] = "ios"
        self.assertRaises(SystemExit, ci.plan)

    def test_version_mismatch(self):
        os.environ["GITHUB_REF"] = "refs/tags/v2.1.1"
        self.assertRaises(SystemExit, ci.plan)

    def test_config(self):
        ci.configure()
        config = json.loads(Path("env.json").read_text())
        self.assertEqual(config, {"APP_ENV": "stable", "BRAND_CONFIG_URLS": "", "BRAND_CONFIG_KEY": ""})
        self.assertRaises(FileExistsError, ci.configure)

    def test_brand_pair(self):
        os.environ["BRAND_CONFIG_URLS"] = "https://example.com/a"
        self.assertRaises(SystemExit, ci.configure)
        os.environ["BRAND_CONFIG_KEY"] = "g" * 64
        self.assertRaises(SystemExit, ci.configure)
        os.environ["BRAND_CONFIG_KEY"] = "a" * 64
        ci.configure()
        self.assertEqual(json.loads(Path("env.json").read_text())["BRAND_CONFIG_KEY"], "a" * 64)

    def test_service_files(self):
        Path("android/app").mkdir(parents=True)
        Path("macos/Runner").mkdir(parents=True)
        android = {"android_client_info": {"package_name": "com.jichanglianmeng.app"}}
        payload = json.dumps({"client": [{"client_info": android}]}).encode()
        plist = plistlib.dumps({"GOOGLE_APP_ID": "test"})
        self.assertRaises(SystemExit, ci.services, "android")
        os.environ.update(NU_FIREBASE_ANDROID_BASE64=base64.b64encode(payload).decode(),
                          NU_ADMOB_ANDROID_APP_ID="ca-app-pub-3940256099942544~3347511713",
                          NU_FIREBASE_MACOS_BASE64=base64.b64encode(plist).decode())
        ci.services("android")
        self.assertEqual(Path("android/app/google-services.json").read_bytes(), payload)
        self.assertEqual(Path("android/admob-app-id.txt").read_text().strip(),
                         os.environ["NU_ADMOB_ANDROID_APP_ID"])
        self.assertRaises(FileExistsError, ci.services, "android")
        ci.services("macos")
        self.assertEqual(Path("macos/Runner/GoogleService-Info.plist").read_bytes(), plist)

    def test_signing_required(self):
        self.assertRaises(SystemExit, ci.signing)
        self.assertEqual(ci.java_property(" A#\\中"), r"\u0020\u0041\u0023\u005c\u4e2d")

    def test_portable(self):
        ci.configure()
        self.assertRaises(SystemExit, ci.checksums)
        Path("dist").mkdir()
        prefix = "dist/NodeUnion-2.1.0-windows-amd64"
        Path(prefix + "-setup.exe").write_bytes(b"fixture")
        with ZipFile(prefix + ".zip", "w") as archive:
            archive.writestr("jichanglianmeng.exe", b"fixture")
        self.assertRaises(SystemExit, ci.windows)
        with ZipFile(prefix + ".zip", "a") as archive:
            archive.writestr("NodeUnionCore.exe", b"fixture")
            archive.writestr("NodeUnionHelperService.exe", b"fixture")
        ci.windows()
        ci.checksums()
        self.assertEqual(len((ci.OUTPUT / "SHA256SUMS").read_text().splitlines()), 2)
