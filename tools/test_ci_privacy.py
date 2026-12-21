import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

GUARD = Path(__file__).with_name("git_privacy.py").resolve()


class PrivacyTest(unittest.TestCase):
    def setUp(self):
        self.path = Path(self.enterContext(tempfile.TemporaryDirectory()))
        self.env = {k: v for k, v in os.environ.items() if not k.startswith("GIT_")}
        self.env.update(GIT_CONFIG_NOSYSTEM="1", GIT_CONFIG_GLOBAL=os.devnull, TZ="UTC")
        self.execute("git", "init", "-q")
        self.execute(sys.executable, GUARD, "install")
        self.execute("git", "private-commit", "--allow-empty", "-m", "Initial public version")
        self.execute("git", "init", "--bare", "-q", "target.git")

    def execute(self, *args, reject=False, **extra):
        p = subprocess.run(args, env={**self.env, **extra}, cwd=self.path,
                           text=True, capture_output=True)
        if reject:
            self.assertNotEqual(p.returncode, 0)
            self.assertIn("Git privacy check failed", p.stderr)
        else:
            self.assertEqual(p.returncode, 0, p.stderr)
        return p.stdout.strip()

    def add(self, filename, text):
        (self.path / filename).write_text(text)
        self.execute("git", "add", filename)

    def test_good_push_and_utc(self):
        self.add("guide", "Public build notes")
        self.execute("git", "private-commit", "-m", "Add notes", TZ="Asia/Tokyo")
        self.execute("git", "tag", "v1")
        self.execute("git", "push", "target.git", "HEAD:main", "v1")

    def test_identity_and_message(self):
        for key in ("GIT_AUTHOR_EMAIL", "GIT_COMMITTER_NAME"):
            self.execute("git", "commit", "--allow-empty", "-m", "Change",
                         reject=True, **{key: "personal@example.com"})
        self.execute("git", "commit", "--allow-empty", "-m", "By someone@example.com", reject=True)
        self.execute("git", "commit", "--allow-empty", "-m", "Change", TZ="Asia/Tokyo", reject=True)
        self.execute("git", "commit", "--allow-empty", "--no-verify", "-m", "Change",
                     GIT_AUTHOR_NAME="Personal", reject=True)

    def test_staged_content_and_private_files(self):
        self.add("guide", "user@" + "gmail.com")
        self.execute("git", "private-commit", "-m", "Add notes", reject=True)
        self.add("guide", "Safe placeholder")
        self.add("google-services.json", "{}")
        self.execute("git", "private-commit", "-m", "Add settings", reject=True)

    def test_entire_history_and_tag(self):
        self.execute("git", "-c", "core.hooksPath=/dev/null", "commit", "--allow-empty",
                     "-m", "Old snapshot", GIT_AUTHOR_NAME="Other account")
        self.execute("git", "private-commit", "--allow-empty", "-m", "Clean tip")
        self.execute("git", "push", "target.git", "HEAD:main", reject=True)
        self.execute("git", "tag", "-a", "v0", "HEAD~2", "-m", "Old tag",
                     GIT_COMMITTER_EMAIL="personal@example.org")
        self.execute("git", "push", "target.git", "v0", reject=True)
