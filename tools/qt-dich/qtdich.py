#!/usr/bin/env python3
"""QT Dich CLI: python3 qtdich.py "文本" [ngon_ngu_dich=vi] [ngon_ngu_nguon=auto]"""
import sys, json, urllib.parse, urllib.request

def translate(text, tl="vi", sl="auto"):
    out, cur = [], ""
    for line in text.split("\n"):
        if len(cur) + len(line) > 1500 and cur:
            out.append(cur); cur = ""
        cur += line + "\n"
    if cur: out.append(cur)
    res = ""
    for c in out:
        u = ("https://translate.googleapis.com/translate_a/single?client=gtx&dt=t&sl=%s&tl=%s&q=%s"
             % (sl, tl, urllib.parse.quote(c)))
        with urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=20) as r:
            res += "".join(x[0] or "" for x in json.load(r)[0])
    return res.strip()

if __name__ == "__main__":
    if len(sys.argv) < 2: sys.exit(__doc__)
    print(translate(sys.argv[1], *(sys.argv[2:4] if len(sys.argv) > 2 else [])))
