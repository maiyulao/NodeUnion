#!/usr/bin/env python3
"""Check actual Git objects, including history and tags. Do not log matched data."""
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys

os.environ["GIT_NO_REPLACE_OBJECTS"] = "1"
NAME = "NodeUnion"
EMAIL = "git@nodeunion.invalid"
IDENTITIES = {
    f"{NAME} <{EMAIL}>".encode(),
    b"github-actions[bot] <41898282+github-actions[bot]@users.noreply.github.com>",
}
PRIVATE = re.compile(
    rb"(?i)(?:^|/)(?:google-services\.json|GoogleService-Info\.plist|firebase\.json|"
    rb"firebase_options\.dart|admob-app-id\.txt|brand\.plain\.json|env\.json|"
    rb"key\.properties|\.env(?:\.(?!example$).*?)?|[^/]*\.(?:pfx|p12|jks|keystore))$"
)
LEAK = re.compile(
    rb"(?i)@(?:gmail|googlemail|outlook|hotmail|icloud|yahoo|protonmail|qq|foxmail|163|126|jichanglianmeng)\.(?:com|app)\b"
    rb"|(?:/Users/|/home/|[A-Z]:\\Users\\)(?!demo/)[a-z0-9_.-]+[/\\]"
    rb"|-----BEGIN (?:\w+ )?PRIVATE KEY-----|AIza[\w-]{35}"
    rb"|ca-app-pub-(?!3940256099942544)\d{16}|gh[pousr]_[a-z0-9]{36,}"
)
# Exact, reviewed upstream docs, copyright notices and test fixtures only.
# Any edit creates a new blob and requires another review.
REVIEWED = set(b"""
0365f6369236b4d50af0048ce4fd51936301c30d
31dd8b1a06f038808cab65877760c3d4ac9db07b
407cbb0f8f7c0d67c11786f3842fb75597c25650
46e9d56a86b70ea7be668aa4a19fe861988816e0
51bc64fdc44cda583d8e9a57532ae68b9acf0ed1
531319b37d12a8da6d81f9cd3add7aeea0d76ecb
6113f9138c05d53f9ccc422c2d3f1043d86db20f
72783b600462feb03fb48274990218ae0b73d9f0
928d96ae15f1cdb5870c45e89a50c14fecaf2634
bb939ea854e3eb7a9fe7a657d5d797862c3b35c0
be5ec587d9de29954537624fb02e4de64dc21ffd
cae34631f98022afb6fcb81283b44b017d5ab3fb
dbe9a3db3e057589524a3674659398260577a5d0
dd339b1f01286b108fea50bd49c5033a178f42c5
e783d9c2f320112614b297437ed0ff47885cdf9a
eca09614a65229864dbfc505e526b4c0bf15f6b9
eea05ab7863ffad9fe51f7c2feab872851c284fe
fa909c87b381cf408f51f022d75daf97f04d16e2
fbcf92e9f696e7799502b39e7a93cf410a809ab4
""".split())
DIFF = ["--raw", "--no-abbrev", "--no-renames", "--no-ext-diff", "--diff-filter=ACMRT", "-z"]


def git(*args, data=None):
    return subprocess.check_output(["git", *args], input=data)


def require(ok, reason):
    if not ok:
        raise SystemExit("Git privacy check failed: " + reason)


def identity(line):
    name, stamp, zone = line.rsplit(b" ", 2)
    require(name in IDENTITIES and stamp.isdigit() and zone == b"+0000",
            "use the project identity and UTC (git private-commit)")


def message(body):
    require(b"@" not in body and not LEAK.search(body),
            "remove email addresses, account mentions or local identifiers from the message")


def objects(revisions):
    commits = git("rev-list", *revisions)
    changes = git("diff-tree", "-m", "-r", "--root", "--no-commit-id", *DIFF,
                  "--stdin", data=commits)
    return commits.splitlines(), changes


def scan(commits, changes):
    fields = changes.split(b"\0")
    require(fields.pop() == b"" and len(fields) % 2 == 0, "unexpected Git diff")
    blobs = set()
    for meta, path in zip(fields[::2], fields[1::2]):
        mode, blob = meta.split()[1:4:2]
        if (path == b"plugins/flutter_distributor/examples/hello_world/env.json" and
                blob == b"85ade72d52091a9155a591f5704f1b31ada4de6b"):
            continue
        require(not PRIVATE.search(path) and not LEAK.search(path),
                "private filename in the index or history")
        if mode != b"160000" and blob not in REVIEWED:
            blobs.add(blob)
    with subprocess.Popen(["git", "cat-file", "--batch"], stdin=subprocess.PIPE,
                          stdout=subprocess.PIPE) as proc:
        try:
            for oid in [*commits, *sorted(blobs)]:
                proc.stdin.write(oid + b"\n")
                proc.stdin.flush()
                actual, kind, length = proc.stdout.readline().split()
                data = proc.stdout.read(int(length))
                require(oid == actual and proc.stdout.read(1) == b"\n", "missing Git object")
                if kind == b"commit":
                    header, _, body = data.partition(b"\n\n")
                    for key in (b"author ", b"committer "):
                        lines = [line for line in header.splitlines() if line.startswith(key)]
                        require(len(lines) == 1, "unexpected commit header")
                        identity(lines[0][len(key):])
                    require(b"\ngpgsig" not in header and b"\nmergetag " not in header,
                            "commit signature or merge tag can link accounts")
                    message(body)
                else:
                    require(kind == b"blob", "unexpected object")
                    if b"\0" not in data[:8000]:
                        require(not LEAK.search(data), "sensitive content in blob " + oid[:12].decode())
        finally:
            proc.stdin.close()
        require(proc.wait() == 0, "cannot inspect Git objects")


def check(refs):
    require(git("rev-parse", "--is-shallow-repository").strip() == b"false",
            "fetch full history before checking")
    tips = set()
    for ref in refs:
        oid = git("rev-parse", "--verify", "--end-of-options", ref).strip()
        if git("cat-file", "-t", oid).strip() == b"tag":
            header, _, body = git("cat-file", "tag", oid).partition(b"\n\n")
            require(b"\ntype commit\n" in header and b"\ntagger " in header,
                    "only direct commit tags are supported")
            identity(header.split(b"\ntagger ")[1].splitlines()[0])
            message(body)
            require(b"-----BEGIN " not in body, "tag signature can link accounts")
        tips.add(git("rev-parse", "--verify", oid + b"^{commit}").strip())
    if tips:
        scan(*objects(sorted(tips)))


def install():
    common = Path(os.fsdecode(git("rev-parse", "--git-common-dir").strip())).resolve()
    hooks = common / "nodeunion-hooks"
    existing = subprocess.run(["git", "config", "--path", "--get", "core.hooksPath"],
                              stdout=subprocess.PIPE).stdout.strip()
    active = Path(os.fsdecode(existing)).resolve() if existing else common / "hooks"
    require(active == hooks or not any(p.is_file() and not p.name.endswith(".sample")
                                       and os.access(p, os.X_OK) for p in active.glob("*")),
            "custom Git hooks already installed, integrate checks manually")
    hooks.mkdir(mode=0o700, exist_ok=True)
    shutil.copyfile(__file__, hooks / "guard.py")
    for hook in ("pre-commit", "pre-merge-commit", "pre-applypatch", "prepare-commit-msg",
                 "commit-msg", "pre-push"):
        path = hooks / hook
        path.write_text('#!/bin/sh\nexec python3 "$(dirname "$0")/guard.py" ' + hook + ' "$@"\n')
        path.chmod(0o700)
    for key, value in {"user.name": NAME, "user.email": EMAIL, "user.useConfigOnly": "true",
                       "commit.gpgSign": "false", "push.default": "simple",
                       "push.followTags": "false", "alias.private-commit": "!TZ=UTC git commit",
                       "core.hooksPath": str(hooks)}.items():
        git("config", "--local", key, value)
    print("Project identity installed. Use git private-commit to commit in UTC.")


def main(args):
    command = args[0]
    if command == "install":
        install()
    elif command == "check":
        check(args[1:] or ["HEAD"])
    elif command == "pre-push":
        refs = []
        for record in sys.stdin.buffer:
            _, oid, dest, _ = record.split()
            if oid.strip(b"0"):
                require(dest.startswith((b"refs/heads/", b"refs/tags/")) and not LEAK.search(dest),
                        "unexpected destination ref")
                refs.append(oid)
        check(refs)
    elif command == "commit-msg":
        message(git("stripspace", "-s", data=Path(args[1]).read_bytes()))
    elif command in ("pre-commit", "pre-merge-commit", "pre-applypatch", "prepare-commit-msg"):
        for field in ("GIT_AUTHOR_IDENT", "GIT_COMMITTER_IDENT"):
            identity(git("var", field).strip())
        if command != "prepare-commit-msg":
            scan([], git("diff", "--cached", *DIFF))
    else:
        raise SystemExit("Usage: git_privacy.py install | check [REF ...]")


if __name__ == "__main__":
    main(sys.argv[1:])
