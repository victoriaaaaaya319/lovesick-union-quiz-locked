"""把原始字型瘦身成網頁用的 woff2。

原始字型一個就 10 幾 MB，手機會載很久，所以只留：
  - 英數與常用標點
  - Big5 常用字（約 5400 字，涵蓋絕大部分繁中文字）
  - 測驗檔案裡實際出現的每一個字（就算是罕用字也會收進來）
標題字型只收測驗檔案裡出現的字（所以改了標題或行動員名字要重跑）。

用法（需要 pip install fonttools brotli）：
  python tools/make-fonts.py <內文字型.otf> <標題字型.ttf>

改了題目、出現罕用字顯示成別的字體時，重跑一次即可。
"""
import pathlib
import sys

from fontTools import subset

ROOT = pathlib.Path(__file__).resolve().parent.parent


def file_chars():
    chars = set(chr(c) for c in range(0x20, 0x7F))
    for name in ["quiz-data.js", "index.html", "app.js"]:
        chars |= set((ROOT / name).read_text(encoding="utf-8"))
    return chars


def charset():
    chars = file_chars()
    chars |= set("，。、；：？！「」『』（）《》〈〉…—～・♥✓→←⬇　")
    # Big5 常用字區（A440–C67E）
    for hi in range(0xA4, 0xC7):
        for lo in list(range(0x40, 0x7F)) + list(range(0xA1, 0xFF)):
            try:
                chars |= set(bytes([hi, lo]).decode("big5"))
            except UnicodeDecodeError:
                pass
    return "".join(sorted(c for c in chars if c.isprintable()))


def make(src, out, text):
    opts = subset.Options()
    opts.flavor = "woff2"
    opts.layout_features = ["*"]
    opts.name_IDs = ["*"]
    opts.notdef_outline = True
    font = subset.load_font(src, opts)
    sub = subset.Subsetter(opts)
    sub.populate(text=text)
    sub.subset(font)
    out.parent.mkdir(exist_ok=True)
    subset.save_font(font, str(out), opts)
    print(f"{out.relative_to(ROOT)}: {out.stat().st_size / 1024:.0f} KB")


if __name__ == "__main__":
    body_src, title_src = sys.argv[1], sys.argv[2]
    text = charset()
    print(f"收錄 {len(text)} 個字")
    make(body_src, ROOT / "fonts" / "body.woff2", text)
    # 標題字型只用在標題和行動員名字，只收檔案裡出現的字就好
    make(title_src, ROOT / "fonts" / "title.woff2",
         "".join(sorted(c for c in file_chars() if c.isprintable())))
