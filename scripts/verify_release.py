"""Check release metadata and packaged assets without running Android or calling an API."""
import hashlib
import json
import re
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def text(name):
    return (ROOT / name).read_text(encoding="utf-8")


def verify():
    version = re.search(r"versionName '([\d.]+)'", text("android/app/build.gradle"))[1]
    apk = ROOT / f"download/Alun-{version}.apk"
    sha = hashlib.sha256(apk.read_bytes()).hexdigest()
    for path in ("README.md", "download/index.html"):
        content = text(path)
        assert apk.name in content and sha in content.lower(), path
    assert f"{apk.stat().st_size:,}".replace(",", ".") in text("download/index.html")
    assert f"{apk.stat().st_size:,}" in text("download/landing.js")
    with zipfile.ZipFile(apk) as package:
        assert package.testzip() is None
        for name in ("index.html", "app.js", "qr-codec.js", "profile.js", "cloud.js", "auth-client.js", "config.js", "catalog.json"):
            assert package.read("assets/public/" + name).decode().splitlines() == text(name).splitlines(), name
        # Match the WebView compatibility transform in android/app/build.gradle.
        css = text("style.css").replace("dvh", "vh").replace("mask-image:", "-webkit-mask-image:")
        light, dark = [], []

        def color(match):
            token = f"--alun-color-{len(light)}"
            light.append(token + ":" + match[1])
            dark.append(token + ":" + match[2])
            return f"var({token})"

        css = re.sub(r"light-dark\((#[a-fA-F0-9]+),(#[a-fA-F0-9]+|var\(--acc\))\)", color, css)
        css += "\n:root{" + ";".join(dark) + "}\n:root[data-theme=light]{" + ";".join(light) + "}\n"
        assert package.read("assets/public/style.css").decode().splitlines() == css.splitlines()
    songs = json.loads(text("app.js").split("const originals=", 1)[1].split(";", 1)[0])
    android = text("android/app/src/main/java/id/alun/player/OfflineMusic.kt")
    assert len(set(t["vid"] for t in songs)) == len(songs)
    for song in songs:
        data = (ROOT / "audio" / song["file"]).read_bytes()
        assert len(data) == song["size"]
        assert hashlib.sha256(data).hexdigest() == song["hash"]
        assert all(str(song[k]) in android for k in ("vid", "file", "size", "hash"))
        assert (ROOT / "art" / (song["art"] + ".jpg")).is_file()
    for page in ("index.html", "profile.js"):
        for asset in re.findall(r"[a-z]+\.(?:js|css)\?v=\d+", text(page)):
            assert "/" + asset in text("sw.js"), asset
    print(f"{apk.name} | {len(songs)} recordings | SHA-256 {sha}")


if __name__ == "__main__":
    verify()
