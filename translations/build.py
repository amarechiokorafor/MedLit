#!/usr/bin/env python3
"""Turns the translation sheet into the files the site reads.

    python3 translations/build.py

Reads   MedLit Translations.xlsx   one tab per language. "Your fix" wins over
                                   the draft when a checker has filled it in.
        extra.csv                  short lines the sheet does not have yet.
        links.json                 which words in a sentence are a link or bold.
Writes  lang/es.json and so on: the English line, then its translation.

To add a language: add its tab to the sheet, its column to extra.csv, one line
to TABS below, and one line to LANGS at the top of lang.js.
"""
import csv, json, re, sys, zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

HERE = Path(__file__).resolve().parent
TABS = {"Spanish": "es", "Vietnamese": "vi", "Turkish": "tr", "Persian": "fa"}
S = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
R = "{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id"


def key(s):
    """The same tidying as key() in lang.js. Keep the two alike."""
    for a, b in (("\u00a0", " "), ("\u2011", "-"), ("\u2013", "-"), ("’", "'"), ("‘", "'"), ("“", '"'), ("”", '"')):
        s = s.replace(a, b)
    return re.sub(r"\s+", " ", s).strip()


def sheets(path):
    z = zipfile.ZipFile(path)
    shared = []
    if "xl/sharedStrings.xml" in z.namelist():
        shared = ["".join(t.text or "" for t in si.iter(S + "t"))
                  for si in ET.fromstring(z.read("xl/sharedStrings.xml"))]
    where = {r.get("Id"): r.get("Target") for r in ET.fromstring(z.read("xl/_rels/workbook.xml.rels"))}
    for sheet in ET.fromstring(z.read("xl/workbook.xml")).iter(S + "sheet"):
        target = where[sheet.get(R)].lstrip("/")
        target = target if target.startswith("xl/") else "xl/" + target
        rows = []
        for row in ET.fromstring(z.read(target)).iter(S + "row"):
            cells = {}
            for c in row.iter(S + "c"):
                v = c.find(S + "v")
                if c.get("t") == "s":
                    text = shared[int(v.text)]
                elif c.get("t") == "inlineStr":
                    text = "".join(t.text or "" for t in c.iter(S + "t"))
                else:
                    text = v.text if v is not None else ""
                cells[re.match("[A-Z]+", c.get("r")).group()] = text or ""
            rows.append(cells)
        yield sheet.get("name"), rows


def main():
    problems = []
    links = json.loads((HERE / "links.json").read_text(encoding="utf-8"))
    extra = list(csv.DictReader((HERE / "extra.csv").open(encoding="utf-8")))
    out = HERE.parent / "lang"
    out.mkdir(exist_ok=True)
    for name, rows in sheets(HERE / "MedLit Translations.xlsx"):
        code = TABS.get(name)
        if not code:
            continue
        words = {}
        # The sheet comes second, so it wins once it has a line.
        pairs = [(r["English"], r[code]) for r in extra]
        for r in rows[1:]:
            if "recording" in r.get("A", ""):
                continue    # what the recordings say, for checkers only
            english = re.sub(r"^\(Only shows[^)]*\)\s*", "", r.get("B", ""))
            theirs = r.get("E", "").strip() or r.get("C", "")
            if "{/a}" in english:   # the sheet's own way to mark a link
                english = re.sub(r"\{/?a\}", "", english)
                theirs = theirs.replace("{a}", "{0}").replace("{/a}", "{/0}")
            pairs.append((english, theirs))
        for english, theirs in pairs:
            if not english.strip():
                continue
            if not theirs.strip():
                problems.append("%s: nothing for %r" % (name, english[:60]))
                continue
            # Every {blank} has to survive the translation.
            if sorted(re.findall(r"\{[a-z]\}", english)) != sorted(re.findall(r"\{[a-z]\}", theirs)):
                problems.append("%s: the {blanks} differ in %r" % (name, english[:60]))
            words[key(english)] = theirs.strip()
        for english, parts in links.items():
            if english.startswith("_"):
                continue
            text, at, done = words.get(key(english), ""), 0, ""
            for i, part in enumerate(parts[code]):
                n = text.find(part, at)
                if n < 0:
                    problems.append("%s: %r is no longer in its sentence. Fix links.json." % (name, part))
                    break
                done += text[at:n] + "{%d}%s{/%d}" % (i, part, i)
                at = n + len(part)
            else:
                words[key(english)] = done + text[at:]
        (out / (code + ".json")).write_text(
            json.dumps(words, ensure_ascii=False, indent=0, sort_keys=True) + "\n", encoding="utf-8")
        print("%s: %d lines" % (code, len(words)))
    for p in problems:
        print("  - " + p)
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
