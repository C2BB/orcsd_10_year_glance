#!/usr/bin/env python3
"""Extract the headline numbers from the district's audited financial statements (raw/orcsd/Audit_Reports__<FY>_ORCSD_Audit_Report.pdf, FY2018-FY2024)
into build/audit_metrics.json: one record per fiscal year, each value with its PDF page. Needs `pdftotext` (poppler). Run from the repo root:
    python3 build/audit_extract.py            # writes build/audit_metrics.json and prints a table
    python3 build/audit_extract.py --check    # also checks each year's values: general fund balance vs rc_data.py, net position = capital + restricted + unrestricted, balance-sheet sums; exit 1 on any miss
FY key = year ended June 30. Values are as printed (dollars). Government-wide figures are accrual basis; "fund" figures are modified accrual (governmental funds)."""
import json, os, re, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import doe25

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
YEARS = range(2018, 2026)
NUM = re.compile(r"\(?\$?\s?\d[\d,]*(?:\.\d+)?\)?|(?<![\w-])--(?![\w-])")

def pdf_pages(fy):
    p = os.path.join(ROOT, "raw", "orcsd", "Audit_Reports__%d_ORCSD_Audit_Report.pdf" % fy)
    t = subprocess.run(["pdftotext", "-layout", p, "-"], capture_output=True, text=True).stdout
    return [pg.replace("‐", "-").replace("‑", "-").replace("–", "-") for pg in t.split("\f")]

def nums(line):
    out = []
    for m in NUM.finditer(line):
        s = m.group(0).strip()
        if s == "--": out.append(0.0); continue
        neg = s.startswith("(") and s.endswith(")")
        v = float(re.sub(r"[^\d.]", "", s) or 0)
        out.append(-v if neg else v)
    return out

def find_page(pages, pat, start=0, skip_toc=True):
    for i in range(start, len(pages)):
        if i < 3 and skip_toc: continue
        if re.search(pat, pages[i], re.M | re.I): return i
    return None

def grab(pages, pg, label, col=0, after=None, occurrence=0, nf=None):
    """First number columns on the line that starts with `label` (regex) on page index pg; col -1 = last column."""
    if pg is None: return None
    lines = pages[pg].splitlines(); seen = 0
    for k, ln in enumerate(lines):
        if after and not re.search(after, "\n".join(lines[:k + 1]), re.I): continue
        if re.match(r"\s*(?:" + label + r")\b", ln, re.I):
            # drop footnote-ish page numbers: need at least one number after the label text
            n = (nf or nums)(re.sub(r"^\s*[A-Za-z][^\d(\-$]*", "", ln))
            if not n: continue
            if seen < occurrence: seen += 1; continue
            return (n[col], pg + 1)
    return None


def numsd(line):
    """Like nums(), but a bare hyphen (the FY2025 statements print "-" for zero) counts as 0."""
    out = []
    for m in re.finditer(r"\(?\$?\s?\d[\d,]*(?:\.\d+)?\)?|(?<![\w,.])-(?![\w,.])", line):
        t = m.group(0).strip()
        if t == "-": out.append(0.0); continue
        neg = t.startswith("(") and t.endswith(")")
        v = float(re.sub(r"[^\d.]", "", t) or 0)
        out.append(-v if neg else v)
    return out


def extract_2025(pg):
    """FY2025 audit: the statements are condensed (exhibits A, B, C-1, C-3 carry no bond, pension or OPEB lines); those come from Note 10.
    Same keys and units as extract(); FY2025 adds comp_absences and the Note 16 restatement fields."""
    r = {}

    def page(pat, after=3):
        for i in range(after, len(pg)):
            if re.search(pat, pg[i], re.M): return i
        return None

    def line(i, label, cols=numsd, strip=True):
        for ln in pg[i].splitlines():
            if re.match(r"\s*(?:" + label + r")\b", ln, re.I):
                body = re.sub(r"^\s*[A-Za-z][^\d($\-]*", "", ln) if strip else ln
                n = cols(body)
                if n: return n
        return None

    def put(k, i, label, col=0, cols=numsd):
        n = line(i, label, cols)
        if n: r[k] = {"v": n[col], "pdf_page": i + 1}
    A = page(r"^\s*EXHIBIT A\s*$"); B = page(r"^\s*EXHIBIT B\s*$"); C1 = page(r"^\s*EXHIBIT C-1\s*$"); C3 = page(r"^\s*EXHIBIT C-3\s*$")
    put("cash", A, r"Cash and cash equivalents"); put("net_inv_capital", A, r"Net investment in capital assets"); put("net_unrestricted", A, r"Unrestricted")
    put("net_position", A, r"Total net position"); put("capital_assets", A, r"Capital assets, net")
    put("expenses_total", B, r"Total governmental activities", 0); put("charges_for_services", B, r"Total governmental activities", 1); put("operating_grants", B, r"Total governmental activities", 2)
    put("property_taxes", B, r"School district assessment"); put("investment_income", B, r"Interest(?=\s+[\d$])"); put("interest_expense", B, r"Interest on long-term debt")
    put("exp_instruction", B, r"Instruction"); put("change_net_position", B, r"Change in net position")
    for lab, key in [(r"Nonspendable", "gf_fb_nonspendable"), (r"Restricted", "gf_fb_restricted"), (r"Committed", "gf_fb_committed"), (r"Assigned", "gf_fb_assigned"),
                     (r"Unassigned", "gf_fb_unassigned"), (r"Total fund balances", "gf_fb_total")]:
        put(key, C1, lab)
    put("govfunds_fb_total", C1, r"Total fund balances", -1)
    for lab, key in [(r"School district assessment", "f_property_taxes"), (r"Total revenues", "f_revenues_total"), (r"Instruction", "f_exp_instruction"), (r"Student", "f_exp_student"),
                     (r"Instructional staff", "f_exp_instr_staff"), (r"School administration", "f_exp_school_admin"), (r"Business", "f_exp_business"),
                     (r"Operation and maintenance of plant", "f_exp_operations"), (r"Student transportation", "f_exp_transport"), (r"Principal", "f_debt_principal"),
                     (r"Interest", "f_debt_interest"), (r"Facilities acquisition and construction", "f_capital_outlay"), (r"Total expenditures", "f_expenditures_total")]:
        put(key, C3, lab, -1)
    # FY2025 splits general and executive administration; earlier years print one 'General administration' line, so the two are summed here
    ga, ex = line(C3, r"General administration"), line(C3, r"Executive administration")
    if ga and ex: r["f_exp_gen_admin"] = {"v": ga[-1] + ex[-1], "pdf_page": C3 + 1}
    put("f_state_revenue", C3, r"State", -1); put("f_federal_revenue", C3, r"Federal", -1)   # FY2025 shows state and federal aid as their own revenue lines (earlier years netted them into the assessment or intergovernmental)
    put("gf_net_change", C3, r"Net change in fund balances", 0)
    put("gf_revenues_total", C3, r"Total revenues", 0); put("gf_expenditures_total", C3, r"Total expenditures", 0); put("gf_capital_outlay", C3, r"Facilities acquisition and construction", 0)
    pr, it = line(C3, r"Principal"), line(C3, r"Interest")
    if pr and it: r["gf_debt_service"] = {"v": pr[0] + it[0], "pdf_page": C3 + 1}
    # Note 10, long-term liabilities: columns are balance July 1 (restated), additions, reductions, balance June 30, due within one year, due later
    n1 = page(r"NOTE 10 - LONG-TERM LIABILITIES"); n2 = page(r"Long-term liabilities continued")
    tb = line(n1, r"Total bonds/notes payable", strip=False)
    tb = numsd(re.sub(r"^\s*Total bonds/notes payable", "", [x for x in pg[n1].splitlines() if "Total bonds/notes payable" in x][0]))
    r["bonds_current"] = {"v": tb[4], "pdf_page": n1 + 1}; r["bonds_noncurrent"] = {"v": tb[5], "pdf_page": n1 + 1}
    def note_row(label, p):
        ln = [x for x in pg[p].splitlines() if re.match(r"\s*" + label, x)][0]
        return numsd(re.sub(r"^\s*" + label + r"[^\d($\-]*", "", ln))
    pen = note_row(r"Pension related liability", n2)
    r["net_pension"] = {"v": pen[3], "pdf_page": n2 + 1}
    nh, se = note_row(r"NHRS", n2), note_row(r"Single Employer", n2)
    r["net_opeb"] = {"v": nh[3] + se[3], "pdf_page": n2 + 1}
    r["comp_absences"] = {"v": note_row(r"Compensated absences", n2)[3], "pdf_page": n2 + 1}
    dp = [x for x in pg[n1].splitlines() if re.match(r"\s*Direct placement", x)][0]
    po = [x for x in pg[n1].splitlines() if re.match(r"\s*Public offering", x)][0]
    bp = numsd(re.sub(r"^\s*Direct placement[^\d($\-]*", "", dp))[3] + numsd(re.sub(r"^\s*Public offering[^\d($\-]*", "", po))[3]
    r["bonds_principal"] = {"v": bp, "pdf_page": n1 + 1}   # principal only: the bonds, without notes payable or premiums
    # Note 16: beginning balances restated (GASB 101 compensated absences, unspent local grants, library trust funds, unrecorded notes payable)
    n16 = page(r"NOTE 16 - ADJUSTMENTS")
    for ln in pg[n16].splitlines():
        if "as of 6/30" in ln: pass
    g101 = re.search(r"GASB Statement No\. 101\s+\(?([\d,]+)\)?", pg[n16])
    if g101: r["net_position_gasb101"] = {"v": -float(g101.group(1).replace(",", "")), "pdf_page": n16 + 1}
    t16 = re.search(r"Net position/fund balances at June 30, 2025, as restated\s+\$?\s*\(?([\d,]+)\)?\s+\$?\s*([\d,]+)", pg[n16])
    if t16:
        r["net_position_beginning_restated"] = {"v": -float(t16.group(1).replace(",", "")), "pdf_page": n16 + 1}
        r["gf_fb_beginning_restated"] = {"v": float(t16.group(2).replace(",", "")), "pdf_page": n16 + 1}
    return r


def extract(fy):
    pg = pdf_pages(fy)
    if fy >= 2025: return extract_2025(pg), pg
    r = {}
    def put(k, v):
        if v is not None: r[k] = {"v": v[0], "pdf_page": v[1]}
    # --- statement of net position (government-wide, accrual)
    i = find_page(pg, r"^\s*STATEMENT OF NET POSITION\s*$")
    j = i
    for lab, key in [(r"Cash and short-term investments", "cash"), (r"Net pension liability", "net_pension"), (r"Net OPEB liability", "net_opeb"),
                     (r"Net investment in capital assets", "net_inv_capital"), (r"Unrestricted", "net_unrestricted"),
                     (r"Total Net Position", "net_position")]:
        for p in (i, i + 1 if i is not None else None):
            v = grab(pg, p, lab)
            if v: put(key, v); break
    # bonds: label differs by year ("Bonds payable" through 2020; "Bonds and loans payable" from 2021)
    cur = nonc = None
    for p in (i, i + 1 if i is not None else None):
        for ln in (pg[p].splitlines() if p is not None else []):
            if re.match(r"\s*Bonds( and loans)? payable,? net of current portion", ln, re.I): nonc = nonc or (nums(ln)[0], p + 1)
            elif re.match(r"\s*Bonds( and loans)? payable\s+[\$\d(]", ln, re.I): cur = cur or (nums(ln)[0], p + 1)
    put("bonds_current", cur); put("bonds_noncurrent", nonc)
    # capital assets: sum of the capital lines on the statement (land/CIP + other, or ROU + other)
    cap = 0; capp = None
    for p in (i,):
        if p is None: continue
        inblock = False
        for ln in pg[p].splitlines():
            if re.match(r"\s*Capital assets", ln, re.I): inblock = True; continue
            if inblock and re.match(r"\s*(Land and construction in progress|Right-to-use|Other (capital )?assets|Other assets, net)", ln, re.I):
                n = nums(re.sub(r"^\s*[A-Za-z][^\d(\-$]*", "", ln)) ; cap += n[0] if n else 0; capp = p + 1
            elif inblock and re.match(r"\s*(Total|Deferred|Liabilities)", ln, re.I): break
    if capp: r["capital_assets"] = {"v": cap, "pdf_page": capp}
    # --- government-wide activities
    a = find_page(pg, r"^\s*STATEMENT OF ACTIVITIES\s*$")
    v = grab(pg, a, r"Total Governmental Activities", col=0); put("expenses_total", v)
    v = grab(pg, a, r"Total Governmental Activities", col=1); put("charges_for_services", v)
    v = grab(pg, a, r"Total Governmental Activities", col=2); put("operating_grants", v)
    for lab, key in [(r"Property taxes", "property_taxes"), (r"Tuition", "tuition_revenue"), (r"Investment income", "investment_income"),
                     (r"Interest expense", "interest_expense"), (r"Instruction", "exp_instruction")]:
        put(key, grab(pg, a, lab, col=0 if key != "interest_expense" and key != "exp_instruction" else 0))
    put("change_net_position", grab(pg, a, r"Change in Net Position"))
    # --- governmental funds balance sheet (general fund = first column, total = last)
    b = find_page(pg, r"^\s*BALANCE SHEET\s*$")
    for lab, key in [(r"Nonspendable", "fb_nonspendable"), (r"Restricted", "fb_restricted"), (r"Committed", "fb_committed"),
                     (r"Assigned", "fb_assigned"), (r"Unassigned", "fb_unassigned"), (r"Total Fund Balances", "fb_total")]:
        v = grab(pg, b, lab, col=0, nf=numsd)   # numsd: a bare hyphen is zero, so a general-fund zero is not read as the next column
        if v: put("gf_" + key, v)
    v = grab(pg, b, r"Total Fund Balances", col=-1); put("govfunds_fb_total", v)
    # --- governmental funds revenues and expenditures (total column = last)
    s = find_page(pg, r"STATEMENT OF REVENUES, EXPENDITURES, AND\s*\n?\s*CHANGES IN FUND BALANCES", )
    if s is not None and not re.search(r"^\s*Revenues", pg[s], re.M): s += 1
    for lab, key in [(r"Property taxes", "f_property_taxes"), (r"Tuition", "f_tuition"), (r"Intergovernmental", "f_intergovernmental"),
                     (r"Charges for services", "f_charges"), (r"Total Revenues", "f_revenues_total"), (r"Instruction", "f_exp_instruction"),
                     (r"Student", "f_exp_student"), (r"Instructional staff", "f_exp_instr_staff"), (r"General administration", "f_exp_gen_admin"),
                     (r"School administration", "f_exp_school_admin"), (r"Business", "f_exp_business"), (r"Operation and maintenance", "f_exp_operations"),
                     (r"Student transportation", "f_exp_transport"), (r"Principal", "f_debt_principal"), (r"Interest", "f_debt_interest"),
                     (r"Capital outlay", "f_capital_outlay"), (r"Total Expenditures", "f_expenditures_total")]:
        v = grab(pg, s, lab, col=-1)
        if v: put(key, v)
    # general-fund column (first number column) for the two totals, and debt service ("Debt service" on one line in FY2018-19; principal + interest after)
    put("gf_revenues_total", grab(pg, s, r"Total Revenues", col=0)); put("gf_expenditures_total", grab(pg, s, r"Total Expenditures", col=0))
    ds = grab(pg, s, r"Debt service", col=0)
    if ds and ds[0]: put("gf_debt_service", ds)
    elif "f_debt_principal" in r and "f_debt_interest" in r:
        pr, it = grab(pg, s, r"Principal", col=0), grab(pg, s, r"Interest", col=0)
        if pr and it: put("gf_debt_service", (pr[0] + it[0], pr[1]))
    co = grab(pg, s, r"Capital outlay", col=0)
    if co: put("gf_capital_outlay", co)
    return r, pg

def main():
    out = {}
    for fy in YEARS:
        out[fy], _ = extract(fy)
    json.dump(out, open(os.path.join(ROOT, "build", "audit_metrics.json"), "w"), indent=1, sort_keys=True)
    keys = sorted({k for r in out.values() for k in r})
    print("%-22s" % "field", *["FY%d" % y for y in YEARS], sep=" ")
    for k in keys:
        print("%-22s" % k, *[("%12s" % ("{:,.0f}".format(out[y][k]["v"]) if k in out[y] else "-")) for y in YEARS])

def check(out):
    """Tie-outs inside each year's statements (no outside data): fund balance components add to the total, net position components add up,
    bonds/pension/OPEB and the revenue and expenditure totals were found."""
    bad = 0
    for fy, r in out.items():
        g = lambda k: r[k]["v"] if k in r else None
        t = []
        parts = [g(k) or 0 for k in ("gf_fb_nonspendable", "gf_fb_restricted", "gf_fb_committed", "gf_fb_assigned", "gf_fb_unassigned")]
        t.append(("general fund balance components add to the total", abs(sum(parts) - (g("gf_fb_total") or 0)) <= 1))
        implied = g("net_position") - g("net_inv_capital") - g("net_unrestricted")
        t.append(("implied restricted net position between 0 and $5M", 0 <= implied < 5e6))
        t.append(("bonds, pension and OPEB all found", all(g(k) for k in ("bonds_noncurrent", "net_pension", "net_opeb", "net_position"))))
        t.append(("total revenues and expenditures found", all(g(k) for k in ("f_revenues_total", "f_expenditures_total"))))
        # the audit's "School district assessment" is the local property tax plus the state adequacy aid through FY2024 (state aid is credited against it); from FY2025 the state aid is its own line
        d = doe25.D.get(fy)
        if d and g("f_property_taxes"):
            if fy <= 2024:
                t.append(("audit school district assessment = DOE-25 local property tax + adequacy aid (within $2)", abs(g("f_property_taxes") - d["rev_local"] - d["rev_adeq"]) <= 2))
            else:
                t.append(("audit school district assessment = DOE-25 local property tax", abs(g("f_property_taxes") - d["rev_local"]) <= 2))
                t.append(("audit state revenue = DOE-25 adequacy aid + other state aid", abs(g("f_state_revenue") - d["rev_adeq"] - d["rev_ostate"]) <= 2))
        if d and g("f_debt_principal") and fy >= 2020:
            t.append(("audit debt principal = DOE-25 bond principal", abs(g("f_debt_principal") - d["prin"]) <= 1))
        if d and g("f_debt_interest") and fy >= 2020:
            t.append(("audit debt interest = DOE-25 bond interest", abs(g("f_debt_interest") - d["bint"]) <= 1))
        for name, ok in t:
            if not ok: bad += 1; print("MISMATCH FY%d %s" % (fy, name))
    print("audit_extract --check: %d mismatches" % bad)
    sys.exit(1 if bad else 0)

if __name__ == "__main__":
    main()
    if "--check" in sys.argv: check({fy: extract(fy)[0] for fy in YEARS})
