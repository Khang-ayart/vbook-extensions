#!/usr/bin/env python3
"""Đóng zip từng plugin trong plugins/ vào dist/ và sinh plugin.json (danh sách) ở thư mục gốc.
Dùng:  python3 build.py
Thêm plugin mới: tạo plugins/<ten>/ gồm plugin.json, icon.png, src/*.js rồi chạy lại."""
import json, os, zipfile

root = os.path.dirname(os.path.abspath(__file__))
cfg = json.load(open(os.path.join(root, "config.json"), encoding="utf-8"))
raw = "https://raw.githubusercontent.com/%s/%s/%s" % (cfg["github_user"], cfg["github_repo"], cfg["branch"])
os.makedirs(os.path.join(root, "dist"), exist_ok=True)

data = []
for name in sorted(os.listdir(os.path.join(root, "plugins"))):
    pdir = os.path.join(root, "plugins", name)
    pj = os.path.join(pdir, "plugin.json")
    if not os.path.isfile(pj):
        continue
    pdata = json.load(open(pj, encoding="utf-8"))
    meta = pdata["metadata"]
    # Kiem tra file script khai bao trong plugin.json co du trong src/ truoc khi nen
    srcdir = os.path.join(pdir, "src")
    for key, fname in pdata.get("script", {}).items():
        assert os.path.isfile(os.path.join(srcdir, fname)), "%s: script '%s' -> thieu src/%s" % (name, key, fname)
    zpath = os.path.join(root, "dist", name + ".zip")
    with zipfile.ZipFile(zpath, "w", zipfile.ZIP_DEFLATED) as z:
        z.write(pj, "plugin.json")
        icon = os.path.join(pdir, "icon.png")
        if os.path.isfile(icon):
            z.write(icon, "icon.png")
        src = os.path.join(pdir, "src")
        for f in sorted(os.listdir(src)):
            z.write(os.path.join(src, f), "src/" + f)
    entry = dict(meta)
    entry["path"] = "%s/dist/%s.zip" % (raw, name)
    entry["icon"] = "%s/plugins/%s/icon.png" % (raw, name)
    data.append(entry)
    print("OK", name, "v%s" % meta.get("version"))

out = {"metadata": {"author": cfg["author"], "description": cfg["description"]}, "data": data}
json.dump(out, open(os.path.join(root, "plugin.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=2)
print("Đã ghi plugin.json với", len(data), "plugin")
