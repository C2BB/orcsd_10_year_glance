#!/usr/bin/env python3
"""Check the tax year 2026 (school year 2026-27, page key 2027) local education and total tax rates for Durham, Lee and Madbury
that make_data.py puts on the page against the DRA 'Completed Public Tax Rates 2026' PDF mirrored in raw/nh-dra/.
The DRA re-issues this PDF as towns are certified (Lee was added on 2026-11-24), so re-mirror it and rerun this check when it changes.
Run from the repo root (needs pdftotext from poppler or pypdf):  python3 build/verify_dra_2026.py ; exit 1 on any difference."""
import os, re, shutil, subprocess, sys

PDF = os.path.join("raw", "nh-dra", "documents__2026-municipal-tax-rates.pdf")
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from towns_data import STATE_RATE
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "make_data.py")).read()
loc = eval(re.search(r"tax_loc\[2027\]=(\(.*?\));", src).group(1))
tot = eval(re.search(r"tax_tot\[2027\]=(\(.*?\))\s", src).group(1))
st = STATE_RATE[2027]

if shutil.which("pdftotext"):
    text = subprocess.run(["pdftotext", "-layout", PDF, "-"], capture_output=True, text=True).stdout
else:
    from pypdf import PdfReader
    text = "\n".join(p.extract_text() or "" for p in PdfReader(PDF).pages)

bad = 0
for i, town in enumerate(("Durham", "Lee", "Madbury")):
    m = re.search(r"^\s*%s\s+\d\d/\d\d/\d\d\s+(.*)$" % town, text, re.M)
    if not m:
        print(town, "not in the sheet; page shows", loc[i], tot[i]); bad += loc[i] is not None; continue
    money = [float(x.replace(",", "")) for x in re.findall(r"\$([\d,]+\.\d\d)", m.group(1))]
    # dollar amounts with cents: municipal, county, state ed, local ed, total rate (valuations and the commitment have no cents)
    got_st, got_loc, got_tot = money[-3], money[-2], money[-1]
    ok = (round(got_st, 2), round(got_loc, 2), round(got_tot, 2)) == (st[i], loc[i], tot[i])
    print(town, "sheet state %.2f local %.2f total %.2f; page %s %s %s" % (got_st, got_loc, got_tot, st[i], loc[i], tot[i]), "OK" if ok else "MISMATCH")
    bad += 0 if ok else 1
sys.exit(1 if bad else 0)
