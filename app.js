var STORE = { years: window.__DATA.rows };
var DRAWS = {};
window.dash = {
  data: function (id) { return { status: STORE[id] ? 'ok' : 'missing', data: STORE[id] || [] }; },
  calc: function (id, o) { STORE[id] = o.fn.apply(null, o.inputs.map(function (i) { return STORE[i]; })); },
  draw: function (name, fn) {
    if (typeof fn === 'function') DRAWS[name] = fn;
    var f = DRAWS[name];
    if (f) document.querySelectorAll('[data-draw="' + name + '"]').forEach(function (el) { f(el); });
  }
};
var rsz; window.addEventListener('resize', function () { clearTimeout(rsz); rsz = setTimeout(function () { Object.keys(DRAWS).forEach(function (n) { dash.draw(n); }); }, 120); });
function derive(years) {
  const base = years[0];
  const baseBps = base.budget / base.enrollment;
  let lastEnroll = null;
  const ref = years.filter(function (x) { return x.fy === '2024-25'; })[0];
  return years.map(function (r) {
    const hasActual = r.actual_recurring != null;
    const spendVal = hasActual ? r.actual_recurring : r.budget;
    const spendBase = hasActual ? base.actual_recurring : base.budget;
    if (r.enrollment != null) lastEnroll = r.enrollment;
    const bps = r.budget / (r.enrollment != null ? r.enrollment : lastEnroll);
    const rec = r.actual_recurring;
    const hasFn = rec != null && r.fn_reg != null;
    const instr = hasFn ? r.fn_reg + r.fn_spec + r.fn_voc + r.fn_oi : null;
    const supp = hasFn ? r.fn_ss + r.fn_isup : null;
    const adm = hasFn ? r.fn_gab + r.fn_sadm + r.fn_bus : null;
    const ops = hasFn ? r.fn_plant + r.fn_trans + r.fn_bint + r.fn_food : null;
    const hasRev = r.rev_tot != null;
    const stateAid = hasRev ? r.rev_adeq + r.rev_ostate : null;
    var av = function (a) { var v = a.filter(function (x) { return x != null; }); return v.length === a.length ? v.reduce(function (p, c) { return p + c; }, 0) / v.length : null; };
    var o = {
      fy: r.fy,
      f_cpi: ref.cpi_ne / r.cpi_ne,
      f_eci: ref.eci_edu / r.eci_edu,
      spend_value: spendVal,
      spend_basis: hasActual ? 'Actual' : 'Adopted budget',
      spend_delta_pct: (spendVal / spendBase - 1) * 100,
      enrollment_delta_pct: r.enrollment != null ? (r.enrollment / base.enrollment - 1) * 100 : null,
      budget_per_student: bps,
      bps_basis: r.enrollment != null ? 'October 1 enrollment' : 'Latest enrollment on file',
      bps_delta_pct: (bps / baseBps - 1) * 100,
      cpp_delta_pct: r.nhed_cpp != null ? (r.nhed_cpp / base.nhed_cpp - 1) * 100 : null,
      ela_delta_pts: r.ela != null ? r.ela - base.ela : null,
      math_delta_pts: r.math != null ? r.math - base.math : null,
      sci_delta_pts: r.sci != null ? r.sci - base.sci : null,
      instr_amt: instr,
      supp_amt: supp,
      adm_amt: adm,
      ops_amt: ops,
      instr_share: hasFn ? instr / rec * 100 : null,
      supp_share: hasFn ? supp / rec * 100 : null,
      adm_share: hasFn ? adm / rec * 100 : null,
      ops_share: hasFn ? ops / rec * 100 : null,
      plant_share: hasFn ? r.fn_plant / rec * 100 : null,
      trans_share: hasFn ? r.fn_trans / rec * 100 : null,
      debt_share: hasFn ? r.fn_bint / rec * 100 : null,
      food_share: hasFn ? r.fn_food / rec * 100 : null,
      ben_load: r.instr_sal != null ? r.instr_ben / r.instr_sal * 100 : null,
      ben_load_delta: r.instr_sal != null ? r.instr_ben / r.instr_sal * 100 - base.instr_ben / base.instr_sal * 100 : null,
      state_aid_amt: stateAid,
      local_share: hasRev ? r.rev_local / r.rev_tot * 100 : null,
      state_share: hasRev ? stateAid / r.rev_tot * 100 : null,
      fed_share: hasRev ? r.rev_fed / r.rev_tot * 100 : null,
      other_share: hasRev ? r.rev_oth_local / r.rev_tot * 100 : null,
      spec_pps: hasFn && r.enrollment != null ? r.fn_spec / r.enrollment : null,
      spec_share: hasFn ? r.fn_spec / rec * 100 : null,
      plant_pps: hasFn && r.enrollment != null ? r.fn_plant / r.enrollment : null,
      trans_pps: hasFn && r.enrollment != null ? r.fn_trans / r.enrollment : null,
      debt_pps: hasFn && r.enrollment != null ? r.fn_bint / r.enrollment : null,
      local_pps: hasRev && r.enrollment != null ? r.rev_local / r.enrollment : null,
      state_pps: hasRev && r.enrollment != null ? stateAid / r.enrollment : null,
      adq_pct: r.adq_total != null ? r.adq_total / r.adq_cost * 100 : null,
      adq_swept_pct: r.adq_total != null ? r.adq_swept / r.adq_total * 100 : null,
      adq_extra: r.adq_total != null ? r.adq_total - r.adq_cost : null,
      cpp_vs_avg: r.nhed_cpp != null && r.cpp_state_avg != null ? (r.nhed_cpp / r.cpp_state_avg - 1) * 100 : null,
      cpp_vs_med: r.nhed_cpp != null && r.cpp_k12_med != null ? (r.nhed_cpp / r.cpp_k12_med - 1) * 100 : null,
      t_start: r.t_start, t_start_state: r.t_start_state, t_avg: r.t_avg, t_avg_state: r.t_avg_state, t_avg_file: r.t_avg_file, t_avg_fte: r.t_avg_fte, t_avg_note: r.t_avg_note,
      ratio: r.ratio, ratio_state: r.ratio_state, ratio_teachers: r.ratio_teachers, ratio_enr: r.ratio_enr,
      eq_tot: r.eq_tot, eq_dur: r.eq_dur, eq_lee: r.eq_lee, eq_mad: r.eq_mad,
      levy_tot: r.levy_tot, levy_dur: r.levy_dur, levy_lee: r.levy_lee, levy_mad: r.levy_mad,
      eq_pps: r.eq_tot != null && r.enrollment != null ? r.eq_tot / r.enrollment : null,
      eff_rate: r.eq_tot != null ? r.levy_tot / r.eq_tot * 1000 : null,
      lsh_dur: r.levy_tot != null ? r.levy_dur / r.levy_tot * 100 : null,
      lsh_lee: r.levy_tot != null ? r.levy_lee / r.levy_tot * 100 : null,
      lsh_mad: r.levy_tot != null ? r.levy_mad / r.levy_tot * 100 : null,
      vsh_dur: r.eq_tot != null ? r.eq_dur / r.eq_tot * 100 : null,
      vsh_lee: r.eq_tot != null ? r.eq_lee / r.eq_tot * 100 : null,
      vsh_mad: r.eq_tot != null ? r.eq_mad / r.eq_tot * 100 : null
    };
    ['dur', 'lee', 'mad'].forEach(function (t) {
      var sf = r.fv_dur + r.fv_lee + r.fv_mad, sa = r.adm_dur + r.adm_lee + r.adm_mad;
      o['vf_' + t] = r['fv_' + t] / sf * 100;
      o['af_' + t] = r['adm_' + t] / sa * 100;
      var has = r.levy_dur != null;
      var hasRate = r['tax_' + t] != null && r['ssr_' + t] != null && r['tt_' + t] != null;
      o['eff_' + t] = has ? r['levy_' + t] / r['eq_' + t] * 1000 : null;
      o['pps_' + t] = has ? r['levy_' + t] / r['adm_' + t] : null;
      o['crs_' + t] = has ? r['cr_' + t] / (r['levy_' + t] + r['cr_' + t]) * 100 : null;
      o['sch_' + t] = hasRate ? (r['tax_' + t] + r['ssr_' + t]) / r['tt_' + t] * 100 : null;
      o['oth_' + t] = hasRate ? r['tt_' + t] - r['tax_' + t] - r['ssr_' + t] : null;
    });
    o.cs_d = av([r.cs_mw12, r.cs_mo12, r.cs_mw34, r.cs_mo34]);
    o.cs_st = av([r.cs_st12, r.cs_st34]);
    o.sat_tot = r.sat_rw != null ? r.sat_rw + r.sat_m : null;
    o.sat_nh_tot = r.sat_rw_nh != null ? r.sat_rw_nh + r.sat_m_nh : null;
    o.sp_share = r.sp_tot != null && r.enrollment != null ? r.sp_tot / r.enrollment * 100 : null;
    o.frl_share = r.frl != null && r.enrollment != null ? r.frl / r.enrollment * 100 : null;
    o.ell_share = r.ell != null && r.enrollment != null ? r.ell / r.enrollment * 100 : null;
    o.efa_tot = r.efa_dur != null ? r.efa_dur + r.efa_lee + r.efa_mad : null;
    o.inc_ser = r.vio_inj != null ? r.vio_inj + r.vio_non + r.weap + r.drug + r.alc + r.vio_oth : null;
    o.td_adv = r.td_m != null ? r.td_m + r.td_x : null;
    o.td_adv_nh = r.td_m_nh != null ? r.td_m_nh + r.td_x_nh : null;
    o.tx_tot = av([r.tx_mw, r.tx_mo, r.tx_ms, r.tx_hs]) != null ? r.tx_mw + r.tx_mo + r.tx_ms + r.tx_hs : null;
    o.at_d = av([r.at_k, r.at_e, r.at_m, r.at_h]);
    o.at_s = av([r.at_k_nh, r.at_e_nh, r.at_m_nh, r.at_h_nh]);
    return o;
  });
}

function headline(years) {
  const base = years[0];
  const actual = years.filter(function (r) { return r.actual_recurring != null; });
  const enr = years.filter(function (r) { return r.enrollment != null && r.fy <= '2025-26'; });
  const ela = years.filter(function (r) { return r.ela != null; });
  const lastA = actual[actual.length - 1];
  const lastE = enr[enr.length - 1];
  const rc = (base.cpi_ne / lastA.cpi_ne), re = (base.eci_edu / lastA.eci_edu);
  return [{
    spend_pct: (lastA.actual_recurring / base.actual_recurring - 1) * 100,
    spend_cpi_pct: (lastA.actual_recurring / base.actual_recurring * rc - 1) * 100,
    spend_eci_pct: (lastA.actual_recurring / base.actual_recurring * re - 1) * 100,
    cpp_pct: (lastA.nhed_cpp / base.nhed_cpp - 1) * 100,
    cpp_cpi_pct: (lastA.nhed_cpp / base.nhed_cpp * rc - 1) * 100,
    cpp_eci_pct: (lastA.nhed_cpp / base.nhed_cpp * re - 1) * 100,
    enrollment_pct: (lastE.enrollment / base.enrollment - 1) * 100,
    ela_min: Math.min.apply(null, ela.map(function (r) { return r.ela; })),
    ela_max: Math.max.apply(null, ela.map(function (r) { return r.ela; })),
    state_min: Math.min.apply(null, ela.map(function (r) { return r.ela_state; })),
    state_max: Math.max.apply(null, ela.map(function (r) { return r.ela_state; }))
  }];
}

dash.calc('derived', {
  inputs: ['years'],
  fn: derive,
  title: 'Year-by-year changes',
  description: 'Spending basis, changes since FY 2017-18, budget per student, spending mix and revenue mix, worked out from the ten-year record.'
});
dash.calc('headline', {
  inputs: ['years'],
  fn: headline,
  title: 'Headline changes',
  description: 'Change in actual spending, cost per pupil (nominal and inflation-adjusted) and enrollment since FY 2017-18, and the range of reading proficiency.'
});

(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var sel = 9;
  var mode = 'nom';
  var MODES = { nom: { label: 'Nominal dollars', f: null }, cpi: { label: 'Northeast CPI-U', f: 'f_cpi', idx: 'cpi_ne', n: 'cpi_ne_months', nn: 12 }, eci: { label: 'education labor costs (ECI)', f: 'f_eci', idx: 'eci_edu', n: 'eci_quarters', nn: 4 } };
  var MONEY = ['rev_tuit', 'rev_tuit_lea', 'food_sales', 'food_fed', 'food_state', 'food_oth', 'food_tot', 'fin_bonds', 'fin_res', 'oloc_inv', 'oloc_rent', 'oloc_oth', 'oloc_tot', 'fp_idea', 'fp_lunch', 'fp_title', 'fp_med', 'fp_relief', 'fp_oth', 'fp_tot', 'tuit_priv', 'tuit_spub', 'tuit_voc', 'tuit_reg', 'tuit_tot', 'trans_reg', 'trans_sped', 'trans_voc', 'trans_oth', 'trans_tot', 'bond_prin', 'bond_int', 'ds_prin', 'ds_int', 'ds_tot', 'bond_p1', 'bond_p2', 'bond_p3', 'bond_p4', 'bond_p5', 'ds_n1', 'ds_n2', 'ds_n3', 'ds_n4', 'ds_n5', 'gfo_sal', 'gfo_ben', 'gfo_pur', 'gfo_sup', 'gfo_prop', 'gfo_oth', 'gfo_tot', 'gfo_sb', 'gfo_np', 'sch_mw', 'sch_mo', 'sch_ps', 'sch_ms', 'sch_hs', 'sch_od', 'sch_tot', 'pers_t_sal', 'pers_a_sal', 'pers_o_sal', 'pers_t_ben', 'pers_a_ben', 'pers_o_ben', 'pers_ao_sal', 'fe_gen_rev', 'fe_gen_exp', 'fe_gen_net', 'fe_gen_beg', 'fe_gen_end', 'fe_food_rev', 'fe_food_exp', 'fe_food_net', 'fe_food_beg', 'fe_food_end', 'fe_spr_rev', 'fe_spr_exp', 'fe_spr_net', 'fe_spr_beg', 'fe_spr_end', 'rsd_ins', 'rsd_rel', 'rsd_adm', 'rsd_leg', 'rsd_trn', 'rsd_tui', 'rsd_sub', 'rsd_tot', 'rsd_aid', 'rsd_idea', 'rsd_med', 'rsd_rev', 'rsd_net', 'fb_prep', 'fb_vote', 'fb_enc', 'fb_ret', 'fb_una', 'fb_trust', 'bd_unspent', 'bd_appr', 'bd_exp', 'dflt_gap', 'dflt', 'f10', 'f21', 'f22', 'f23', 'nhrs_npl', 'nhrs_do', 'nhrs_di', 'nhrs_exp', 'nhrs_con', 'nhrs_onl', 'nhrs_oexp', 'nhrs_ocon', 'debt_total', 'debt_bonds', 'debt_pension', 'debt_opeb', 'netpos', 'debt_int', 'instr_sal', 'instr_ben', 'actual_recurring', 'actual_total', 'construction', 'budget', 'budget_per_student', 'nhed_cpp', 'cpp_el', 'cpp_ms', 'cpp_hs', 'spend_value', 'instr_amt', 'supp_amt', 'adm_amt', 'ops_amt', 'state_aid_amt', 'fn_reg', 'fn_spec', 'fn_voc', 'fn_oi', 'fn_ss', 'fn_isup', 'fn_gab', 'fn_sadm', 'fn_bus', 'fn_plant', 'fn_trans', 'fn_bint', 'fn_food', 'rev_local', 'rev_oth_local', 'rev_adeq', 'rev_ostate', 'rev_fed', 'rev_tot', 'spec_pps', 'plant_pps', 'trans_pps', 'debt_pps', 'local_pps', 'state_pps', 'adq_cost', 'adq_swept', 'adq_total', 'adq_extra', 'adq_base', 'adq_fr', 'adq_sped', 'adq_ell', 'adq_home', 'cpp_state_avg', 'cpp_k12_med', 'pps_dur', 'pps_lee', 'pps_mad', 'bld_aid', 'sp_ent', 'sp_paid', 'sp_cost', 'cte_tt', 'efa_po', 't_start', 't_start_state', 't_avg', 't_avg_state', 'ts_ma_max', 'ts_ma_max_nh', 'ts_ba_max', 'ts_ba_max_nh', 'co_sup', 'co_sup_med', 'co_asst', 'co_asst_med', 'co_ba', 'co_ba_med', 'levy_tot', 'levy_dur', 'levy_lee', 'levy_mad', 'cr_dur', 'cr_lee', 'cr_mad', 'efa_aid'];
  var NAMES = ['fnmix', 'gfo', 'sps', 'pers', 'fres', 'nhrs', 'rsa', 'spend', 'students', 'budget', 'ela', 'cpp', 'instr', 'local', 'math', 'sci', 'ben', 'fed', 'rate', 'sgp', 'grp', 'att', 'lvl', 'spec', 'adm', 'bldg', 'pay', 'aid', 'cmp', 'staff', 'share', 'base', 'tstart', 'tavg', 'tmax', 'cpay', 'ratio', 'lvlenr', 'fb', 'debt', 'bvx', 'dflt', 'timp', 'cls', 'sat', 'coll', 'sped', 'frl', 'ell', 'efa', 'drop', 'ctc', 'tdeg', 'texp', 'attlvl', 'proj', 'app', 'eff', 'sch', 'cred', 'pps3', 'vote', 'bldaid', 'spedaid', 'trunt', 'susp', 'bully', 'viol', 'restr', 'grad', 'part', 'cslr', 'cert', 'swd', 'town', 'essa', 'incl', 'nts', 'peer', 'peeradj', 'tuit', 'trans', 'bonds', 'dsvc', 'twprof', 'rks', 'food', 'fedprog', 'othloc', 'fin'];

  var SCH = [['High school', 'hs'], ['Middle school', 'ms'], ['Mast Way', 'mw'], ['Moharimet', 'mo']];
  function schLines(r, fld, fmt) {
    var L = [];
    SCH.forEach(function (s) { var v = r['sc_' + s[1] + '_' + fld]; if (v != null) L.push([s[0], fmt(v)]); });
    return L;
  }

  function svgEl(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    var k;
    for (k in (attrs || {})) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function div(cls, text) {
    var d = document.createElement('div');
    if (cls) d.className = cls;
    if (text != null) d.textContent = text;
    return d;
  }
  function money(v) { var n = Math.round(v); return (n < 0 ? '\u2212' : '') + '$' + Math.abs(n).toLocaleString('en-US'); }
  function moneyM(v, d) { return '$' + (v / 1e6).toFixed(d == null ? 1 : d) + 'M'; }
  function num(v) { return Math.round(v).toLocaleString('en-US'); }
  function signPct(v) { return (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(1) + '%'; }
  function arrow(v) { return v > 0 ? '▲' : (v < 0 ? '▼' : '▬'); }
  function deltaPct(v) { return arrow(v) + ' ' + Math.abs(v).toFixed(1) + '%'; }

  function getData() {
    var y = dash.data('years');
    var d = dash.data('derived');
    if (y.status !== 'ok' || d.status !== 'ok' || !y.data.length || y.data.length !== d.data.length) return null;
    var out = y.data.map(function (r, i) { return Object.assign({}, r, d.data[i]); });
    if (mode !== 'nom') {
      var M = MODES[mode];
      out.forEach(function (r) {
        var f = r[M.f];
        r.partial = r[M.n] < M.nn;
        r.n_used = r[M.n];
        MONEY.forEach(function (k) { if (r[k] != null) r[k] = r[k] * f; });
      });
      var b = out[0];
      out.forEach(function (r) {
        r.spend_delta_pct = (r.spend_value / (r.actual_recurring != null ? b.actual_recurring : b.budget) - 1) * 100;
        r.bps_delta_pct = (r.budget_per_student / b.budget_per_student - 1) * 100;
        r.cpp_delta_pct = r.nhed_cpp != null ? (r.nhed_cpp / b.nhed_cpp - 1) * 100 : null;
      });
    }
    D0 = out[0];
    return out;
  }

  function stat(r) {
    if (r.status === 'provisional') return 'Provisional: budget voted March 2026';
    if (r.status === 'budget') return 'Budget adopted; actual spending not yet filed';
    return 'Actual results';
  }

  var BASE = 'FY 2017-18';
  var FIRST = '2017-18';
  function baseOr(r, txt) { return r.fy === FIRST ? 'Base year' : txt; }
  function pts(d) { return d === 0 ? '▬ No change' : arrow(d) + ' ' + Math.abs(d) + ' point' + (Math.abs(d) === 1 ? '' : 's'); }
  function pct1(v) { return v.toFixed(1) + '%'; }

  function testRow(opts) {
    // opts: field, stateField, deltaField, aria, domain, ticks, noun
    var f = opts.field, sf = opts.stateField;
    return {
      aria: opts.aria,
      domain: opts.domain,
      ticks: opts.ticks,
      axis: !!opts.axis,
      noTestMark: true,
      tickFmt: function (v) { return v + '%'; },
      series: [
        { id: 'state', get: function (r) { return r[sf]; }, comp: true },
        { id: f, get: function (r) { return r[f]; }, main: true }
      ],
      label: function (r) {
        if (r.no_test) return { big: '—', sub: 'No statewide results for 2019-20', delta: '', tag: 'No test', prov: true, src: 'years', field: f };
        if (r[f] == null) return { big: '—', sub: 'Results not yet available', delta: '', tag: 'Provisional', prov: true, src: 'years', field: f };
        return {
          big: r[f] + '%',
          sub: 'Share proficient (' + opts.noun + '), all tested grades',
          delta: baseOr(r, pts(r[opts.deltaField]) + ' since ' + BASE),
          tag: 'Actual', prov: false, src: 'years', field: f
        };
      },
      tip: function (r) {
        if (r.no_test) return { lines: [[opts.noun, 'not tested']], note: 'No statewide results were published for 2019-20.' };
        if (r[f] == null) return { lines: [[opts.noun, 'not yet available']], note: 'Spring 2027 results are not out.' };
        var l = [['Oyster River', r[f] + '%'], ['New Hampshire', r[sf] + '%']];
        if (opts.part && r.ela_part != null) l.push(['Participation', r.ela_part + '% (state ' + r.ela_state_part + '%)']);
        if (opts.sch) l = l.concat(schLines(r, opts.sch, function (v) { return v + '%'; }));
        return { lines: l, note: 'Source: NH DOE state assessment files, levels 3 and 4.' + (opts.sch ? ' By-school shares: NH DOE iExplore (the high school figure is grade 11).' : '') };
      }
    };
  }

  var ROWS = {
    spend: {
      money: true,
      aria: 'Spending by fiscal year: actual operating expenditure and adopted budget',
      domain: [40e6, 65e6],
      ticks: [40e6, 50e6, 60e6],
      tickFmt: function (v) { return '$' + (v / 1e6) + 'M'; },
      series: [
        { id: 'budget', get: function (r) { return r.budget; }, comp: true },
        { id: 'actual', get: function (r) { return r.actual_recurring; }, main: true }
      ],
      label: function (r) {
        var budgetBasis = r.spend_basis !== 'Actual';
        return {
          big: moneyM(r.spend_value, 1),
          sub: budgetBasis ? 'Adopted budget, all funds' : 'Operating expenditure, DOE-25',
          delta: baseOr(r, deltaPct(r.spend_delta_pct) + ' since ' + BASE + (budgetBasis ? ' (budget basis)' : '')),
          tag: budgetBasis ? (r.status === 'provisional' ? 'Provisional' : 'Budget') : 'Actual',
          prov: budgetBasis,
          src: 'derived', field: 'spend_value'
        };
      },
      tip: function (r) {
        var l = [];
        if (r.actual_recurring != null) {
          l.push(['Operating spending', money(r.actual_recurring)]);
          l.push(['Incl. construction', money(r.actual_total)]);
        } else {
          l.push(['Operating spending', 'not yet filed']);
          if (r.fy === '2025-26') { var mf = mode === 'cpi' ? r.f_cpi : (mode === 'eci' ? r.f_eci : 1); l.push(['Prelim. general fund under budget by', money(584435 * mf)]); }
        }
        l.push(['Adopted budget', (r.budget_approx ? '≈ ' : '') + money(r.budget)]);
        return { lines: l, note: r.budget_approx ? 'FY 2017-18 budget is approximate (rounded to $43.8M in the only source found).' : (r.fy === '2025-26' ? 'The DOE-25 for 2025-26 is not filed yet. The district’s preliminary June 30, 2026 report (unaudited) shows general fund expenditures $584,435 under budget and revenue $431,518 above spending before using fund balance. Source: ORCSD financial report, June 2026.' : 'Source: DOE-25 filings (NH DOE); ballot budget article.') };
      }
    },
    students: {
      aria: 'October 1 student headcount by fiscal year',
      domain: [2000, 2200],
      ticks: [2000, 2100, 2200],
      tickFmt: function (v) { return v.toLocaleString('en-US'); },
      series: [{ id: 'enr', get: function (r) { return r.enrollment; }, main: true, prov: function (r) { return r.fy === '2026-27'; } }],
      label: function (r) {
        if (r.enrollment == null) return { big: '—', sub: 'No district-wide projection sourced yet', delta: '', tag: 'Provisional', prov: true, src: 'years', field: 'enrollment' };
        var pre = r.fy === '2026-27';
        return {
          big: num(r.enrollment),
          sub: pre ? 'October 1 classroom count (district; NH DOE not yet published)' : 'October 1 headcount',
          delta: baseOr(r, deltaPct(r.enrollment_delta_pct) + ' since ' + BASE),
          tag: pre ? 'Preliminary' : 'Actual', prov: pre, src: 'years', field: 'enrollment'
        };
      },
      tip: function (r) {
        return {
          lines: [['October 1 headcount', r.enrollment != null ? num(r.enrollment) : 'no projection on file']],
          note: r.fy === '2026-27' ? 'District October 1, 2026 count from the October 7 board packet (2,026 in classrooms; 2,037 including home-educated students). NH DOE has not published its figure.' : 'Source: NH DOE iExplore, district total. The district’s annual report prints 2,157 (2018-19), 2,168 (2019-20) and 2,038 (2025-26), which are the sum of the four schools; see CONFLICTS.md in the repo.'
        };
      }
    },
    budget: {
      money: true,
      aria: 'Adopted budget per student by fiscal year',
      domain: [20000, 32500],
      ticks: [20000, 25000, 30000],
      tickFmt: function (v) { return '$' + v.toLocaleString('en-US'); },
      series: [{ id: 'bps', get: function (r) { return r.budget_per_student; }, main: true, prov: function (r) { return r.enrollment == null || r.budget_approx; } }],
      label: function (r) {
        var soft = r.enrollment == null || r.budget_approx;
        return {
          big: (r.budget_approx ? '≈ ' : '') + money(r.budget_per_student),
          sub: r.enrollment != null ? 'Adopted budget ÷ October 1 enrollment' : 'Adopted budget ÷ latest enrollment on file',
          delta: baseOr(r, deltaPct(r.bps_delta_pct) + ' since ' + BASE),
          tag: r.budget_approx ? 'Approximate' : (r.enrollment != null ? 'Budget' : 'Provisional'), prov: true,
          src: 'derived', field: 'budget_per_student'
        };
      },
      tip: function (r) {
        var l = [['Adopted budget', (r.budget_approx ? '≈ ' : '') + money(r.budget)], ['Enrollment used', num(r.enrollment != null ? r.enrollment : 2064)]];
        l.push(['Budget per student', money(r.budget_per_student)]);
        if (r.nhed_cpp != null) l.push(['NH DOE actual cost per pupil', money(r.nhed_cpp)]);
        return { lines: l, note: 'Budget ÷ enrollment. The NH DOE figure is actual spending per average daily membership.' };
      }
    },
    ela: testRow({ sch: 'ela', field: 'ela', stateField: 'ela_state', deltaField: 'ela_delta_pts', noun: 'ELA', part: true, axis: true, domain: [45, 85], ticks: [50, 60, 70, 80], aria: 'Share of students proficient in English language arts, Oyster River and New Hampshire' }),
    cpp: {
      money: true,
      aria: 'Actual current expenditure per pupil, Oyster River and New Hampshire average, by fiscal year',
      domain: [15000, 26000],
      ticks: [15000, 20000, 25000],
      tickFmt: function (v) { return '$' + v.toLocaleString('en-US'); },
      series: [
        { id: 'avg', get: function (r) { return r.cpp_state_avg; }, comp: true },
        { id: 'cpp', get: function (r) { return r.nhed_cpp; }, main: true }
      ],
      label: function (r) {
        if (r.nhed_cpp == null) return { big: '—', sub: 'Not yet filed with the NH DOE', delta: '', tag: 'Pending', prov: true, src: 'years', field: 'nhed_cpp' };
        return {
          big: money(r.nhed_cpp),
          sub: 'Current expenditure per pupil, NH DOE',
          delta: baseOr(r, deltaPct(r.cpp_delta_pct) + ' since ' + BASE) + (r.cpp_state_avg != null ? ' · NH avg ' + money(r.cpp_state_avg) + ' (rank ' + r.cpp_rank + ' of ' + r.cpp_rank_n + ')' : ''),
          tag: 'Actual', prov: false, src: 'years', field: 'nhed_cpp'
        };
      },
      tip: function (r) {
        if (r.nhed_cpp == null) return { lines: [['Cost per pupil', 'not yet filed']], note: 'Appears after the district files its DOE-25.' };
        var L = [['District total', money(r.nhed_cpp)], ['Elementary', money(r.cpp_el)], ['Middle', money(r.cpp_ms)], ['High school', money(r.cpp_hs)]];
        if (r.cpp_state_avg != null) L.push(['NH average · K-12 median', money(r.cpp_state_avg) + ' · ' + money(r.cpp_k12_med)], ['Rank among K-12 districts', r.cpp_rank + ' of ' + r.cpp_rank_n + ' (1 = highest)']);
        return {
          lines: L,
          note: 'Source: DOE-25 District Profile and NH DOE cost per pupil files. Excludes construction and bond principal.'
        };
      }
    },
    instr: {
      aria: 'Share of operating spending going to instruction, Oyster River and New Hampshire, by fiscal year',
      domain: [50, 70],
      ticks: [50, 55, 60, 65],
      tickFmt: function (v) { return v + '%'; },
      series: [
        { id: 'nh', get: function (r) { return r.nh_instr_sh; }, comp: true },
        { id: 'instr', get: function (r) { return r.instr_share; }, main: true }
      ],
      label: function (r) {
        if (r.instr_share == null) return { big: '—', sub: 'Not yet filed with the NH DOE', delta: '', tag: 'Pending', prov: true, src: 'derived', field: 'instr_share' };
        return {
          big: pct1(r.instr_share),
          sub: 'Instruction ÷ operating spending',
          delta: baseOr(r, (Math.abs(r.instr_share - D0.instr_share) < 0.05 ? '▬ No change' : arrow(r.instr_share - D0.instr_share) + ' ' + Math.abs(r.instr_share - D0.instr_share).toFixed(1) + ' points') + ' since ' + BASE) + (r.nh_instr_sh != null ? ' · NH ' + pct1(r.nh_instr_sh) : ''),
          tag: 'Actual', prov: false, src: 'derived', field: 'instr_share'
        };
      },
      tip: function (r) {
        if (r.instr_share == null) return { lines: [['Spending mix', 'not yet filed']], note: 'Appears after the district files its DOE-25.' };
        function ln(name, amt, sh) { return [name, moneyM(amt, 1) + ' · ' + sh.toFixed(1) + '%']; }
        return {
          lines: [
            ln('Instruction', r.instr_amt, r.instr_share),
            ln('Student & staff support', r.supp_amt, r.supp_share),
            ln('Administration & business', r.adm_amt, r.adm_share),
            ln('Plant operations', r.fn_plant, r.plant_share),
            ln('Transportation', r.fn_trans, r.trans_share),
            ln('Debt interest', r.fn_bint, r.debt_share),
            ln('Food service', r.fn_food, r.food_share),
            r.nh_instr_sh != null ? ['New Hampshire: instruction · administration', pct1(r.nh_instr_sh) + ' · ' + pct1(r.nh_adm_sh)] : ['New Hampshire', 'not yet published']
          ],
          note: 'Share of total recurring expenditures. The New Hampshire figures are the DOE’s statewide summary of all districts (state summary of revenue and expenditures). Source: DOE-25 District Profile.'
        };
      }
    },
    local: {
      aria: 'Local property tax and state aid as shares of district revenue, by fiscal year',
      domain: [10, 85],
      ticks: [20, 40, 60, 80],
      tickFmt: function (v) { return v + '%'; },
      series: [
        { id: 'state', get: function (r) { return r.state_share; }, comp: true },
        { id: 'local', get: function (r) { return r.local_share; }, main: true }
      ],
      label: function (r) {
        if (r.local_share == null) return { big: '—', sub: 'Not yet filed with the NH DOE', delta: '', tag: 'Pending', prov: true, src: 'derived', field: 'local_share' };
        return {
          big: pct1(r.local_share),
          sub: 'Local property tax ÷ total revenue',
          delta: baseOr(r, (arrow(r.local_share - D0.local_share) + ' ' + Math.abs(r.local_share - D0.local_share).toFixed(1) + ' points') + ' since ' + BASE) + (r.nh_local_sh != null ? ' · NH ' + pct1(r.nh_local_sh) : ''),
          tag: 'Actual', prov: false, src: 'derived', field: 'local_share'
        };
      },
      tip: function (r) {
        if (r.local_share == null) return { lines: [['Revenue mix', 'not yet filed']], note: 'Appears after the district files its DOE-25.' };
        var L = [
          ['Local property tax', moneyM(r.rev_local, 1) + ' · ' + r.local_share.toFixed(1) + '%'],
          ['State aid', moneyM(r.state_aid_amt, 1) + ' · ' + r.state_share.toFixed(1) + '%'],
          ['Federal aid', moneyM(r.rev_fed, 1) + ' · ' + r.fed_share.toFixed(1) + '%'],
          ['Tuition, food, other local', moneyM(r.rev_oth_local, 1) + ' · ' + r.other_share.toFixed(1) + '%']
        ];
        if (r.rev_tuit != null) L.push(['Of which: tuition received', moneyM(r.rev_tuit, 2)]);
        if (r.local_pps != null) L.push(['Per student: local tax · state aid', money(r.local_pps) + ' · ' + money(r.state_pps)]);
        L.push(r.nh_local_sh != null ? ['New Hampshire: local · state · federal', pct1(r.nh_local_sh) + ' · ' + pct1(r.nh_state_sh) + ' · ' + pct1(r.nh_fed_sh)] : ['New Hampshire', 'not yet published']);
        return {
          lines: L,
          note: 'Share of total revenues of ' + moneyM(r.rev_tot, 1) + '. Tuition received is mainly high school tuition paid by sending districts such as Barrington (DOE-25 account 1300). Source: DOE-25 District Profile.'
        };
      }
    },
    math: testRow({ sch: 'mat', field: 'math', stateField: 'math_state', deltaField: 'math_delta_pts', noun: 'math', axis: false, domain: [30, 80], ticks: [40, 50, 60, 70], aria: 'Share of students proficient in math, Oyster River and New Hampshire' }),
    sci: testRow({ field: 'sci', stateField: 'sci_state', deltaField: 'sci_delta_pts', noun: 'science', axis: true, domain: [30, 70], ticks: [40, 50, 60], aria: 'Share of students proficient in science, Oyster River and New Hampshire' })
  };

  ROWS.ben = {
    aria: 'Instruction staff benefits as a percent of salaries, by fiscal year',
    domain: [40, 55], ticks: [40, 45, 50], axis: false,
    tickFmt: function (v) { return v + '%'; },
    series: [{ id: 'ben', get: function (r) { return r.ben_load; }, main: true }],
    label: function (r) {
      if (r.ben_load == null) return { big: '—', sub: 'Not yet filed with the NH DOE', delta: '', tag: 'Pending', prov: true, src: 'derived', field: 'ben_load' };
      var d = r.ben_load_delta;
      var ps = (r.nhrs_con != null && r.gfo_ben != null) ? ' · NHRS pension is ' + Math.round(r.nhrs_con / r.gfo_ben * 100) + '% of all benefits' : '';
      return {
        big: pct1(r.ben_load), sub: 'Benefits ÷ salaries, instructional staff',
        delta: baseOr(r, arrow(d) + ' ' + Math.abs(d).toFixed(1) + ' points since ' + BASE) + ps,
        tag: 'Actual', prov: false, src: 'derived', field: 'ben_load'
      };
    },
    tip: function (r) {
      if (r.ben_load == null) return { lines: [['Salaries and benefits', 'not yet filed']], note: 'Appears after the district files its DOE-25.' };
      var L = [['Instructional salaries', money(r.instr_sal)], ['Instructional benefits', money(r.instr_ben)], ['Benefits per $1 of salary', '$' + (r.instr_ben / r.instr_sal).toFixed(2)]];
      if (r.gfo_ben != null) L.push(['All General Fund benefits', money(r.gfo_ben)]);
      if (r.nhrs_con != null) L.push(['Employer NHRS pension contribution (teacher group)', money(r.nhrs_con)]);
      return {
        lines: L,
        note: 'Instruction accounts 1100 to 1400, general and special revenue funds. Benefits include health and dental insurance, FICA/Medicare and mandatory employer contributions to the NH Retirement System. Source: DOE-25 Salaries-Benefits sheet; NHRS GASB 68 schedules.'
      };
    }
  };
  ROWS.fed = {
    money: true,
    aria: 'Federal aid received by fiscal year',
    domain: [0, 2.6e6], ticks: [0, 1e6, 2e6], axis: false,
    tickFmt: function (v) { return '$' + (v / 1e6).toFixed(1) + 'M'; },
    series: [{ id: 'fed', get: function (r) { return r.rev_fed; }, main: true }],
    label: function (r) {
      if (r.rev_fed == null) return { big: '—', sub: 'Not yet filed with the NH DOE', delta: '', tag: 'Pending', prov: true, src: 'years', field: 'rev_fed' };
      return {
        big: '$' + (r.rev_fed / 1e6).toFixed(2) + 'M', sub: 'Federal aid received',
        delta: baseOr(r, deltaPct((r.rev_fed / D0.rev_fed - 1) * 100) + ' since ' + BASE),
        tag: 'Actual', prov: false, src: 'years', field: 'rev_fed'
      };
    },
    tip: function (r) {
      if (r.rev_fed == null) return { lines: [['Federal aid', 'not yet filed']], note: 'Appears after the district files its DOE-25.' };
      return { lines: [['Federal aid', money(r.rev_fed)], ['Share of total revenue', r.fed_share.toFixed(1) + '%'], r.nh_fed_sh != null ? ['New Hampshire share (all districts)', pct1(r.nh_fed_sh)] : ['New Hampshire share', 'not yet published']], note: 'Source: DOE-25 District Profile. The DOE-25 also reports $473,496 of operating spending paid from CARES Act funds in FY 2020-21.' };
    }
  };
  ROWS.sgp = {
    aria: 'Mean student growth percentile in reading and math, by fiscal year',
    domain: [40, 70], ticks: [40, 50, 60], axis: false, noTestMark: true,
    tickFmt: function (v) { return v; },
    series: [
      { id: 'typ', get: function (r) { return r.sgp_rea != null ? 50 : null; }, comp: true },
      { id: 'mat', get: function (r) { return r.sgp_mat; }, alt: 'square' },
      { id: 'rea', get: function (r) { return r.sgp_rea; }, main: true }
    ],
    label: function (r) {
      if (r.sgp_rea == null) return { big: '—', sub: r.no_test ? 'No statewide results for 2019-20' : 'Growth not reported for this year', delta: '', tag: r.no_test ? 'No test' : 'Not reported', prov: true, src: 'years', field: 'sgp_rea' };
      return { big: String(r.sgp_rea), sub: 'Reading growth (mean SGP); math ' + r.sgp_mat, delta: '50 is typical statewide growth', tag: 'Actual', prov: false, src: 'years', field: 'sgp_rea' };
    },
    tip: function (r) {
      if (r.sgp_rea == null) return { lines: [['Mean growth', r.no_test ? 'not tested' : 'not reported']], note: r.no_test ? 'No statewide results were published for 2019-20.' : 'No growth figure was found in the DOE file for this year.' };
      var gl = [['Reading', String(r.sgp_rea)], ['Math', String(r.sgp_mat)], ['Typical (statewide)', '50']];
      [['Middle school', 'ms'], ['Mast Way', 'mw'], ['Moharimet', 'mo']].forEach(function (s) { var a = r['sc_' + s[1] + '_gela'], b = r['sc_' + s[1] + '_gmat']; if (a != null && b != null) gl.push([s[0], 'reading ' + a + ' · math ' + b]); });
      return { lines: gl, note: 'Mean student growth percentile: how much students improved compared with peers who started at a similar level. Source: NH DOE assessment files; by-school figures from NH DOE iExplore (the high school has no growth measure).' };
    }
  };
  ROWS.grp = {
    aria: 'Reading proficiency for students with IEPs and economically disadvantaged students, by fiscal year',
    domain: [15, 85], ticks: [20, 40, 60, 80], axis: false, noTestMark: true,
    tickFmt: function (v) { return v + '%'; },
    series: [
      { id: 'all', get: function (r) { return r.ela; }, comp: true },
      { id: 'ses', get: function (r) { return r.ela_ses; }, alt: 'square' },
      { id: 'iep', get: function (r) { return r.ela_iep; }, main: true }
    ],
    label: function (r) {
      if (r.ela_iep == null) return { big: '—', sub: r.no_test ? 'No statewide results for 2019-20' : 'Results not yet available', delta: '', tag: r.no_test ? 'No test' : 'Provisional', prov: true, src: 'years', field: 'ela_iep' };
      return { big: r.ela_iep + '%', sub: 'Students with IEPs proficient in reading', delta: 'Economically disadvantaged: ' + r.ela_ses + '%', tag: 'Actual', prov: false, src: 'years', field: 'ela_iep' };
    },
    tip: function (r) {
      if (r.ela_iep == null) return { lines: [['Reading', r.no_test ? 'not tested' : 'not yet available']], note: r.no_test ? 'No statewide results were published for 2019-20.' : '' };
      return { lines: [['Students with IEPs', r.ela_iep + '%'], ['Economically disadvantaged', r.ela_ses + '%'], ['All students', r.ela + '%']], note: 'Subgroups are small, so a few students can move a year by several points. Source: NH DOE assessment files.' };
    }
  };
  ROWS.att = {
    aria: 'School attendance rate, Oyster River and New Hampshire',
    domain: [89, 99], ticks: [90, 93, 96], axis: true,
    tickFmt: function (v) { return v + '%'; },
    series: [
      { id: 'state', get: function (r) { return r.att_state; }, comp: true },
      { id: 'att', get: function (r) { return r.att; }, main: true }
    ],
    label: function (r) {
      if (r.att == null) return { big: '—', sub: r.fy > '2021-22' ? 'Published only in the DOE report viewer, which was down' : 'No attendance file for this year', delta: '', tag: 'No data', prov: true, src: 'years', field: 'att' };
      return { big: r.att + '%', sub: 'Attendance rate, all grades', delta: 'State ' + r.att_state + '%', tag: 'Actual', prov: false, src: 'years', field: 'att' };
    },
    tip: function (r) {
      if (r.att == null) return { lines: [['Attendance rate', 'not yet available']], note: 'The DOE posted district files through 2021-22; later years are in iPlatform.' };
      return { lines: [['Oyster River', r.att + '%'], ['New Hampshire', r.att_state + '%']], note: 'Share of half-days attended. Source: NH DOE attendance rate by district.' };
    }
  };
  ROWS.rate = {
    aria: 'Local school tax rate per $1,000 of assessed value in Durham, Lee and Madbury, by fiscal year',
    domain: [9, 21], ticks: [10, 15, 20], axis: false,
    tickFmt: function (v) { return '$' + v; },
    series: [
      { id: 'mad', get: function (r) { return r.tax_mad; }, comp: true },
      { id: 'lee', get: function (r) { return r.tax_lee; }, alt: 'square' },
      { id: 'dur', get: function (r) { return r.tax_dur; }, main: true }
    ],
    label: function (r) {
      if (r.tax_dur == null) return { big: '—', sub: 'Rates not yet set', delta: '', tag: 'Pending', prov: true, src: 'years', field: 'tax_dur' };
      var lee = r.tax_lee != null ? '$' + r.tax_lee.toFixed(2) : 'not yet set';
      return { big: '$' + r.tax_dur.toFixed(2), sub: 'Local school tax rate per $1,000 of assessed value, Durham', delta: 'Lee ' + lee + ' · Madbury $' + r.tax_mad.toFixed(2) + (r.eff_dur != null ? ' · full-value rate D $' + r.eff_dur.toFixed(2) : ''), tag: r.tax_lee == null ? 'Partial' : 'Actual', prov: r.tax_lee == null, src: 'years', field: 'tax_dur' };
    },
    tip: function (r) {
      if (r.tax_dur == null) return { lines: [['Local school rate', 'not yet set']], note: 'Set by the Department of Revenue Administration in the fall.' };
      function ln(name, loc, tot, eqr) { return [name + (eqr != null ? ' (' + eqr.toFixed(1) + '% ratio)' : ''), loc == null ? 'not yet set' : '$' + loc.toFixed(2) + ' (total $' + tot.toFixed(2) + ')']; }
      var L = [ln('Durham', r.tax_dur, r.tt_dur, r.eqr_dur), ln('Lee', r.tax_lee, r.tt_lee, r.eqr_lee), ln('Madbury', r.tax_mad, r.tt_mad, r.eqr_mad)];
      if (r.eff_dur != null) L.push(['Equalized school rate (full value)', 'D $' + r.eff_dur.toFixed(2) + ' · L $' + r.eff_lee.toFixed(2) + ' · M $' + r.eff_mad.toFixed(2)]);
      return {
        lines: L,
        note: 'Local education rate per $1,000 of assessed value, tax year ' + (parseInt(r.fy, 10)) + '. Assessed rates move with each town’s revaluations as well as with spending; the assessment-to-market ratio in parentheses and the equalized rate on full market value are from NH DOE and Department of Revenue Administration files.'
      };
    }
  };

  ROWS.share = {
    aria: 'Each town’s share of the Oyster River school property tax levy: Durham, Lee and Madbury, by fiscal year',
    domain: [8, 62], ticks: [20, 40, 60], axis: false,
    tickFmt: function (v) { return v + '%'; },
    series: [
      { id: 'mad', get: function (r) { return r.lsh_mad; }, comp: true },
      { id: 'lee', get: function (r) { return r.lsh_lee; }, alt: 'square' },
      { id: 'dur', get: function (r) { return r.lsh_dur; }, main: true }
    ],
    label: function (r) {
      if (r.lsh_dur == null) return { big: '—', sub: 'Tax year not yet filed with the DOE', delta: '', tag: 'Pending', prov: true, src: 'years', field: 'levy_dur' };
      return { big: r.lsh_dur.toFixed(0) + '%', sub: 'Durham’s share of the school property tax levy', delta: 'Lee ' + r.lsh_lee.toFixed(0) + '% · Madbury ' + r.lsh_mad.toFixed(0) + '%', tag: 'Actual', prov: false, src: 'years', field: 'levy_dur' };
    },
    tip: function (r) {
      if (r.lsh_dur == null) return { lines: [['School levy by town', 'not yet filed']], note: 'Appears when the DOE posts the tax year.' };
      function ln(nm, lv, ls, vs) { return [nm, moneyM(lv, 2) + ' · ' + ls.toFixed(1) + '% of levy (' + vs.toFixed(1) + '% of value)']; }
      var L = [ln('Durham', r.levy_dur, r.lsh_dur, r.vsh_dur), ln('Lee', r.levy_lee, r.lsh_lee, r.vsh_lee), ln('Madbury', r.levy_mad, r.lsh_mad, r.vsh_mad), ['Total school levy', moneyM(r.levy_tot, 2)]];
      if (r.app_dur != null) L.push(['50/50 formula share (before state credits)', 'D ' + r.app_dur.toFixed(1) + '% · L ' + r.app_lee.toFixed(1) + '% · M ' + r.app_mad.toFixed(1) + '%']);
      return {
        lines: L,
        note: 'Local education property tax assessed for schools, tax year ' + parseInt(r.fy, 10) + (mode === 'nom' ? ', as recorded' : '') + '. The budget is apportioned 50% on students and 50% on equalized property value (in brackets), then each town’s state aid is credited against its share. Source: NH DOE valuation and tax rate files.'
      };
    }
  };
  ROWS.base = {
    aria: 'Equalized property value behind each Oyster River student, by fiscal year',
    domain: [0.7e6, 2.2e6], ticks: [1e6, 1.5e6, 2e6], axis: false,
    tickFmt: function (v) { return '$' + (v / 1e6) + 'M'; },
    series: [
      { id: 'pps', get: function (r) { return r.eq_pps; }, main: true }
    ],
    label: function (r) {
      if (r.eq_pps == null) return { big: '—', sub: 'Tax year not yet filed with the DOE', delta: '', tag: 'Pending', prov: true, src: 'years', field: 'eq_tot' };
      return { big: '$' + (r.eq_pps / 1e6).toFixed(2) + 'M', sub: 'Property value behind each student', delta: '$' + (r.eq_tot / 1e9).toFixed(2) + 'B total · school levy $' + r.eff_rate.toFixed(2) + ' per $1,000', tag: 'Actual', prov: false, src: 'years', field: 'eq_tot' };
    },
    tip: function (r) {
      if (r.eq_pps == null) return { lines: [['Property value', 'not yet filed']], note: 'Appears when the DOE posts the tax year.' };
      return {
        lines: [['Equalized value, three towns', '$' + (r.eq_tot / 1e9).toFixed(2) + 'B'], ['Durham', '$' + (r.eq_dur / 1e9).toFixed(2) + 'B'], ['Lee', '$' + (r.eq_lee / 1e9).toFixed(2) + 'B'], ['Madbury', '$' + (r.eq_mad / 1e9).toFixed(2) + 'B'], ['Per student', '$' + Math.round(r.eq_pps).toLocaleString('en-US')], ['School levy per $1,000 of value', '$' + r.eff_rate.toFixed(2)]],
        note: 'Equalized value (with utilities) is the state’s estimate of full market value, tax year ' + parseInt(r.fy, 10) + ', as recorded (property values are market prices, so the inflation switch does not change them). Divided by October 1 enrollment. Source: NH DOE valuation and tax rate files.'
      };
    }
  };

  var TW = [['Durham', 'dur'], ['Lee', 'lee'], ['Madbury', 'mad']];
  function appTag(r) { return r.app_basis === 'official' ? ['Actual', false] : (r.app_basis === 'derived' ? ['Computed', false] : ['Estimate', true]); }
  function townSeries(field) {
    return [
      { id: 'mad', get: function (r) { return r[field + '_mad']; }, comp: true },
      { id: 'dur', get: function (r) { return r[field + '_dur']; }, alt: 'square' },
      { id: 'lee', get: function (r) { return r[field + '_lee']; }, main: true }
    ];
  }
  function townDelta(r, field, fmt) { return 'Durham ' + fmt(r[field + '_dur']) + ' · Madbury ' + fmt(r[field + '_mad']); }
  function d2(v) { return '$' + v.toFixed(2); }
  function pc1(v) { return v.toFixed(1) + '%'; }

  ROWS.app = {
    aria: 'Share of the Oyster River school budget the apportionment formula assigns to Durham, Lee and Madbury, by fiscal year',
    domain: [10, 58], ticks: [20, 40, 55], axis: false,
    tickFmt: function (v) { return v + '%'; },
    series: [
      { id: 'mad', get: function (r) { return r.app_mad; }, comp: true },
      { id: 'dur', get: function (r) { return r.app_dur; }, alt: 'square' },
      { id: 'lee', get: function (r) { return r.app_lee; }, main: true, prov: function (r) { return r.app_basis === 'estimate'; } }
    ],
    label: function (r) {
      var tg = appTag(r);
      return { big: pc1(r.app_lee), sub: 'Lee’s share of the school budget under the 50/50 formula', delta: townDelta(r, 'app', pc1), tag: tg[0], prov: tg[1], src: 'years', field: 'app_lee' };
    },
    tip: function (r) {
      function ln(nm, t) { return [nm, pc1(r['app_' + t]) + ' of budget · ' + pc1(r['af_' + t]) + ' of students · ' + pc1(r['vf_' + t]) + ' of value']; }
      var how = r.app_basis === 'official' ? (r.fy >= '2021-22' ? 'Percentages computed from the town amounts on the NH DOE cooperative apportionment sheet published by the Department of Revenue Administration.' : 'Percentages as printed in the ORCSD annual report.') : (r.app_basis === 'derived' ? 'Computed here from the DOE levy and state credits, because the annual report no longer prints the split. The same method gives the official FY 2023-24 figure to 0.001 point.' : 'Estimate from the latest DOE files. The split approved on October 30, 2026 was not in the board materials found.');
      return {
        lines: [ln('Durham', 'dur'), ln('Lee', 'lee'), ln('Madbury', 'mad')],
        note: 'Half of the operating budget is divided by each town’s share of students (average daily membership) and half by its share of equalized property value, using the DOE file for ' + r.adm_file + ' (the latest available when the budget is set). ' + how + ' State aid is credited to each town afterwards, so what a town actually pays differs from these shares. Source: NH DOE apportionment formulas and equalized valuation per pupil files; ORCSD annual reports.'
      };
    }
  };
  ROWS.eff = {
    aria: 'School property tax per $1,000 of equalized property value in Durham, Lee and Madbury, by fiscal year',
    domain: [7, 19], ticks: [8, 12, 16], axis: false,
    tickFmt: function (v) { return '$' + v; },
    series: townSeries('eff'),
    label: function (r) {
      if (r.eff_lee == null) return nodata('Tax year not yet filed with the DOE', 'levy_lee', 'years', 'Pending');
      return { big: d2(r.eff_lee), sub: 'Lee’s school tax per $1,000 of full property value', delta: townDelta(r, 'eff', d2), tag: 'Actual', prov: false, src: 'derived', field: 'eff_lee' };
    },
    tip: function (r) {
      if (r.eff_lee == null) return { lines: [['School tax per $1,000 of value', 'not yet filed']], note: 'Appears when the DOE posts the tax year.' };
      function ln(nm, t) { return [nm, d2(r['eff_' + t]) + ' · levy ' + moneyM(r['levy_' + t], 2)]; }
      return {
        lines: [ln('Durham', 'dur'), ln('Lee', 'lee'), ln('Madbury', 'mad')],
        note: 'Net school levy divided by equalized value with utilities, tax year ' + parseInt(r.fy, 10) + '. Equalized value is the state’s estimate of full market value, so this compares what each town pays for the same dollar of property regardless of when it last revalued. Source: NH DOE valuation and tax rate files.'
      };
    }
  };
  ROWS.sch = {
    aria: 'Share of each town’s total property tax rate that goes to schools, local plus state education tax, by fiscal year',
    domain: [55, 80], ticks: [60, 70, 80], axis: false,
    tickFmt: function (v) { return v + '%'; },
    series: townSeries('sch'),
    label: function (r) {
      if (r.sch_lee == null) return nodata('Tax year not yet set for all three towns', 'sch_lee', 'derived', 'Pending');
      return { big: pc1(r.sch_lee), sub: 'Share of Lee’s total tax rate that pays for schools', delta: townDelta(r, 'sch', pc1), tag: 'Actual', prov: false, src: 'derived', field: 'sch_lee' };
    },
    tip: function (r) {
      if (r.sch_lee == null) return { lines: [['School share of tax rate', 'not yet set']], note: 'Appears when the tax rates for the year are set.' };
      function ln(nm, t) { return [nm, pc1(r['sch_' + t]) + ' · school $' + (r['tax_' + t] + r['ssr_' + t]).toFixed(2) + ' (local $' + r['tax_' + t].toFixed(2) + ' + state $' + r['ssr_' + t].toFixed(2) + ') of $' + r['tt_' + t].toFixed(2)]; }
      return {
        lines: [ln('Durham', 'dur'), ln('Lee', 'lee'), ln('Madbury', 'mad')],
        note: 'Local school rate plus the state education rate, as a share of the total rate per $1,000 (town, county, local school and state school), tax year ' + parseInt(r.fy, 10) + '. Rates are on assessed value and move with revaluations. Sources: NH DOE and Department of Revenue Administration rates; state education rates from the ORCSD annual reports.'
      };
    }
  };
  ROWS.cred = {
    aria: 'Share of each town’s formula share of the school budget that state aid credits cover, by fiscal year',
    domain: [10, 33], ticks: [15, 20, 30], axis: false,
    tickFmt: function (v) { return v + '%'; },
    series: townSeries('crs'),
    label: function (r) {
      if (r.crs_lee == null) return nodata('Tax year not yet filed with the DOE', 'cr_lee', 'years', 'Pending');
      return { big: pc1(r.crs_lee), sub: 'Share of Lee’s formula share covered by state aid', delta: townDelta(r, 'crs', pc1), tag: 'Actual', prov: false, src: 'derived', field: 'crs_lee' };
    },
    tip: function (r) {
      if (r.crs_lee == null) return { lines: [['State credit', 'not yet filed']], note: 'Appears when the DOE posts the tax year.' };
      function ln(nm, t) { return [nm, pc1(r['crs_' + t]) + ' · credit ' + moneyM(r['cr_' + t], 2) + ' of ' + moneyM(r['cr_' + t] + r['levy_' + t], 2)]; }
      return {
        lines: [ln('Durham', 'dur'), ln('Lee', 'lee'), ln('Madbury', 'mad')],
        note: 'Each town’s formula share is reduced by its own adequacy grant and the state education property tax it keeps; what is left is its school levy. Because the credits follow each town’s own students and property wealth, they cover more of Lee’s and Madbury’s share than Durham’s. Source: NH DOE adequate education aid municipal summaries; ORCSD annual reports.'
      };
    }
  };
  ROWS.pps3 = {
    money: true,
    aria: 'Net school property tax levy per resident student in Durham, Lee and Madbury, by fiscal year',
    domain: [10000, 28000], ticks: [12000, 18000, 24000], axis: false,
    tickFmt: function (v) { return '$' + (v / 1000) + 'K'; },
    series: townSeries('pps'),
    label: function (r) {
      if (r.pps_lee == null) return nodata('Tax year not yet filed with the DOE', 'levy_lee', 'years', 'Pending');
      return { big: money(r.pps_lee), sub: 'Lee’s school levy per resident student', delta: townDelta(r, 'pps', money), tag: 'Actual', prov: false, src: 'derived', field: 'pps_lee' };
    },
    tip: function (r) {
      if (r.pps_lee == null) return { lines: [['Levy per resident student', 'not yet filed']], note: 'Appears when the DOE posts the tax year.' };
      function ln(nm, t) { return [nm, money(r['pps_' + t]) + ' · ' + num(r['adm_' + t]) + ' students']; }
      return {
        lines: [ln('Durham', 'dur'), ln('Lee', 'lee'), ln('Madbury', 'mad')],
        note: 'Net school levy divided by the town’s average daily membership in residence, from the DOE file for ' + r.adm_file + ' that the formula used. Durham’s higher figure reflects its larger property base. Source: NH DOE valuation and equalized valuation per pupil files.'
      };
    }
  };
  ROWS.app.chg = { get: function (r) { return r.app_lee; }, kind: 'pts', dec: true, note: 'Lee' };
  ROWS.eff.chg = { get: function (r) { return r.eff_lee; }, kind: 'pct', note: 'Lee' };
  ROWS.sch.chg = { get: function (r) { return r.sch_lee; }, kind: 'pts', dec: true, note: 'Lee' };
  ROWS.cred.chg = { get: function (r) { return r.crs_lee; }, kind: 'pts', dec: true, note: 'Lee' };
  ROWS.pps3.chg = { get: function (r) { return r.pps_lee; }, kind: 'pct', note: 'Lee' };

  // ---- Added Nov 22, 2026: state building aid, special education aid, and the DOE school safety data ----
  ROWS.bldaid = {
    money: true,
    aria: 'State building aid paid to Oyster River for school construction bonds, by fiscal year',
    domain: [0, 600000], ticks: [0, 200000, 400000, 600000], axis: false,
    tickFmt: function (v) { return v === 0 ? '$0' : '$' + (v / 1000) + 'K'; },
    series: [{ id: 'bld', get: function (r) { return r.bld_aid; }, main: true }],
    label: function (r) {
      if (r.bld_aid == null) return nodata('Not in the state schedule', 'bld_aid', 'years');
      return { big: r.bld_aid === 0 ? '$0' : money(r.bld_aid), sub: 'State building aid for school bonds', delta: r.bld_aid === 0 ? 'Ended after 2022-23' : '', tag: r.fy > '2025-26' ? 'Scheduled' : 'Actual', prov: r.fy > '2025-26', src: 'years', field: 'bld_aid' };
    },
    tip: function (r) {
      if (r.bld_aid == null) return { lines: [['Building aid', 'not in the schedule']], note: '' };
      return { lines: [['State building aid', money(r.bld_aid)]], note: 'Paid by the NH DOE toward the principal and interest on approved school construction bonds. Oyster River received $687,618 in 2009-10, $678,618 in 2010-11, $552,618 in 2011-12 and $523,742 a year from 2012-13 through 2022-23; the state schedule shows $0 from 2023-24 on, including 2026-27 through 2040-41. Each dollar of aid that ends is replaced by local property taxes unless bond payments fall by the same amount. Source: NH DOE Building Aid Distribution, last revised June 30, 2026.' };
    }
  };
  ROWS.bldaid.chg = { get: function (r) { return r.bld_aid; }, kind: 'pct', note: 'building aid' };
  ROWS.spedaid = {
    money: true,
    aria: 'State special education aid and the district cost of the high-cost students it covers, by fiscal year',
    domain: [0, 950000], ticks: [0, 250000, 500000, 750000], axis: false,
    tickFmt: function (v) { return v === 0 ? '$0' : '$' + (v / 1000) + 'K'; },
    series: [
      { id: 'spc', get: function (r) { return r.sp_cost; }, alt: 'square' },
      { id: 'spe', get: function (r) { return r.sp_ent; }, main: true }
    ],
    label: function (r) {
      if (r.sp_ent == null) return nodata('Not yet published by the NH DOE', 'sp_ent', 'years', 'Pending');
      return { big: money(r.sp_ent), sub: 'State special education aid owed to the district', delta: 'High-cost student costs ' + money(r.sp_cost), tag: 'Actual', prov: false, src: 'years', field: 'sp_ent' };
    },
    tip: function (r) {
      if (r.sp_ent == null) return { lines: [['Special education aid', 'not yet published']], note: '' };
      var L = [['Aid owed (entitlement)', money(r.sp_ent)]];
      if (r.sp_paid != null) L.push(['Aid paid after proration', money(r.sp_paid)]);
      L.push(['District cost of eligible students', money(r.sp_cost)]);
      if (r.cte_tt != null) L.push(['Career technology transportation aid', money(r.cte_tt)]);
      if (r.efa_po != null) L.push(['EFA phase-out grant to the district', money(r.efa_po)]);
      return { lines: L, note: 'The DOE pays part of the cost of educating students whose special education costs exceed 3.5 times the state average cost per pupil, and the state appropriation is sometimes prorated. Each fiscal year’s aid is based on the previous school year’s costs. The 2020-21 and 2021-22 files list only the entitlement. The transportation aid is for students attending career technology centers and is listed by school year. The phase-out grant is the DOE’s payment to districts that lose adequacy aid because of Education Freedom Accounts. Source: NH DOE other state aid programs.' };
    }
  };
  ROWS.spedaid.chg = { get: function (r) { return r.sp_ent; }, kind: 'pct', note: 'aid owed' };
  ROWS.grad = {
    aria: 'Oyster River four-year high school graduation rate, by fiscal year',
    domain: [90, 100], ticks: [92, 96, 100], axis: false,
    tickFmt: function (v) { return v + '%'; },
    series: [{ id: 'g4', get: function (r) { return r.grad4; }, main: true }],
    label: function (r) {
      if (r.grad4 == null) return nodata(r.fy < '2021-22' ? 'The DOE dashboard starts at 2021-22' : 'Not yet reported', 'grad4');
      return { big: p1(r.grad4), sub: 'Of the class graduated in four years', delta: r.grad5 == null ? '' : 'Five-year ' + p1(r.grad5), tag: 'Actual', prov: false, src: 'years', field: 'grad4' };
    },
    tip: function (r) {
      if (r.grad4 == null) return { lines: [['Graduation rate', 'not available']], note: 'Earlier rates are in the DOE cohort reports.' };
      var L = [['Four-year rate', p1(r.grad4)], ['Five-year rate', r.grad5 == null ? 'not reported' : p1(r.grad5)]];
      if (r.psenr != null) L.push(['Enrolled in college within a year', p1(r.psenr)]);
      return { lines: L, note: 'Share of the graduating cohort that finished in four (or five) years, with the year labeled as the DOE labels it. No New Hampshire figure is shown: the state value on the DOE dashboard is not a graduation rate. Source: NH DOE iExplore.' };
    }
  };
  ROWS.part = {
    aria: 'Share of Oyster River students who took the state English language arts test, by fiscal year',
    domain: [84, 100], ticks: [88, 92, 96], axis: false,
    tickFmt: function (v) { return v + '%'; },
    series: [{ id: 'pe', get: function (r) { return r.pt_ela; }, main: true }],
    label: function (r) {
      if (r.pt_ela == null) return nodata(r.fy === '2019-20' ? 'No state test in spring 2020' : 'Not yet reported', 'pt_ela');
      return { big: r.pt_ela + '%', sub: 'Students tested in reading and writing', delta: 'Science ' + r.pt_sci + '%', tag: 'Actual', prov: false, src: 'years', field: 'pt_ela' };
    },
    tip: function (r) {
      if (r.pt_ela == null) return { lines: [['Participation', r.fy === '2019-20' ? 'no test (COVID-19)' : 'not yet reported']], note: 'The state did not give its tests in spring 2020.' };
      return { lines: [['Reading and writing', r.pt_ela + '%'], ['Math', r.pt_mat + '%'], ['Science', r.pt_sci + '%']], note: 'Share of students required to test who did. Science is given in grades 5, 8 and 11 only. Federal rules call for 95%. Source: NH DOE iAchieve (assessment participation).' };
    }
  };
  ROWS.cslr = {
    aria: 'Students per school counselor, Oyster River and New Hampshire, by fiscal year',
    domain: [140, 260], ticks: [160, 200, 240], axis: false,
    tickFmt: function (v) { return String(v); },
    series: [
      { id: 'nh', get: function (r) { return r.cslr_nh; }, comp: true },
      { id: 'orc', get: function (r) { return r.cslr; }, main: true }
    ],
    label: function (r) {
      if (r.cslr == null) return nodata(r.fy < '2020-21' ? 'The DOE series starts in 2020-21' : 'Not yet reported', 'cslr');
      return { big: Math.round(r.cslr) + ' to 1', sub: 'Students per school counselor', delta: r.cslr_nh != null ? 'NH ' + Math.round(r.cslr_nh) + ' to 1' : '', tag: 'Actual', prov: false, src: 'years', field: 'cslr' };
    },
    tip: function (r) {
      if (r.cslr == null) return { lines: [['Students per counselor', 'not available']], note: 'The DOE iExplore dashboard reports this ratio from 2020-21.' };
      return { lines: [['Oyster River', r.cslr.toFixed(1) + ' students per counselor'], ['New Hampshire', r.cslr_nh != null ? r.cslr_nh.toFixed(1) : 'not reported']].concat(schLines(r, 'cslr', function (v) { return v.toFixed(0) + ' per counselor'; })), note: 'Lower means fewer students for each counselor. The school figures divide each school’s enrollment by its counselor staffing, so an elementary school with one counselor shows its full enrollment. Source: NH DOE iExplore (students per counselor).' };
    }
  };
  ROWS.cert = {
    aria: 'Share of classes taught by an educator certified in the subject, Oyster River and New Hampshire, by fiscal year',
    domain: [82, 98], ticks: [86, 90, 94], axis: false,
    tickFmt: function (v) { return v + '%'; },
    series: [
      { id: 'nh', get: function (r) { return r.cert_nh; }, comp: true },
      { id: 'orc', get: function (r) { return r.cert; }, main: true }
    ],
    label: function (r) {
      if (r.cert == null) return nodata('Not yet reported', 'cert');
      return { big: p1(r.cert), sub: 'Classes taught by an educator certified in the subject', delta: r.cert_nh != null ? 'NH ' + p1(r.cert_nh) : '', tag: 'Actual', prov: false, src: 'years', field: 'cert' };
    },
    tip: function (r) {
      if (r.cert == null) return { lines: [['Certified in the subject', 'not available']], note: '' };
      return { lines: [['Oyster River', p1(r.cert)], ['New Hampshire', r.cert_nh != null ? p1(r.cert_nh) : 'not reported']].concat(schLines(r, 'cert', p1)), note: 'As reported by the DOE on its iExplore dashboard. The drop after 2020-21 and the recovery since follow staff turnover and how courses were assigned; the dashboard does not break it down.' };
    }
  };
  ROWS.swd = {
    aria: 'Students with disabilities as a share of enrollment, Oyster River and New Hampshire, by fiscal year',
    domain: [13, 22], ticks: [14, 17, 20], axis: false,
    tickFmt: function (v) { return v + '%'; },
    series: [
      { id: 'nh', get: function (r) { return r.swd_nh; }, comp: true },
      { id: 'orc', get: function (r) { return r.swd; }, main: true }
    ],
    label: function (r) {
      if (r.swd == null) return nodata('Not yet reported', 'swd');
      return { big: p1(r.swd), sub: 'Students with disabilities, as the DOE counts them', delta: r.swd_nh != null ? 'NH ' + p1(r.swd_nh) : '', tag: 'Actual', prov: false, src: 'years', field: 'swd' };
    },
    tip: function (r) {
      if (r.swd == null) return { lines: [['Students with disabilities', 'not available']], note: '' };
      return { lines: [['Oyster River', p1(r.swd)], ['New Hampshire', r.swd_nh != null ? p1(r.swd_nh) : 'not reported']].concat(schLines(r, 'swd', p1)), note: 'The DOE’s share of enrolled students with an individualized education program. It differs a little from the district’s own October 1 special education count shown earlier, which uses its own enrollment base. Source: NH DOE iExplore.' };
    }
  };

  ROWS.town = {
    aria: 'Public-school students living in Durham, Lee and Madbury as of October 1, by fiscal year',
    domain: [250, 1000], ticks: [300, 600, 900], axis: false,
    tickFmt: function (v) { return String(v); },
    series: townSeries('en'),
    label: function (r) {
      if (r.en_lee == null) return nodata('Not yet counted', 'en_lee', 'years', 'Pending');
      var pre = r.fy === '2026-27';
      return { big: num(r.en_lee), sub: 'Lee students in public schools, October 1', delta: 'Durham ' + num(r.en_dur) + ' · Madbury ' + num(r.en_mad), tag: pre ? 'Preliminary' : 'Actual', prov: pre, src: 'years', field: 'en_lee' };
    },
    tip: function (r) {
      if (r.en_lee == null) return { lines: [['Students by town', 'not yet counted']], note: '' };
      function ln(nm, t) { return [nm, num(r['en_' + t]) + ' · K-4 ' + r['en_' + t + '_k4'] + ' · 5-8 ' + r['en_' + t + '_ms'] + ' · 9-12 ' + r['en_' + t + '_hs']]; }
      var tot = r.en_dur + r.en_lee + r.en_mad;
      var L = [ln('Durham', 'dur'), ln('Lee', 'lee'), ln('Madbury', 'mad'), ['Three towns together', num(tot)]];
      if (r.enrollment != null) L.push(['District enrollment (Oct 1)', num(r.enrollment)]);
      if (r.adm_dur != null) L.push(['Resident ADM (' + r.adm_file + ' DOE file)', 'D ' + Math.round(r.adm_dur) + ' · L ' + Math.round(r.adm_lee) + ' · M ' + Math.round(r.adm_mad)]);
      return { lines: L, note: 'Public-school students (preschool to grade 12) who live in each town on October 1, wherever they attend, so the town counts differ from the district’s own enrollment, which includes tuition students and excludes residents who attend other schools. K-4 includes kindergarten; preschool and postgraduate students are in the town total only. The formula row uses average daily membership from an older DOE file. ' + (r.fy === '2026-27' ? 'The 2026-27 counts are the DOE’s preliminary run. ' : '') + 'Source: NH DOE iPlatform, Town Level Enrollment By Grade.' };
    }
  };
  ROWS.town.chg = { get: function (r) { return r.en_lee; }, kind: 'pct', note: 'Lee students' };
  var ESS_SCH = [['High school', 'hs', [['ach', 'achievement'], ['ccr', 'college and career'], ['grad', 'graduation']]], ['Middle school', 'ms', [['ach', 'achievement'], ['gro', 'growth'], ['eq', 'equity']]], ['Mast Way', 'mw', [['ach', 'achievement'], ['gro', 'growth'], ['eq', 'equity'], ['el', 'English learners']]], ['Moharimet', 'mo', [['ach', 'achievement'], ['gro', 'growth'], ['eq', 'equity'], ['el', 'English learners']]]];
  ROWS.essa = {
    aria: 'Average state accountability rating, from 1 to 4, for achievement and equity across the four Oyster River schools, by fiscal year',
    domain: [1.4, 4.1], ticks: [2, 3, 4], axis: false, noTestMark: true,
    tickFmt: function (v) { return String(v); },
    series: [
      { id: 'eq', get: function (r) { return r.es_eq; }, comp: true },
      { id: 'ach', get: function (r) { return r.es_ach; }, main: true }
    ],
    label: function (r) {
      if (r.es_ach == null) return { big: '—', sub: r.no_test ? 'No state ratings for 2019-20' : 'State ratings not yet published', delta: '', tag: r.no_test ? 'No test' : 'Pending', prov: true, src: 'years', field: 'es_ach' };
      return { big: r.es_ach.toFixed(2) + ' of 4', sub: 'State achievement rating, average of four schools', delta: 'Equity ' + (r.es_eq != null ? r.es_eq.toFixed(1) : 'not rated') + ' · growth ' + (r.es_gro != null ? r.es_gro.toFixed(1) : 'not rated'), tag: 'Actual', prov: false, src: 'years', field: 'es_ach' };
    },
    tip: function (r) {
      if (r.es_ach == null) return { lines: [['State ratings', r.no_test ? 'none issued' : 'not yet published']], note: r.no_test ? 'The state issued no ratings for 2019-20 under the federal testing waiver.' : '' };
      var L = [];
      ESS_SCH.forEach(function (s) {
        var parts = [];
        s[2].forEach(function (m) { var v = r['es_' + s[1] + '_' + m[0]]; if (v != null) parts.push(m[1] + ' ' + v); });
        L.push([s[0], parts.join(' · ') || 'not rated']);
      });
      return { lines: L, note: 'Ratings from 1 (lowest) to 4 (highest) under the state’s federal (ESSA) accountability system. The chart averages the schools’ achievement ratings (solid) and equity ratings (dashed); growth is in the label. The high school is rated on achievement, college and career readiness and graduation. Growth and equity were not rated in 2020-21, and English learner ratings are shown only where there are 11 or more such students. Source: NH DOE iReport.' };
    }
  };
  ROWS.incl = {
    aria: 'Share of students with disabilities who spend most of the school day in regular classes, Oyster River and New Hampshire, by fiscal year',
    domain: [60, 96], ticks: [70, 80, 90], axis: false,
    tickFmt: function (v) { return v + '%'; },
    series: [
      { id: 'nh', get: function (r) { return r.incl_nh; }, comp: true },
      { id: 'orc', get: function (r) { return r.incl; }, main: true }
    ],
    label: function (r) {
      if (r.incl == null) return nodata(r.fy === '2018-19' ? 'The DOE file repeats the prior year, so it is not plotted' : (r.fy > '2024-25' ? 'Not yet published by the NH DOE' : 'No report'), 'incl');
      return { big: p1(r.incl), sub: 'Students with IEPs in regular classes 80% or more of the day', delta: r.incl_nh != null ? 'NH ' + p1(r.incl_nh) : '', tag: 'Actual', prov: false, src: 'years', field: 'incl' };
    },
    tip: function (r) {
      if (r.incl == null) return { lines: [['In regular classes', 'not available']], note: r.fy === '2018-19' ? 'The DOE’s IDEA report shows the same values for 2018-19 as for 2017-18, for Oyster River and for New Hampshire, so the year is left blank.' : '' };
      function pr(v) { return v != null ? p1(v) : 'not reported'; }
      return { lines: [['80% or more of the day in regular classes: Oyster River', p1(r.incl)], ['New Hampshire', pr(r.incl_nh)], ['Under 40% of the day in regular classes: Oyster River', pr(r.incl_lt40)], ['New Hampshire', pr(r.incl_lt40_nh)], ['In separate schools or facilities: Oyster River', pr(r.incl_sep)], ['New Hampshire', pr(r.incl_sep_nh)]], note: 'Students ages 6 to 21 with an individualized education program (IDEA indicator 5). Higher means more students with disabilities are taught alongside their classmates. Blank values are suppressed or repeat the prior year in the DOE file. Source: NH DOE iReport, IDEA Report.' };
    }
  };
  ROWS.incl.chg = { get: function (r) { return r.incl; }, kind: 'pts', dec: true, note: 'in regular classes' };
  ROWS.nts = {
    aria: 'Students per non-teacher staff member, Oyster River and New Hampshire, by fiscal year',
    domain: [10, 26], ticks: [12, 18, 24], axis: false,
    tickFmt: function (v) { return String(v); },
    series: [
      { id: 'nh', get: function (r) { return r.nts_nh; }, comp: true },
      { id: 'orc', get: function (r) { return r.nts; }, main: true }
    ],
    label: function (r) {
      if (r.nts == null) return nodata(r.fy < '2020-21' ? 'The DOE series starts in 2020-21' : 'Not yet reported', 'nts');
      return { big: r.nts.toFixed(1) + ' to 1', sub: 'Students per non-teacher staff member', delta: r.nts_nh != null ? 'NH ' + r.nts_nh.toFixed(1) + ' to 1' : '', tag: 'Actual', prov: false, src: 'years', field: 'nts' };
    },
    tip: function (r) {
      if (r.nts == null && r.ft_teach == null) return { lines: [['Students per non-teacher staff', 'not available']], note: 'The DOE iExplore dashboard reports this ratio from 2020-21; the staff counts below start in 2017-18.' };
      var L = [];
      if (r.nts != null) { L.push(['Students per non-teacher staff: Oyster River', r.nts.toFixed(1)]); L.push(['New Hampshire', r.nts_nh != null ? r.nts_nh.toFixed(1) : 'not reported']); }
      if (r.tts != null) L.push(['Teachers as a share of all staff: Oyster River / NH', (r.tts * 100).toFixed(0) + '% / ' + (r.tts_nh != null ? (r.tts_nh * 100).toFixed(0) + '%' : 'n/a')]);
      if (r.ft_teach != null) {
        L.push(['Staff FTE (Oct 1): teachers', r.ft_teach.toFixed(1)]);
        L.push(['Instruction support (aides, tutors)', r.ft_aide.toFixed(1)]);
        L.push(['Specialists · librarians', r.ft_spec.toFixed(1) + ' · ' + r.ft_lib.toFixed(1)]);
        L.push(['Administrative support · all other support', r.ft_adm.toFixed(1) + ' · ' + r.ft_oth.toFixed(1)]);
      }
      return { lines: L, note: 'Lower means fewer students for each non-teaching staff member. The DOE does not list which positions count as non-teacher staff in the ratio, and the staff counts are the DOE’s full-time-equivalent categories from its iPlatform staff report. The DOE’s ratio is its own calculation and is not enrollment divided by the staff categories listed here. “All other support” was 39.6 FTE in 2017-18, between 54 and 74 from 2018-19 to 2024-25 and 41.5 in 2025-26; the report does not explain those swings. Source: NH DOE iExplore (ratios) and iPlatform FTE Staff by District (counts).' };
    }
  };
  ROWS.nts.chg = { get: function (r) { return r.nts; }, kind: 'pct', dec: true, note: 'students per non-teacher staff' };
  ROWS.trunt = {
    aria: 'Oyster River students counted as habitually truant, by fiscal year',
    domain: [0, 190], ticks: [0, 50, 100, 150], axis: false,
    tickFmt: function (v) { return String(v); },
    series: [{ id: 'tr', get: function (r) { return r.truant; }, main: true }],
    label: function (r) {
      if (r.truant == null) return nodata(r.fy > '2024-25' ? 'Not yet published by the NH DOE' : 'No report', 'truant', 'years', 'Pending');
      var per = r.enrollment ? ' · ' + (r.truant / r.enrollment * 100).toFixed(1) + ' per 100 students' + (r.trunt_nh != null ? ' (NH schools ' + r.trunt_nh.toFixed(1) + ')' : '') : '';
      return { big: String(r.truant), sub: 'Students habitually truant' + per, delta: '', tag: 'Actual', prov: false, src: 'years', field: 'truant' };
    },
    tip: function (r) {
      if (r.truant == null) return { lines: [['Habitually truant students', 'not yet published']], note: '' };
      return { lines: [['Students habitually truant', String(r.truant)], ['Per 100 students enrolled', r.enrollment ? (r.truant / r.enrollment * 100).toFixed(1) : '—'], ['New Hampshire schools, per 100 students', r.trunt_nh != null ? r.trunt_nh.toFixed(1) : 'not computed']], note: 'Habitually truant means ten half days of unexcused absence during the school year. The district reports this to the DOE, and counts depend on how each school records excused and unexcused absences, so changes between years can reflect practice as well as behavior: in 2020-21 the middle school reported 149 of the 165 and in 2024-25 the high school reported 67 of the 105. The New Hampshire rate is computed here from every school’s Section 6 count over its enrollment in the DOE workbooks, so it depends on how each school records absences. Source: NH School Safety Data Collection, Section 6.' };
    }
  };
  ROWS.cslr.chg = { get: function (r) { return r.cslr; }, kind: 'pct', dec: true, note: 'students per counselor' };
  ROWS.cert.chg = { get: function (r) { return r.cert; }, kind: 'pts', dec: true, note: 'certified in subject' };
  ROWS.swd.chg = { get: function (r) { return r.swd; }, kind: 'pts', dec: true, note: 'students with disabilities' };
  ROWS.grad.chg = { get: function (r) { return r.grad4; }, kind: 'pts', dec: true, note: 'four-year rate' };
  ROWS.part.chg = { get: function (r) { return r.pt_ela; }, kind: 'pts', note: 'reading and writing' };
  ROWS.trunt.chg = { get: function (r) { return r.truant; }, kind: 'pts', unit: 'students', note: 'habitually truant' };
  ROWS.susp = {
    aria: 'Students who received out-of-school and in-school suspensions, by fiscal year',
    domain: [0, 70], ticks: [0, 20, 40, 60], axis: false,
    tickFmt: function (v) { return String(v); },
    series: [
      { id: 'iss', get: function (r) { return r.iss; }, alt: 'square' },
      { id: 'oss', get: function (r) { return r.oss; }, main: true }
    ],
    label: function (r) {
      if (r.oss == null) return nodata(r.fy > '2024-25' ? 'Counts not yet published by the NH DOE' + (r.oss_rate != null ? '; the state report card shows ' + r.oss_rate.toFixed(2) + '% of students with an out-of-school suspension and ' + r.iss_rate.toFixed(2) + '% with an in-school suspension' : '') : 'No report', 'oss', 'years', 'Pending');
      return { big: String(r.oss), sub: 'Students with an out-of-school suspension', delta: 'In-school suspensions ' + r.iss + ' · expelled ' + r.expel, tag: 'Actual', prov: false, src: 'years', field: 'oss' };
    },
    tip: function (r) {
      if (r.oss == null) return r.oss_rate != null ? { lines: [['Out-of-school suspension, share of students', r.oss_rate.toFixed(2) + '%'], ['In-school suspension, share of students', r.iss_rate.toFixed(2) + '%']], note: 'Rates from the NH DOE iReport school profile; student counts are not yet published. New Hampshire (all students): ' + (r.oss_nh != null ? r.oss_nh.toFixed(2) + '% out-of-school, ' + r.iss_nh.toFixed(2) + '% in-school.' : 'not available.') } : { lines: [['Suspensions', 'not yet published']], note: '' };
      return { lines: [['Students with out-of-school suspension', String(r.oss)], ['Students with in-school suspension', String(r.iss)], ['Students expelled', String(r.expel)], ['Out-of-school, share of students (state report card)', r.oss_rate != null ? r.oss_rate.toFixed(2) + '%' : 'n/a'], ['In-school, share of students (state report card)', r.iss_rate != null ? r.iss_rate.toFixed(2) + '%' : 'n/a'], ['Out-of-school per 100 students', r.enrollment ? (r.oss / r.enrollment * 100).toFixed(1) : '—'], ['New Hampshire, out-of-school / in-school share', r.oss_nh != null ? r.oss_nh.toFixed(2) + '% / ' + r.iss_nh.toFixed(2) + '%' : 'n/a']], note: 'Counts of students, not suspensions, from the district’s School Safety Data Collection report (Section 4). A student suspended in school and out of school may be counted in both lines. Source: NH DOE school safety data.' };
    }
  };
  ROWS.susp.chg = { get: function (r) { return r.oss; }, kind: 'pts', unit: 'students', note: 'out-of-school suspensions' };
  ROWS.bully = {
    aria: 'Reported and investigated bullying incidents in Oyster River schools, by fiscal year',
    domain: [0, 16], ticks: [0, 5, 10, 15], axis: false,
    tickFmt: function (v) { return String(v); },
    series: [
      { id: 'bc', get: function (r) { return r.bul_act; }, alt: 'square' },
      { id: 'br', get: function (r) { return r.bul_rep; }, main: true }
    ],
    label: function (r) {
      if (r.bul_rep == null) return nodata(r.fy > '2024-25' ? 'Not yet published by the NH DOE' : 'No report', 'bul_rep', 'years', 'Pending');
      return { big: String(r.bul_rep), sub: 'Bullying incidents reported', delta: 'Investigated and confirmed ' + r.bul_act, tag: 'Actual', prov: false, src: 'years', field: 'bul_rep' };
    },
    tip: function (r) {
      if (r.bul_rep == null) return { lines: [['Bullying', 'not yet published']], note: '' };
      return { lines: [['Reported incidents of bullying', String(r.bul_rep)], ['Reported cyber-bullying', String(r.bul_cyb)], ['Investigated and confirmed bullying', String(r.bul_act)], ['Investigated and confirmed cyber-bullying', String(r.bul_acy)]], note: 'Reports under the state bullying law (RSA 193-F), as the district submitted them. Counts are small, and the very low 2018-19 to 2020-21 figures may reflect how reports were recorded as well as how many occurred. Source: NH School Safety Data Collection, Section 3.' };
    }
  };
  ROWS.bully.chg = { get: function (r) { return r.bul_rep; }, kind: 'pts', unit: 'reports', note: 'reported incidents' };
  ROWS.viol = {
    aria: 'Violence, weapons, drug and alcohol incidents in Oyster River schools, by fiscal year',
    domain: [0, 48], ticks: [0, 10, 20, 30, 40], axis: false,
    tickFmt: function (v) { return String(v); },
    series: [{ id: 'vi', get: function (r) { return r.inc_ser; }, main: true }],
    label: function (r) {
      if (r.inc_ser == null) return nodata(r.fy > '2024-25' ? 'Not yet published by the NH DOE' : 'No report', 'inc_ser', 'derived', 'Pending');
      return { big: String(r.inc_ser), sub: 'Violence, weapons, drug and alcohol incidents', delta: 'Drugs ' + r.drug + ' · violence ' + (r.vio_inj + r.vio_non) + ' · alcohol ' + r.alc + ' · weapons ' + r.weap, tag: 'Actual', prov: false, src: 'derived', field: 'inc_ser' };
    },
    tip: function (r) {
      if (r.inc_ser == null) return { lines: [['Incidents', 'not yet published']], note: '' };
      return { lines: [['Violence with injury needing medical care', String(r.vio_inj)], ['Violence without injury (incl. harassment, bullying)', String(r.vio_non)], ['Weapons possession', String(r.weap)], ['Illicit drugs', String(r.drug)], ['Alcohol', String(r.alc)], ['Other drug, alcohol, violence or weapons', String(r.vio_oth)], ['Total', String(r.inc_ser)]], note: 'Incidents in the Student Discipline section of the DOE School Safety Data Collection (Section 4) that the district reported. The 34 drug incidents in 2017-18 are the largest single category in the series. Counts are small enough that one event or a change in how incidents are coded can move a year. Section 5 (homicides, firearms, arson and other serious crimes) is zero in every year. Source: NH DOE school safety data.' };
    }
  };
  ROWS.viol.chg = { get: function (r) { return r.inc_ser; }, kind: 'pts', unit: 'incidents', note: 'reported incidents' };
  ROWS.vote = {
    aria: 'Share of voters approving the Oyster River operating budget, by fiscal year',
    domain: [50, 100], ticks: [60, 70, 80, 90], axis: false,
    tickFmt: function (v) { return v + '%'; },
    series: [{ id: 'vt', get: function (r) { return r.vote_y == null ? null : 100 * r.vote_y / (r.vote_y + r.vote_n); }, main: true }],
    label: function (r) {
      if (r.vote_y == null) return nodata('No vote result', 'vote_y', 'years');
      var p = 100 * r.vote_y / (r.vote_y + r.vote_n);
      return { big: p.toFixed(0) + '%', sub: 'Yes votes on the operating budget', delta: 'Yes ' + r.vote_y.toLocaleString('en-US') + ' · No ' + r.vote_n.toLocaleString('en-US'), tag: 'Actual', prov: false, src: 'years', field: 'vote_y' };
    },
    tip: function (r) {
      if (r.vote_y == null) return { lines: [['Budget vote', 'no result']], note: '' };
      var p = 100 * r.vote_y / (r.vote_y + r.vote_n);
      return { lines: [['Yes', r.vote_y.toLocaleString('en-US')], ['No', r.vote_n.toLocaleString('en-US')], ['Yes share', p.toFixed(1) + '%'], ['Total ballots on the article', (r.vote_y + r.vote_n).toLocaleString('en-US')]], note: 'Ballot result on the operating budget article (a simple majority passes it) in the March election that sets the fiscal year shown, for example March 2026 for 2026-27. Results come from the district annual report for that year, or the district’s official March 10, 2026 results for 2026-27. Turnout swings with what else is on the ballot, so compare years with care.' };
    }
  };
  ROWS.vote.chg = { get: function (r) { return r.vote_y == null ? null : 100 * r.vote_y / (r.vote_y + r.vote_n); }, kind: 'pts', dec: 0, unit: 'points', note: 'yes share' };
  ROWS.restr = {
    aria: 'Physical restraint and seclusion reports in Oyster River schools, by fiscal year',
    domain: [0, 40], ticks: [0, 10, 20, 30], axis: false,
    tickFmt: function (v) { return String(v); },
    series: [
      { id: 'sec', get: function (r) { return r.seclu; }, alt: 'square' },
      { id: 'res', get: function (r) { return r.restr; }, main: true }
    ],
    label: function (r) {
      if (r.restr == null) return nodata(r.fy > '2024-25' ? 'Not yet published by the NH DOE' : 'No report', 'restr', 'years', 'Pending');
      return { big: String(r.restr + r.seclu), sub: 'Restraint and seclusion reports', delta: 'Restraints ' + r.restr + ' · seclusions ' + r.seclu, tag: 'Actual', prov: false, src: 'years', field: 'restr' };
    },
    tip: function (r) {
      if (r.restr == null) return { lines: [['Restraints and seclusions', 'not yet published']], note: '' };
      return { lines: [['Physical restraint reports', String(r.restr)], ['Seclusion reports', String(r.seclu)]], note: 'Reports of physical restraint and seclusion filed under the state rules (Section 1 of the School Safety Data Collection). The district reported none from 2015-16 through 2021-22; the counts since then are small and should not be read as a trend. Source: NH DOE school safety data.' };
    }
  };
  ROWS.restr.chg = { get: function (r) { return r.restr == null ? null : r.restr + r.seclu; }, kind: 'pts', unit: 'reports', note: 'restraints and seclusions' };
  ROWS.tstart = {
    money: true,
    aria: 'Minimum starting salary for a teacher with a bachelor’s degree, Oyster River and the New Hampshire average, by fiscal year',
    domain: [34000, 56000], ticks: [38000, 44000, 50000], axis: false,
    tickFmt: function (v) { return '$' + (v / 1000) + 'K'; },
    series: [
      { id: 'nh', get: function (r) { return r.t_start_state; }, comp: true },
      { id: 'orc', get: function (r) { return r.t_start; }, main: true }
    ],
    label: function (r) {
      if (r.t_start == null) return { big: '—', sub: 'Not yet published by the NH DOE', delta: '', tag: 'Pending', prov: true, src: 'years', field: 't_start' };
      var d = r.t_start_state != null ? 'NH average ' + money(r.t_start_state) + ' · ' + signPct((r.t_start / r.t_start_state - 1) * 100) : 'NH average not published for this year';
      return { big: money(r.t_start), sub: 'Starting salary, bachelor’s degree, no experience', delta: d, tag: 'Actual', prov: false, src: 'years', field: 't_start' };
    },
    tip: function (r) {
      if (r.t_start == null) return { lines: [['Starting salary', 'not yet published']], note: 'Appears when the DOE posts the year.' };
      var L = [['Oyster River', money(r.t_start)]];
      if (r.t_start_state != null) { L.push(['NH average minimum', money(r.t_start_state)]); L.push(['Gap', signPct((r.t_start / r.t_start_state - 1) * 100)]); }
      return { lines: L, note: 'Lowest step on the district salary schedule for a bachelor’s degree. The NH figure is an unweighted average of districts that reported. Source: NH DOE teacher minimum starting salary files.' };
    }
  };
  ROWS.tavg = {
    money: true,
    aria: 'Average teacher salary, Oyster River and the New Hampshire average, by fiscal year',
    domain: [55000, 86000], ticks: [60000, 70000, 80000], axis: false,
    tickFmt: function (v) { return '$' + (v / 1000) + 'K'; },
    series: [
      { id: 'nh', get: function (r) { return r.t_avg_state; }, comp: true },
      { id: 'orc', get: function (r) { return r.t_avg; }, main: true }
    ],
    label: function (r) {
      if (r.t_avg == null && r.t_avg_note) return { big: '—', sub: r.fy === '2024-25' ? 'DOE file repeats the prior year, not plotted' : 'DOE figure looks out of line, not plotted', delta: 'NH average ' + money(r.t_avg_state), tag: 'Check', prov: true, src: 'years', field: 't_avg_file' };
      if (r.t_avg == null) return { big: '—', sub: 'Not yet published by the NH DOE', delta: '', tag: 'Pending', prov: true, src: 'years', field: 't_avg' };
      return { big: money(r.t_avg), sub: 'Average teacher salary', delta: 'NH average ' + money(r.t_avg_state) + ' · ' + signPct((r.t_avg / r.t_avg_state - 1) * 100), tag: 'Actual', prov: false, src: 'years', field: 't_avg' };
    },
    tip: function (r) {
      if (r.t_avg == null && r.t_avg_note) return { lines: [['Oyster River (DOE file, as listed)', '$' + r.t_avg_file.toLocaleString('en-US') + ' nominal'], ['NH average', money(r.t_avg_state)]], note: r.t_avg_note + ' Source: NH DOE teacher average salary files.' };
      if (r.t_avg == null) return { lines: [['Average teacher salary', 'not yet published']], note: 'Appears when the DOE posts the year.' };
      return { lines: [['Oyster River', money(r.t_avg)], ['NH average', money(r.t_avg_state)], ['Gap', signPct((r.t_avg / r.t_avg_state - 1) * 100)], ['Teachers counted', r.t_avg_fte.toFixed(1) + ' FTE']], note: 'Average salary of teachers in the district, as reported to the NH DOE, before benefits. Source: NH DOE teacher average salary files.' };
    }
  };
  ROWS.tmax = {
    money: true,
    aria: 'Top of the master’s degree salary scale, Oyster River and the New Hampshire average, by fiscal year',
    domain: [60000, 90000], ticks: [65000, 75000, 85000], axis: false,
    tickFmt: function (v) { return '$' + (v / 1000) + 'K'; },
    series: [
      { id: 'nh', get: function (r) { return r.ts_ma_max_nh; }, comp: true },
      { id: 'orc', get: function (r) { return r.ts_ma_max; }, main: true }
    ],
    label: function (r) {
      if (r.ts_ma_max == null) return { big: '—', sub: r.fy === '2022-23' ? 'No 2022-23 schedule file on the DOE site' : 'Not yet published by the NH DOE', delta: '', tag: r.fy === '2022-23' ? 'No data' : 'Pending', prov: true, src: 'years', field: 'ts_ma_max' };
      return { big: money(r.ts_ma_max), sub: 'Top of the master’s degree scale', delta: 'NH average ' + money(r.ts_ma_max_nh) + ' · ' + signPct((r.ts_ma_max / r.ts_ma_max_nh - 1) * 100), tag: 'Actual', prov: false, src: 'years', field: 'ts_ma_max' };
    },
    tip: function (r) {
      if (r.ts_ma_max == null) return { lines: [['Top of the master’s scale', r.fy === '2022-23' ? 'no file on the DOE site' : 'not yet published']], note: r.fy === '2022-23' ? 'The DOE lists a salary schedule file for every other year in this range but not 2022-23.' : 'Appears when the DOE posts the year.' };
      return { lines: [['Master’s, top step: Oyster River', money(r.ts_ma_max)], ['NH average', money(r.ts_ma_max_nh)], ['Bachelor’s, top step: Oyster River', money(r.ts_ba_max)], ['NH average', money(r.ts_ba_max_nh)], ['Steps on the master’s scale', String(r.ts_ma_steps)], ['Districts averaged', String(r.ts_ma_n)]], note: 'Highest salary on each district’s schedule for the degree level, before benefits; many teachers are not at the top step. The NH figure is an unweighted average of the districts that listed the level. The 2025-26 Oyster River schedule has 13 steps, down from 15, with a much higher starting salary. Source: NH DOE teacher salary schedule files.' };
    }
  };
  ROWS.cpay = {
    money: true,
    aria: 'Superintendent salary, Oyster River and the New Hampshire median, by fiscal year',
    domain: [100000, 220000], ticks: [120000, 160000, 200000], axis: false,
    tickFmt: function (v) { return '$' + (v / 1000) + 'K'; },
    series: [
      { id: 'nh', get: function (r) { return r.co_sup_med; }, comp: true },
      { id: 'orc', get: function (r) { return r.co_sup; }, main: true }
    ],
    label: function (r) {
      if (r.co_sup == null) return { big: '—', sub: 'Not yet published by the NH DOE', delta: '', tag: 'Pending', prov: true, src: 'years', field: 'co_sup' };
      return { big: money(r.co_sup), sub: 'Superintendent salary', delta: 'NH median ' + money(r.co_sup_med) + ' · ' + signPct((r.co_sup / r.co_sup_med - 1) * 100), tag: r.fy === '2025-26' ? 'Preliminary' : 'Actual', prov: r.fy === '2025-26', src: 'years', field: 'co_sup' };
    },
    tip: function (r) {
      if (r.co_sup == null) return { lines: [['Superintendent salary', 'not yet published']], note: 'Appears when the DOE posts the year.' };
      var L = [];
      [['Superintendent', 'sup'], ['Assistant superintendent', 'asst'], ['Business administrator', 'ba']].forEach(function (p) {
        var a = r['co_' + p[1]], m = r['co_' + p[1] + '_med'];
        L.push([p[0], money(a) + ' (' + signPct((a / m - 1) * 100) + ')']);
        L.push(['NH median · rank', money(m) + ' · ' + r['co_' + p[1] + '_rk'] + ' of ' + r['co_' + p[1] + '_n']]);
      });
      return { lines: L,
        note: 'Annual salary of the SAU office position as reported to the NH DOE, before benefits; Oyster River is SAU #5. The NH median is the middle value among the SAUs that listed a figure that year, and the count shown is how many did, so it moves with who reports and not only with pay (in 2021-22 many SAUs listed “Not Provided” for assistant superintendent and business administrator). SAUs differ in size and some share a superintendent. The 2025-26 file is the DOE’s preliminary report. Source: NH DOE administration salary files.' };
    }
  };
  ROWS.ratio = {
    aria: 'Students per teacher, Oyster River and the New Hampshire total, by fiscal year',
    domain: [10.5, 13.2], ticks: [11, 12, 13], axis: false,
    tickFmt: function (v) { return String(v); },
    series: [
      { id: 'nh', get: function (r) { return r.ratio_state; }, comp: true },
      { id: 'orc', get: function (r) { return r.ratio; }, main: true }
    ],
    label: function (r) {
      if (r.ratio == null) return { big: '—', sub: 'Not yet published by the DOE', delta: '', tag: 'No data', prov: true, src: 'years', field: 'ratio' };
      return { big: r.ratio.toFixed(1), sub: 'Students per teacher', delta: r.ratio_state != null ? 'NH ' + r.ratio_state.toFixed(1) : 'NH total not in this year’s file', tag: 'Actual', prov: false, src: 'years', field: 'ratio' };
    },
    tip: function (r) {
      if (r.ratio == null) return { lines: [['Student-teacher ratio', 'not available']], note: 'The DOE publishes the Oct 1 ratio the following winter; nothing is published yet for this year.' };
      var L = [['Oyster River', r.ratio.toFixed(1) + ' students per teacher'], ['NH total', r.ratio_state != null ? r.ratio_state.toFixed(1) : 'not in file'], ];
      if (r.ratio_teachers != null) L.push(['Teachers (FTE)', r.ratio_teachers.toFixed(1)], ['Students counted', r.ratio_enr.toLocaleString('en-US')]);
      return { lines: L, note: 'The DOE counts students and teachers its own way, so the student count differs from the October 1 enrollment elsewhere on this page. Source: NH DOE student to teacher ratio files (iPlatform for 2022-23 on).' };
    }
  };

  function nodata(msg, field, src, tag) { return { big: '—', sub: msg, delta: '', tag: tag || 'No data', prov: true, src: src || 'years', field: field }; }
  function p1(v) { return v.toFixed(1) + '%'; }

  ROWS.lvlenr = {
    aria: 'October 1 enrollment by school level: kindergarten to grade 4, middle school and high school, by fiscal year',
    domain: [540, 900], ticks: [600, 700, 800], axis: false,
    tickFmt: function (v) { return String(v); },
    series: [
      { id: 'k4', get: function (r) { return r.en_k4; }, comp: true },
      { id: 'ms', get: function (r) { return r.en_ms; }, alt: 'square' },
      { id: 'hs', get: function (r) { return r.en_hs; }, main: true, prov: function (r) { return r.fy === '2026-27'; } }
    ],
    label: function (r) {
      if (r.en_hs == null) return nodata('Fall count not taken yet', 'en_hs', 'years', 'Pending');
      var pre = r.fy === '2026-27';
      return { big: num(r.en_hs), sub: 'High school students (grades 9 to 12)', delta: 'Middle ' + num(r.en_ms) + ' · K to 4 ' + num(r.en_k4), tag: pre ? 'Preliminary' : 'Actual', prov: pre, src: 'years', field: 'en_hs' };
    },
    tip: function (r) {
      if (r.en_hs == null) return { lines: [['Enrollment by level', 'not yet counted']], note: 'The October 1 count for this year has not been taken.' };
      var L = [['High school (9-12)', num(r.en_hs)], ['Middle school (5-8)', num(r.en_ms)], ['K to grade 4', num(r.en_k4)]];
      var rest = r.enrollment - r.en_hs - r.en_ms - r.en_k4;
      if (rest > 0) L.push(['Not itemized by level', num(rest)]);
      L.push(['Total', num(r.enrollment)]);
      return { lines: L, note: 'October 1 counts. K to 4 adds kindergarten and grades 1 to 4. From 2018-19 on the DOE district total is 25 to 34 students higher than the four levels add up to; the DOE does not say who they are. Source: NH DOE fall enrollment (iExplore).' };
    }
  };
  ROWS.fb = {
    money: true,
    aria: 'General Fund equity and trust-fund equity at June 30, by fiscal year',
    domain: [0, 3000000], ticks: [0, 1000000, 2000000], axis: false,
    tickFmt: function (v) { return v === 0 ? '$0' : '$' + (v / 1e6) + 'M'; },
    series: [
      { id: 'trust', get: function (r) { return r.fb_trust; }, alt: 'square' },
      { id: 'gen', get: function (r) { return r.fe_gen_end; }, main: true }
    ],
    label: function (r) {
      if (r.fe_gen_end == null) return nodata('DOE-25 for this year not yet filed', 'fe_gen_end', 'years', 'Pending');
      return { big: moneyM(r.fe_gen_end, 2), sub: 'General Fund balance at June 30', delta: 'Trust funds ' + moneyM(r.fb_trust, 2), tag: 'Reported', prov: false, src: 'years', field: 'fe_gen_end' };
    },
    tip: function (r) {
      if (r.fe_gen_end == null) {
        if (r.fy === '2025-26') { var mf = mode === 'cpi' ? r.f_cpi : (mode === 'eci' ? r.f_eci : 1); return { lines: [['Fund balance (DOE-25)', 'not yet filed'], ['Prelim. retained fund balance (July 1, 2026)', money(1260000 * mf)], ['Prelim. capital reserve trust funds (June 30, 2026)', money(2059405 * mf)]], note: 'The DOE-25 for 2025-26 is not filed yet. Preliminary figures are from the district’s June 30, 2026 financial report and October/November 2026 board packets (unaudited).' }; }
        return { lines: [['Fund balance', 'DOE-25 not yet filed']], note: 'The DOE-25 for this year has not been published.' };
      }
      var L = [['General Fund balance', money(r.fe_gen_end)], ['Reserved for prepaid expenses', money(r.fb_prep)], ['Reserved for amounts voted', money(r.fb_vote)], ['Reserved for encumbrances', money(r.fb_enc)], ['Unassigned fund balance retained', money(r.fb_ret)], ['Unassigned fund balance', money(r.fb_una)], ['Trust funds (capital reserves)', money(r.fb_trust)]];
      if (r.actual_recurring != null) L.push(['General Fund balance ÷ operating spending', p1(r.fe_gen_end / r.actual_recurring * 100)]);
      return { lines: L, note: 'NH DOE DOE-25 balance sheet at June 30, the General Fund column, with the trust-fund column shown separately. The audited statements fold the trust funds into the General Fund, which is why the audit’s “general fund balance” is higher ' + (r.fb_audit != null ? '(this year: audit ' + moneyM(r.fb_audit, 2) + '; DOE-25 General Fund ' + moneyM(r.fe_gen_end, 2) + ' plus trust funds ' + moneyM(r.fb_trust, 2) + ' = ' + moneyM(r.fe_gen_end + r.fb_trust, 2) + ')' : '(the audit for this year is not posted)') + '; the audit and the DOE-25 also differ on the direction of change in some years (see CONFLICTS.md). The lines are labeled as the DOE-25 labels them.' };
    }
  };
  ROWS.debt = {
    money: true,
    aria: 'Long-term obligations at June 30: bonds and loans, and the total with the net pension and retiree health liabilities, by fiscal year',
    domain: [0, 110000000], ticks: [0, 25000000, 50000000, 75000000, 100000000], axis: false,
    tickFmt: function (v) { return v === 0 ? '$0' : '$' + (v / 1e6) + 'M'; },
    series: [
      { id: 'bonds', get: function (r) { return r.debt_bonds; }, alt: 'square' },
      { id: 'tot', get: function (r) { return r.debt_total; }, main: true }
    ],
    label: function (r) {
      if (r.debt_total == null) return nodata('Audit for this year not yet posted', 'debt_total', 'years', 'Pending');
      var ds = r.ds_tot != null ? ' · next year’s bond payment ' + moneyM(r.ds_tot, 2) : '';
      return { big: moneyM(r.debt_total, 1), sub: 'Bonds, net pension and retiree health liabilities at June 30', delta: 'Bonds and loans ' + moneyM(r.debt_bonds, 1) + ds, tag: 'Audited', prov: false, src: 'years', field: 'debt_total' };
    },
    tip: function (r) {
      if (r.debt_total == null) return { lines: [['Long-term obligations', 'not yet posted']], note: 'The audit for this year has not been posted. The district’s audits are on orcsd.org under Business Office.' };
      var L = [['Bonds and loans payable', money(r.debt_bonds)], ['Net pension liability', money(r.debt_pension)], ['Net retiree health (OPEB) liability', money(r.debt_opeb)], ['Total', money(r.debt_total)], ['Total net position', money(r.netpos)]];
      if (r.ds_tot != null) L.push(['Bond payment due next year', money(r.ds_tot) + (r.actual_recurring ? ' (' + (100 * r.ds_tot / r.actual_recurring).toFixed(1) + '% of spending)' : '')]);
      if (r.debt_int != null) L.push(['Interest expense for the year', money(r.debt_int)]);
      if (r.debt_comp != null) L.push(['Accrued leave (GASB 101; not in total)', money(r.debt_comp)]);
      if (r.netpos_open != null) L.push(['Opening net position (restated)', money(r.netpos_open)], ['Change in net position', money(r.netpos_chg)]);
      return { lines: L, note: 'From the audited statement of net position at June 30. The pension liability is the district’s share of the NH Retirement System shortfall and the retiree health liability is an actuarial estimate; both move with market and assumption changes, not only with district decisions. Net position is negative mainly because of those two liabilities (and, from FY2025, accrued leave). Source: ORCSD audited financial statements.' + (r.netpos_open != null ? ' For FY2025 the audit lowered the opening net position by ' + money(-r.netpos_restate) + ', of which ' + money(-r.netpos_gasb101) + ' is a new accounting standard (GASB 101) that puts accrued vacation and sick leave on the statement; during the year itself net position ' + (r.netpos_chg < 0 ? 'fell ' : 'rose ') + money(Math.abs(r.netpos_chg)) + '. The total above leaves out that new line so the years stay comparable.' : '') };
    }
  };
  function p2(v) { return v.toFixed(2) + '%'; }
  ROWS.nhrs = {
    money: true,
    aria: 'ORCSD net pension liability and net retiree health (medical subsidy) liability in the NH Retirement System, by fiscal year',
    domain: [0, 50000000], ticks: [0, 25000000, 50000000], axis: false,
    tickFmt: function (v) { return v === 0 ? '$0' : '$' + (v / 1e6) + 'M'; },
    series: [
      { id: 'onl', get: function (r) { return r.nhrs_onl; }, alt: 'square' },
      { id: 'npl', get: function (r) { return r.nhrs_npl; }, main: true }
    ],
    label: function (r) {
      if (r.nhrs_npl == null) return nodata('NHRS report for this year not yet published', 'nhrs_npl', 'years', 'Pending');
      return { big: moneyM(r.nhrs_npl, 1), sub: 'Net pension liability, ORCSD’s share of the NH Retirement System', delta: p2(r.nhrs_share) + ' of the employer pool; employer contribution ' + moneyM(r.nhrs_con, 1), tag: 'Reported', prov: false, src: 'years', field: 'nhrs_npl' };
    },
    tip: function (r) {
      if (r.nhrs_npl == null) return { lines: [['NH Retirement System', 'not yet published']], note: 'NHRS has not yet published the employer schedules for this year. They are posted on the NHRS GASB reports page, usually in the following winter or spring.' };
      var L = [['Net pension liability', money(r.nhrs_npl)], ['Share of the NHRS employer pool', p2(r.nhrs_share)], ['Deferred outflows (pension)', money(r.nhrs_do)], ['Deferred inflows (pension)', money(r.nhrs_di)], ['Pension expense', money(r.nhrs_exp)], ['Employer pension contributions', money(r.nhrs_con)], ['Retiree health (medical subsidy) liability', money(r.nhrs_onl)], ['Share for the medical subsidy', p2(r.nhrs_oshare)], ['Retiree health expense', (r.nhrs_oexp < 0 ? '−' : '') + money(Math.abs(r.nhrs_oexp))], ['Employer retiree health contributions', money(r.nhrs_ocon)]];
      return { lines: L, note: 'From the NH Retirement System’s GASB 68 (pension) and GASB 75 (retiree health) schedules for “Oyster River Coop SD”, the teacher group. NHRS measures at June 30 and the district’s audit reports each figure one year later, so the value shown for fiscal year ending June 30, ' + (parseInt(String(r.fy).slice(0, 4), 10) + 1) + ' is the one NHRS measured at June 30, ' + parseInt(String(r.fy).slice(0, 4), 10) + '. The audit’s net pension liability is identical for FY2018 to FY2025; NHRS also gives FY2026 before that audit is posted. The medical subsidy is only part of the district’s retiree health liability (the district also reports its own plan), so it is not comparable with the total in the long-term obligations row. Both liabilities move with markets and actuarial assumptions, not only with district decisions.' };
    }
  };
  var BD = [['Mast Way', 'mastway'], ['Moharimet', 'moharimet'], ['Middle school', 'middle'], ['High school', 'high'], ['Special education', 'specialed'], ['SAU and administration', 'sau'], ['Transportation', 'transport'], ['Technology', 'technology'], ['Facilities', 'facilities']];
  BD.forEach(function (d) { MONEY.push('bd_a_' + d[1], 'bd_e_' + d[1]); });
  function kM(v) { return Math.abs(v) >= 1e6 ? (v < 0 ? '−' : '') + '$' + (Math.abs(v) / 1e6).toFixed(1) + 'M' : (v < 0 ? '−' : '') + '$' + Math.round(Math.abs(v) / 1e3) + 'K'; }
  ROWS.bvx = {
    money: true,
    aria: 'General Fund budget approved but not spent, by fiscal year',
    domain: [0, 1500000], ticks: [0, 500000, 1000000, 1500000], axis: false,
    tickFmt: function (v) { return v === 0 ? '$0' : v >= 1e6 ? '$' + (v / 1e6) + 'M' : '$' + (v / 1e3) + 'K'; },
    series: [{ id: 'un', get: function (r) { return r.bd_unspent; }, main: true }],
    label: function (r) {
      if (r.bd_unspent == null) return nodata('Actual spending not yet printed', 'bd_unspent', 'years', 'Pending');
      return { big: kM(r.bd_unspent), sub: 'General Fund approved but not spent', delta: p1(r.bd_unspent / r.bd_appr * 100) + ' of the approved budget', tag: 'Reported', prov: false, src: 'years', field: 'bd_unspent' };
    },
    tip: function (r) {
      if (r.bd_unspent == null) return { lines: [['Approved vs spent', 'not yet printed']], note: 'The annual report prints actual spending two years after the budget year.' };
      var L = [['Approved (General Fund)', money(r.bd_appr)], ['Actually spent', money(r.bd_exp)]];
      BD.forEach(function (d) { var a = r['bd_a_' + d[1]], e = r['bd_e_' + d[1]]; if (a != null && e != null) L.push([d[0], kM(e) + ' of ' + kM(a)]); });
      return { lines: L, note: 'General Fund only (debt service and food service are outside the table). Approved includes contract articles passed separately where the table counts them. From the General Fund Budget Comparison in the ORCSD annual reports; the audit’s General Fund spending differs slightly (see CONFLICTS.md).' };
    }
  };
  ROWS.dflt = {
    money: true,
    aria: 'Operating budget above or below the default budget, by fiscal year',
    domain: [-1000000, 2200000], ticks: [0, 1000000, 2000000], axis: false,
    tickFmt: function (v) { return v === 0 ? '$0' : '$' + (v / 1e6) + 'M'; },
    series: [{ id: 'gap', get: function (r) { return r.dflt_gap; }, main: true }],
    label: function (r) {
      if (r.dflt_gap == null) return nodata('No default budget on file', 'dflt_gap', 'years', 'Pending');
      return { big: (r.dflt_gap < 0 ? '−' : '+') + kM(Math.abs(r.dflt_gap)).replace('−', ''), sub: 'Proposed operating budget versus the default budget', delta: 'Default ' + moneyM(r.dflt, 1), tag: 'Warrant', prov: false, src: 'years', field: 'dflt_gap' };
    },
    tip: function (r) {
      if (r.dflt_gap == null) return { lines: [['Default budget', 'not on file']], note: 'The default budget is printed with each warrant.' };
      var L = [['Operating budget (all funds)', money(r.budget)], ['Default budget', money(r.dflt)], ['Difference', money(r.dflt_gap)], ['General Fund', money(r.f10)], ['Food service', money(r.f21)], ['Federal funds', money(r.f22)], ['Pass-through', money(r.f23)]];
      return { lines: L, note: 'The default budget is what applies if the operating budget article fails: last year’s appropriation adjusted for legal and contractual obligations and one-time items (RSA 40:13). The vote decides between the two. Source: the operating budget warrant article in the ORCSD annual reports.' };
    }
  };
  ROWS.timp = {
    aria: 'The district’s estimated change in the local school tax rate per $1,000 from the proposed budget, Durham, Lee and Madbury, by fiscal year',
    domain: [-1, 2.5], ticks: [0, 1, 2], axis: false,
    tickFmt: function (v) { return '$' + v; },
    series: [
      { id: 'mad', get: function (r) { return r.ti_mad; }, comp: true },
      { id: 'lee', get: function (r) { return r.ti_lee; }, alt: 'square' },
      { id: 'dur', get: function (r) { return r.ti_dur; }, main: true }
    ],
    label: function (r) {
      if (r.ti_dur == null) return nodata('No estimate printed', 'ti_dur', 'years', 'None');
      function s2(v) { return (v < 0 ? '−$' : '+$') + Math.abs(v).toFixed(2); }
      return { big: s2(r.ti_dur), sub: 'Estimated change in the local school rate per $1,000, Durham', delta: 'Lee ' + s2(r.ti_lee) + ' · Madbury ' + s2(r.ti_mad), tag: 'Estimate', prov: true, src: 'years', field: 'ti_dur' };
    },
    tip: function (r) {
      if (r.ti_dur == null) return { lines: [['Estimated impact', 'not printed']], note: 'Each annual report prints the estimate for the next budget year.' };
      function s2(v) { return v == null ? 'not yet set' : (v < 0 ? '−$' : '+$') + Math.abs(v).toFixed(2); }
      function ln(n, e, a) { return [n, 'est. ' + s2(e) + ' · actual ' + s2(a)]; }
      return { lines: [ln('Durham', r.ti_dur, r.ta_dur), ln('Lee', r.ti_lee, r.ta_lee), ln('Madbury', r.ti_mad, r.ta_mad)], note: 'Estimated: the rate the district printed for the proposed budget minus the current rate, with assessed value held fixed. Actual: the state’s local school rate minus the previous year’s, which also moves with revaluations and state grants. Source: Tax Rate Impacts in the ORCSD annual reports; NH DOE and DRA rates.' };
    }
  };
  ROWS.cls = {
    aria: 'Average class size in grades 1 to 4 at Mast Way and Moharimet compared with the New Hampshire average, by fiscal year',
    domain: [14, 22], ticks: [14, 18, 22], axis: false,
    tickFmt: function (v) { return String(v); },
    series: [
      { id: 'nh', get: function (r) { return r.cs_doe_nh; }, comp: true },
      { id: 'orc', get: function (r) { return r.cs_doe; }, main: true }
    ],
    label: function (r) {
      if (r.cs_doe == null) return nodata('The DOE has not published this year', 'cs_doe', 'years');
      return { big: r.cs_doe.toFixed(1), sub: 'Students per class, grades 1 to 4 (NH DOE)', delta: 'NH ' + r.cs_doe_nh.toFixed(1) + (r.sc_mw_cs != null ? ' · Mast Way ' + r.sc_mw_cs.toFixed(1) + ' · Moharimet ' + r.sc_mo_cs.toFixed(1) : ''), tag: 'Actual', prov: false, src: 'years', field: 'cs_doe' };
    },
    tip: function (r) {
      if (r.cs_doe == null) return { lines: [['Class size', 'not yet published']], note: 'The DOE publishes class sizes (as of October 1) the following winter; nothing is published yet for this year.' };
      var L = [['Oyster River (NH DOE)', r.cs_doe.toFixed(1)], ['New Hampshire (NH DOE)', r.cs_doe_nh.toFixed(1)]];
      if (r.sc_mw_cs != null) L.push(['Mast Way · Moharimet (NH DOE)', r.sc_mw_cs.toFixed(1) + ' · ' + r.sc_mo_cs.toFixed(1)]);
      if (r.cs_mw12 != null) L.push(['Grades 1-2: Mast Way · Moharimet', r.cs_mw12.toFixed(1) + ' · ' + r.cs_mo12.toFixed(1)], ['Grades 3-4: Mast Way · Moharimet', r.cs_mw34.toFixed(1) + ' · ' + r.cs_mo34.toFixed(1)], ['NH grades 1-2 · 3-4 (annual report)', r.cs_st12.toFixed(1) + ' · ' + r.cs_st34.toFixed(1)]);
      return { lines: L, note: 'District, school and state class sizes from NH DOE iExplore (Average Class Size, grades 1 to 4; the middle school is not reported). Grade-band figures are from the NH DOE iPlatform Average Class Size report and ORCSD annual reports.' };
    }
  };
  ROWS.sat = {
    aria: 'Average SAT score (reading and writing plus math) at Oyster River High School compared with New Hampshire, by fiscal year',
    domain: [960, 1180], ticks: [1000, 1080, 1160], axis: false,
    tickFmt: function (v) { return String(v); },
    series: [
      { id: 'nh', get: function (r) { return r.sat_nh_tot; }, comp: true },
      { id: 'orc', get: function (r) { return r.sat_tot; }, main: true }
    ],
    label: function (r) {
      if (r.sat_tot == null) return nodata('Not yet reported', 'sat_tot', 'derived');
      var gr = r.grad4 != null ? ' · 4-yr graduation ' + p1(r.grad4) : '';
      var cl = r.col4 != null ? ' · 4-yr college ' + p1(r.col4) : '';
      return { big: String(r.sat_tot), sub: 'Average SAT, reading and writing + math', delta: 'NH ' + r.sat_nh_tot + gr + cl, tag: 'Actual', prov: false, src: 'derived', field: 'sat_tot' };
    },
    tip: function (r) {
      if (r.sat_tot == null) return { lines: [['SAT', 'not yet reported']], note: 'The high school counseling office reports scores after each spring test.' };
      var L = [['ORHS reading and writing', String(r.sat_rw)], ['ORHS math', String(r.sat_m)], ['NH reading and writing', String(r.sat_rw_nh)], ['NH math', String(r.sat_m_nh)]];
      if (r.grad4 != null) L.push(['Four-year graduation rate', p1(r.grad4)]);
      if (r.col4 != null) L.push(['Entering a four-year college', p1(r.col4) + ' (NH ' + p1(r.col4_nh) + ')']);
      return { lines: L, note: 'Section scores run 200 to 800, so the total runs 400 to 1600. Which students test differs from year to year, so compare trends with care. National averages printed in the report are left out because the 2019 figures do not match the College Board’s. The NH figures are the College Board’s New Hampshire report for all graduates who took the SAT, not the (different) figures the district prints. Source: ORHS counseling, as printed in the ORCSD annual reports; NH: College Board NH SAT annual reports.' };
    }
  };
  ROWS.coll = {
    aria: 'Share of Oyster River graduates entering a four-year college, compared with New Hampshire, by fiscal year',
    domain: [40, 80], ticks: [50, 60, 70], axis: false,
    tickFmt: function (v) { return v + '%'; },
    series: [
      { id: 'nh', get: function (r) { return r.col4_nh; }, comp: true },
      { id: 'orc', get: function (r) { return r.col4; }, main: true }
    ],
    label: function (r) {
      if (r.col4 == null) return nodata('Not yet reported', 'col4');
      return { big: p1(r.col4), sub: 'Graduates entering a four-year college', delta: 'NH ' + p1(r.col4_nh), tag: 'Actual', prov: false, src: 'years', field: 'col4' };
    },
    tip: function (r) {
      if (r.col4 == null) return { lines: [['After graduation', 'not yet reported']], note: 'The DOE reports plans for each graduating class about a year later.' };
      function ln(a, b) { return a.toFixed(1) + '% (NH ' + b.toFixed(1) + '%)'; }
      return { lines: [['Four-year college', ln(r.col4, r.col4_nh)], ['Other post-secondary', ln(r.coll, r.coll_nh)], ['Working', ln(r.colw, r.colw_nh)], ['Armed forces', ln(r.colm, r.colm_nh)]], note: 'Plans of all students who completed high school that year. The few who are unemployed, returning to school or unknown are left out, so the lines do not add to 100%. Source: NH DOE high school completers, as printed in the ORCSD annual reports.' };
    }
  };
  ROWS.sped = {
    aria: 'Students receiving special education services as a share of October 1 enrollment, by fiscal year',
    domain: [11, 18], ticks: [12, 14, 16], axis: false,
    tickFmt: function (v) { return v + '%'; },
    series: [{ id: 'sp', get: function (r) { return r.sp_share; }, main: true }],
    label: function (r) {
      if (r.sp_share == null) return nodata('Fall count not taken yet', 'sp_share', 'derived', 'Pending');
      return { big: p1(r.sp_share), sub: 'Students receiving special education', delta: num(r.sp_tot) + ' students', tag: 'Actual', prov: false, src: 'derived', field: 'sp_share' };
    },
    tip: function (r) {
      if (r.sp_share == null) return { lines: [['Special education', 'not yet counted']], note: '' };
      return { lines: [['Elementary', num(r.sp_el)], ['Middle school', num(r.sp_ms)], ['High school', num(r.sp_hs)], ['Out of district, ages 3-5', num(r.sp_o35)], ['Out of district, ages 6-21', num(r.sp_o621)], ['Total', num(r.sp_tot)]], note: 'Students receiving services on October 1, from the district’s special education office. The share divides by October 1 enrollment, and the total includes preschoolers and out-of-district placements, so it is an approximation.' };
    }
  };
  ROWS.frl = {
    aria: 'Students eligible for free or reduced-price lunch as a share of October 1 enrollment, by fiscal year',
    domain: [3, 11], ticks: [4, 6, 8, 10], axis: false,
    tickFmt: function (v) { return v + '%'; },
    series: [{ id: 'frl', get: function (r) { return r.frl_share; }, main: true }],
    label: function (r) {
      if (r.frl_share == null) return nodata('Not yet counted', 'frl_share', 'derived', 'Pending');
      return { big: p1(r.frl_share), sub: 'Eligible for free or reduced lunch', delta: num(r.frl) + ' students', tag: 'Actual', prov: false, src: 'derived', field: 'frl_share' };
    },
    tip: function (r) {
      if (r.frl_share == null) return { lines: [['Lunch eligibility', 'not yet counted']], note: '' };
      return { lines: [['Eligible students', num(r.frl)], ['Share of enrollment', p1(r.frl_share)]], note: 'Eligibility is based on household income. It also drives part of the state’s adequacy aid. Source: NH DOE, October 1 counts as printed in the ORCSD annual reports.' };
    }
  };
  ROWS.ell = {
    aria: 'English language learners as a share of October 1 enrollment, by fiscal year',
    domain: [1, 3], ticks: [1.5, 2, 2.5], axis: false,
    tickFmt: function (v) { return v + '%'; },
    series: [{ id: 'ell', get: function (r) { return r.ell_share; }, main: true }],
    label: function (r) {
      if (r.ell_share == null) return nodata('Not yet counted', 'ell_share', 'derived', 'Pending');
      return { big: p1(r.ell_share), sub: 'Students learning English', delta: num(r.ell) + ' students', tag: 'Actual', prov: false, src: 'derived', field: 'ell_share' };
    },
    tip: function (r) {
      if (r.ell_share == null) return { lines: [['English learners', 'not yet counted']], note: '' };
      return { lines: [['Oyster River', num(r.ell) + ' students'], ['New Hampshire', num(r.ell_nh) + ' students'], ['Share of ORCSD enrollment', p1(r.ell_share)]], note: 'Students eligible for English language assistance. Source: NH DOE, as printed in the ORCSD annual reports.' };
    }
  };
  ROWS.efa = {
    aria: 'Education Freedom Account students living in Durham, Lee and Madbury, by fiscal year',
    domain: [0, 120], ticks: [0, 25, 50, 75, 100], axis: false,
    tickFmt: function (v) { return String(v); },
    series: [{ id: 'efa', get: function (r) { return r.efa_tot; }, main: true }],
    label: function (r) {
      if (r.efa_tot == null) return nodata(r.fy < '2021-22' ? 'Program began in 2021-22' : 'Not yet reported', 'efa_tot', 'derived');
      return { big: num(r.efa_tot), sub: 'Residents using Education Freedom Accounts', delta: 'Durham ' + num(r.efa_dur) + ' · Lee ' + num(r.efa_lee) + ' · Madbury ' + num(r.efa_mad) + (r.efa_aid != null ? ' · state grant ' + money(r.efa_aid) : ''), tag: 'Actual', prov: false, src: 'derived', field: 'efa_tot' };
    },
    tip: function (r) {
      if (r.efa_tot == null) return { lines: [['Education Freedom Accounts', 'none before 2021-22']], note: '' };
      var L = [['Durham', r.efa_dur.toFixed(1)], ['Lee', r.efa_lee.toFixed(1)], ['Madbury', r.efa_mad.toFixed(1)], ['State cost of an adequate education for them', money(r.efa_aid)]];
      if (r.efa_po != null) L.push(['EFA phase-out grant paid to ORCSD', money(r.efa_po)]);
      return { lines: L, note: 'Residents of the three towns who hold an account, from the DOE’s by-municipality reports (dated June 2022 to October 2026). Early reports count part-year students in proportion, so years are not strictly comparable. Not every account holder left an Oyster River school.' };
    }
  };
  ROWS.drop = {
    aria: 'Oyster River students who dropped out, by fiscal year',
    domain: [0, 5], ticks: [0, 2, 4], axis: false,
    tickFmt: function (v) { return String(v); },
    series: [{ id: 'dr', get: function (r) { return r.drop; }, main: true }],
    label: function (r) {
      if (r.drop == null) return nodata('Not yet reported', 'drop');
      var rt = r.drop_rate != null ? 'Rate ' + r.drop_rate.toFixed(2) + '% (NH ' + r.drop_rate_nh.toFixed(2) + '%)' : '';
      return { big: String(r.drop), sub: 'Students who dropped out', delta: rt + (r.drop_nh != null ? (rt ? ' · ' : '') + 'NH ' + num(r.drop_nh) + ' students' : ''), tag: 'Actual', prov: false, src: 'years', field: 'drop' };
    },
    tip: function (r) {
      if (r.drop == null) return { lines: [['Dropouts', 'not yet reported']], note: '' };
      var L = [['Oyster River count', String(r.drop)]];
      if (r.drop_rate != null) L.push(['Oyster River dropout rate (NH DOE)', r.drop_rate.toFixed(2) + '%'], ['New Hampshire dropout rate (NH DOE)', r.drop_rate_nh.toFixed(2) + '%']);
      if (r.drop_nh != null) L.push(['New Hampshire count (all districts)', num(r.drop_nh)]);
      return { lines: L, note: 'Annual dropout rate from NH DOE iExplore (grades 9 to 12), and counts of students who left during the year or did not return by October 2. Source: NH DOE iExplore and ORCSD annual reports.' };
    }
  };
  ROWS.ctc = {
    aria: 'Oyster River High School students attending the Tri-City Career Technology Center, by fiscal year',
    domain: [0, 110], ticks: [0, 25, 50, 75, 100], axis: false,
    tickFmt: function (v) { return String(v); },
    series: [{ id: 'ctc', get: function (r) { return r.ctc; }, main: true }],
    label: function (r) {
      if (r.ctc == null) return nodata('Not yet reported', 'ctc');
      var d = (r.tuit_voc != null && r.trans_voc != null) ? 'Vocational tuition ' + money(r.tuit_voc) + ' · transport ' + money(r.trans_voc) : '';
      return { big: String(r.ctc), sub: 'High school students in career technology', delta: d, tag: 'Actual', prov: false, src: 'years', field: 'ctc' };
    },
    tip: function (r) {
      if (r.ctc == null) return { lines: [['Career technology', 'not yet reported']], note: '' };
      var L = [['Students at Tri-City CTE', String(r.ctc)]];
      if (r.tuit_voc != null) L.push(['Vocational tuition paid (DOE-25)', money(r.tuit_voc)]);
      if (r.trans_voc != null) L.push(['Vocational transportation (DOE-25)', money(r.trans_voc)]);
      if (r.cte_tt != null) L.push(['State CTE transportation aid (NH DOE)', money(r.cte_tt)]);
      return { lines: L, note: 'Students attending the Tri-City Career Technology Centers (Dover, Rochester, Somersworth). Vocational tuition and transportation are from the district’s DOE-25 filing, and state transportation aid is from the NH DOE Career and Technical Education aid reports.' };
    }
  };
  ROWS.tdeg = {
    aria: 'Share of Oyster River professional staff with a master’s degree or higher, compared with New Hampshire, by fiscal year',
    domain: [55, 90], ticks: [60, 70, 80], axis: false,
    tickFmt: function (v) { return v + '%'; },
    series: [
      { id: 'nh', get: function (r) { return r.td_adv_nh; }, comp: true },
      { id: 'orc', get: function (r) { return r.td_adv; }, main: true }
    ],
    label: function (r) {
      if (r.td_adv == null) return nodata(r.fy === '2019-20' ? 'Not printed for 2019-20' : 'Not yet reported', 'td_adv', 'derived');
      return { big: p1(r.td_adv), sub: 'Teachers with a master’s degree or higher', delta: 'NH ' + p1(r.td_adv_nh), tag: 'Actual', prov: false, src: 'derived', field: 'td_adv' };
    },
    tip: function (r) {
      if (r.td_adv == null) return { lines: [['Teacher degrees', 'not available']], note: '' };
      return { lines: [['Bachelor’s only', r.td_b.toFixed(1) + '% (NH ' + r.td_b_nh.toFixed(1) + '%)'], ['Master’s', r.td_m.toFixed(1) + '% (NH ' + r.td_m_nh.toFixed(1) + '%)'], ['Beyond master’s', r.td_x.toFixed(1) + '% (NH ' + r.td_x_nh.toFixed(1) + '%)']], note: 'Share of full-time-equivalent professionals: teachers, guidance, special education, library and nursing staff. Source: NH DOE, as printed in the ORCSD annual reports.' };
    }
  };
  ROWS.texp = {
    aria: 'Share of Oyster River educators counted as experienced by the NH DOE, compared with New Hampshire, by fiscal year',
    domain: [80, 96], ticks: [82, 88, 94], axis: false,
    tickFmt: function (v) { return v + '%'; },
    series: [
      { id: 'nh', get: function (r) { return r.exp_doe_nh; }, comp: true },
      { id: 'orc', get: function (r) { return r.exp_doe; }, main: true }
    ],
    label: function (r) {
      if (r.exp_doe == null) return nodata('Not yet published by the NH DOE', 'exp_doe', 'years');
      var tx = r.tx_tot != null ? ' · ' + r.tx_tot + ' staff with 14+ years' : '';
      return { big: p1(r.exp_doe), sub: 'Experienced educators (NH DOE)', delta: 'NH ' + p1(r.exp_doe_nh) + tx, tag: 'Actual', prov: false, src: 'years', field: 'exp_doe' };
    },
    tip: function (r) {
      if (r.exp_doe == null) return { lines: [['Experienced educators', 'not available']], note: '' };
      var xl = [['Oyster River (NH DOE)', p1(r.exp_doe)], ['New Hampshire (NH DOE)', r.exp_doe_nh != null ? p1(r.exp_doe_nh) : 'not reported']].concat(schLines(r, 'exp', p1));
      if (r.tx_tot != null) xl.push(['District count, 14+ years of experience', r.tx_tot + ' (MW ' + r.tx_mw + ' · MO ' + r.tx_mo + ' · MS ' + r.tx_ms + ' · HS ' + r.tx_hs + ')']);
      return { lines: xl, note: 'Share of educators counted as experienced in the NH DOE iExplore dashboard (district, state and by school). The last line is the district’s own count of professional staff with 14 or more years of experience from the ORCSD annual reports.' };
    }
  };
  ROWS.attlvl = {
    aria: 'Attendance rate averaged across school levels, Oyster River and New Hampshire, by fiscal year',
    domain: [89, 99], ticks: [90, 93, 96, 99], axis: false,
    tickFmt: function (v) { return v + '%'; },
    series: [
      { id: 'nh', get: function (r) { return r.at_s; }, comp: true },
      { id: 'orc', get: function (r) { return r.at_d; }, main: true }
    ],
    label: function (r) {
      if (r.at_d == null) return nodata(r.atx_k != null ? 'Printed in the report but not plotted' : 'Not yet reported', 'at_d', 'derived');
      return { big: p1(r.at_d), sub: 'Attendance, average of four school levels', delta: 'NH ' + p1(r.at_s), tag: 'Actual', prov: false, src: 'derived', field: 'at_d' };
    },
    tip: function (r) {
      if (r.at_d == null) {
        if (r.atx_k == null) return { lines: [['Attendance by level', 'not yet reported']], note: '' };
        return { lines: [['Printed in the report', r.atx_k + '% K · ' + r.atx_e + '% elementary · ' + r.atx_m + '% middle · ' + r.atx_h + '% high']], note: r.fy === '2023-24' ? 'The district’s report prints exactly the same figures for 2022-23 and 2023-24, for the district and for the state, so this year looks like a repeat.' : 'These figures jump to about 98% for both the district and the state, which looks like a change in how the DOE measures attendance, so they are not compared with earlier years.' };
      }
      function ln(a, b) { return a.toFixed(1) + '% (NH ' + b.toFixed(1) + '%)'; }
      return { lines: [['Kindergarten', ln(r.at_k, r.at_k_nh)], ['Elementary', ln(r.at_e, r.at_e_nh)], ['Middle school', ln(r.at_m, r.at_m_nh)], ['High school', ln(r.at_h, r.at_h_nh)]], note: 'Actual attendance divided by membership, by level. The line is the simple average of the four levels. Source: NH DOE, as printed in the ORCSD annual reports.' };
    }
  };
  ROWS.proj = {
    aria: 'Actual October 1 enrollment compared with NESDEC and district planning committee projections, by fiscal year',
    domain: [1950, 2200], ticks: [2000, 2100, 2200], axis: false,
    tickFmt: function (v) { return num(v); },
    series: [
      { id: 'lrpc', get: function (r) { return r.pr_lrpc; }, comp: true },
      { id: 'nes', get: function (r) { return r.pr_nes; }, alt: 'square' },
      { id: 'act', get: function (r) { return r.enrollment; }, main: true }
    ],
    label: function (r) {
      if (r.pr_nes == null && r.pr_lrpc == null) return { big: r.enrollment != null ? num(r.enrollment) : '—', sub: 'Enrollment, no projection printed for this year', delta: '', tag: r.enrollment != null ? 'Actual' : 'No data', prov: r.enrollment == null, src: 'years', field: 'enrollment' };
      var act = function (p, who) { return r.enrollment != null ? 'Actual ' + num(r.enrollment) + ' (' + signPct((r.enrollment / p - 1) * 100) + ' vs ' + who + ')' : ''; };
      if (r.pr_nes == null) return { big: num(r.pr_lrpc), sub: 'District committee projected enrollment, K-12', delta: act(r.pr_lrpc, 'committee'), tag: 'Projection', prov: true, src: 'years', field: 'pr_lrpc' };
      var d = r.enrollment != null ? ' · ' + act(r.pr_nes, 'NESDEC') : '';
      return { big: num(r.pr_nes), sub: 'NESDEC projected enrollment, K-12', delta: 'District committee ' + num(r.pr_lrpc) + d, tag: 'Projection', prov: true, src: 'years', field: 'pr_nes' };
    },
    tip: function (r) {
      if (r.pr_nes == null && r.pr_lrpc == null) return { lines: [['Projections', 'none printed for this year']], note: 'The district’s annual reports print projections for 2018-19 to 2027-28.' };
      var L = [];
      if (r.pr_nes != null) L.push(['NESDEC projection', num(r.pr_nes)]);
      if (r.pr_lrpc != null) L.push(['District committee projection', num(r.pr_lrpc)]);
      if (r.enrollment != null) L.push(['Actual October 1', num(r.enrollment)]);
      return { lines: L, note: 'Each year shows the latest projection printed before that school year began, from the district’s 2018 to 2024 annual reports. NESDEC is the New England School Development Council, which the district uses for enrollment forecasts; its tables appear in the 2021 to 2024 reports only. The committee is the district’s Long Range Planning Committee. The 2024 report repeats the 2023 tables, and the 2025 and 2026 reports print none. For 2027-28 NESDEC projected 2,177 and the committee 1,981. The report prints the committee’s 2025-26 figure as 4,988, treated here as 1,988.' };
    }
  };
  ROWS.lvlenr.chg = { get: function (r) { return r.en_hs; }, kind: 'pct', note: 'high school' };
  ROWS.fb.chg = { get: function (r) { return r.fe_gen_end; }, kind: 'pct', note: 'General Fund balance' };
  ROWS.rsa = {
    money: true,
    aria: 'Special education expenditures and the state and federal revenue that offsets them, by fiscal year',
    domain: [0, 14000000], ticks: [0, 5000000, 10000000], axis: false,
    tickFmt: function (v) { return v === 0 ? '$0' : '$' + (v / 1e6) + 'M'; },
    series: [
      { id: 'rev', get: function (r) { return r.rsd_rev; }, alt: 'square' },
      { id: 'tot', get: function (r) { return r.rsd_tot; }, main: true }
    ],
    label: function (r) {
      if (r.rsd_tot == null) return nodata('DOE-25 for this year not yet filed', 'rsd_tot', 'years', 'Pending');
      var sh = r.actual_recurring ? ' (' + p1(r.rsd_tot / r.actual_recurring * 100) + ' of operating spending)' : '';
      var sw = r.swd != null ? ' · ' + p1(r.swd) + ' of students have IEPs (NH ' + p1(r.swd_nh) + ')' : '';
      return { big: moneyM(r.rsd_tot, 1), sub: 'Special education expenditures, all functions' + sh, delta: 'Net after aid and grants ' + moneyM(r.rsd_net, 1) + sw, tag: 'Reported', prov: false, src: 'years', field: 'rsd_tot' };
    },
    tip: function (r) {
      if (r.rsd_tot == null) return { lines: [['Special education', 'DOE-25 not yet filed']], note: 'The DOE-25 for this year has not been published.' };
      var L = [['Instruction', money(r.rsd_ins)], ['Related services', money(r.rsd_rel)], ['Administration', money(r.rsd_adm)], ['Legal', money(r.rsd_leg)], ['Transportation', money(r.rsd_trn)], ['Tuition to other schools', money(r.rsd_tui)], ['Total expenditures', money(r.rsd_tot)],
               ['State special education aid', money(r.rsd_aid)], ['Disabilities programs (IDEA, federal)', money(r.rsd_idea)], ['Medicaid distributions', money(r.rsd_med)], ['Total revenues', money(r.rsd_rev)], ['Net cost to the district', money(r.rsd_net)]];
      if (r.spec_pps != null) L.push(['Classroom special programs (1200) per pupil · share', money(r.spec_pps) + ' · ' + pct1(r.spec_share) + (r.nh_spec_sh != null ? ' (NH ' + pct1(r.nh_spec_sh) + ')' : '')]);
      if (r.swd != null) L.push(['Students with IEPs (ORCSD · NH)', p1(r.swd) + ' · ' + p1(r.swd_nh)]);
      return { lines: L, note: 'NH DOE DOE-25: the detailed special education expenditure page (page 21: instruction, related services, administration, legal, transportation, for handicapped and disabled students only), special-program tuition from page 22, and revenue accounts 3230, 4570 and 4580. The district’s own RSA 32:11-a table in its annual reports uses the same revenue and the same related services and transportation lines but a different instruction figure (see CONFLICTS.md).' };
    }
  };
  ROWS.fnmix = {
    aria: 'Share of operating spending by major category: instruction, buildings and buses, administration and business, and student and staff support, by fiscal year',
    split: [8, 22, 54, 66], ticks: [10, 20, 55, 65], axis: false,
    tickFmt: function (v) { return v + '%'; },
    series: [
      { id: 'supp', get: function (r) { return r.supp_share; }, sym: 'tri' },
      { id: 'adm', get: function (r) { return r.adm_share; }, comp: true },
      { id: 'ops', get: function (r) { return r.ops_share; }, alt: 'square' },
      { id: 'instr', get: function (r) { return r.instr_share; }, main: true }
    ],
    label: function (r) {
      if (r.instr_share == null) return nodata('DOE-25 for this year not yet filed', 'instr_share', 'derived', 'Pending');
      return {
        big: pct1(r.instr_share),
        sub: 'Instruction (' + moneyM(r.instr_amt, 1) + ' of ' + moneyM(r.actual_recurring, 1) + ' operating spending)',
        delta: 'Buildings, buses & debt int. ' + pct1(r.ops_share) + ' (' + moneyM(r.ops_amt, 1) + ') · Admin ' + pct1(r.adm_share) + ' (' + moneyM(r.adm_amt, 1) + ') · Support ' + pct1(r.supp_share) + ' (' + moneyM(r.supp_amt, 1) + ')',
        tag: 'Actual', prov: false, src: 'derived', field: 'instr_share'
      };
    },
    tip: function (r) {
      if (r.instr_share == null) return { lines: [['Spending by category', 'not yet filed']], note: 'Appears after the district files its DOE-25.' };
      function ln(name, amt, sh) { return [name, sh.toFixed(1) + '% · ' + moneyM(amt, 2)]; }
      return {
        lines: [
          ln('Instruction (regular, special, vocational, other)', r.instr_amt, r.instr_share),
          ['  Regular · special programs (1100 · 1200)', moneyM(r.fn_reg, 2) + ' · ' + moneyM(r.fn_spec, 2)],
          ln('Buildings, buses, debt interest & food', r.ops_amt, r.ops_share),
          ['  Plant · buses · debt int. · food', moneyM(r.fn_plant, 2) + ' · ' + moneyM(r.fn_trans, 2) + ' · ' + moneyM(r.fn_bint, 2) + ' · ' + moneyM(r.fn_food, 2)],
          ln('Administration & business (2300–2500, 2800)', r.adm_amt, r.adm_share),
          ln('Student & staff support (guidance, health, library)', r.supp_amt, r.supp_share),
          ['Total operating spending', '100.0% · ' + moneyM(r.actual_recurring, 2)]
        ],
        note: 'Share of recurring operating expenditures from the DOE-25 District Profile, grouped into the four standard functional areas (excludes construction and bond principal). Dollar amounts adjust with the inflation switch. Source: NH DOE DOE-25 filings.'
      };
    }
  };
  ROWS.fnmix.chg = { get: function (r) { return r.instr_share; }, kind: 'pts', dec: true, note: 'instruction share' };
  ROWS.rsa.chg = { get: function (r) { return r.rsd_tot; }, kind: 'pct', note: 'special education spending' };
  ROWS.gfo = {
    money: true,
    aria: 'General Fund expenditures: salaries and benefits, and everything else, by fiscal year',
    domain: [0, 56000000], ticks: [0, 20000000, 40000000], axis: false,
    tickFmt: function (v) { return v === 0 ? '$0' : '$' + (v / 1e6) + 'M'; },
    series: [
      { id: 'np', get: function (r) { return r.gfo_np; }, alt: 'square' },
      { id: 'sb', get: function (r) { return r.gfo_sb; }, main: true }
    ],
    label: function (r) {
      if (r.gfo_tot == null) return nodata('DOE-25 for this year not yet filed', 'gfo_tot', 'years', 'Pending');
      return { big: moneyM(r.gfo_sb, 1), sub: 'Salaries and benefits, General Fund', delta: Math.round(r.gfo_sb / r.gfo_tot * 100) + '% of ' + moneyM(r.gfo_tot, 1) + ' total', tag: 'Reported', prov: false, src: 'years', field: 'gfo_sb' };
    },
    tip: function (r) {
      if (r.gfo_tot == null) return { lines: [['General Fund', 'DOE-25 not yet filed']], note: 'The DOE-25 for this year has not been published.' };
      var L = [['Salaries', money(r.gfo_sal)], ['Employee benefits', money(r.gfo_ben)], ['Salaries + benefits (' + Math.round(r.gfo_sb / r.gfo_tot * 100) + '%)', money(r.gfo_sb)]];
      if (r.pers_t_sal != null) L.push(['Of which: teacher · aide/other instr. pay', moneyM(r.pers_t_sal, 1) + ' · ' + moneyM(r.pers_ao_sal, 1)]);
      L.push(['Purchased services', money(r.gfo_pur)], ['Supplies', money(r.gfo_sup)], ['Property', money(r.gfo_prop)], ['Other', money(r.gfo_oth)], ['Total General Fund', money(r.gfo_tot)]);
      return { lines: L, note: 'DOE-25, line “Total Expenditures General Fund”. Purchased services are accounts 300 to 500 (professional services, tuition, transportation, utilities, repairs, insurance). Food service and grant funds are not included, so the total is below the all-funds figure in the first row.' };
    }
  };
  ROWS.gfo.chg = { get: function (r) { return r.gfo_sb; }, kind: 'pct', note: 'salaries and benefits' };
  var SPS = [['Mast Way School', 'sch_mw', 'sc_mw_enr'], ['Moharimet School', 'sch_mo', 'sc_mo_enr'], ['Oyster River Preschool Education Program', 'sch_ps', null], ['Oyster River Middle School', 'sch_ms', 'sc_ms_enr'], ['Oyster River High School', 'sch_hs', 'sc_hs_enr']];
  ROWS.sps = {
    money: true,
    aria: 'Spending by school, all five school lines together and the high school, by fiscal year',
    domain: [0, 60000000], ticks: [0, 20000000, 40000000], axis: false,
    tickFmt: function (v) { return v === 0 ? '$0' : '$' + (v / 1e6) + 'M'; },
    series: [
      { id: 'hs', get: function (r) { return r.sch_hs; }, alt: 'square' },
      { id: 'tot', get: function (r) { return r.sch_tot; }, main: true }
    ],
    label: function (r) {
      if (r.sch_tot == null) return nodata(r.fy === '2017-18' ? 'No school-level sheet in the FY2018 filing' : 'DOE-25 for this year not yet filed', 'sch_tot', 'years', r.fy === '2017-18' ? 'Not filed' : 'Pending');
      return { big: moneyM(r.sch_tot, 1), sub: 'Spending at the schools, all funds', delta: 'High school ' + moneyM(r.sch_hs, 1), tag: 'Reported', prov: false, src: 'years', field: 'sch_tot' };
    },
    tip: function (r) {
      if (r.sch_tot == null) return { lines: [['School spending', 'not available for this year']], note: 'The School Level Expenditures sheet starts with the FY2019 filing and FY2026 is not yet filed.' };
      var L = [];
      SPS.forEach(function (d) { var v = r[d[1]]; if (v == null) return; var e = d[2] ? r[d[2]] : null; L.push([d[0].replace('Oyster River ', '').replace(' Education Program', ''), money(v) + (e ? '  ·  ' + money(v / e) + ' per pupil' : '')]); });
      if (r.sch_od != null) L.push(['Out-of-district tuition and transportation', money(r.sch_od)]);
      return { lines: L, note: 'State/local plus federal expenditures by school, from the DOE-25 School Level Expenditures sheet. Per pupil divides by October 1 enrollment, so it is not the state’s cost-per-pupil measure. Out-of-district tuition and transportation is broken out on its own line from FY2024 and is not in the chart total; the sheets for FY2019 to FY2023 do not break it out, so whether those years’ school lines include it is not stated. The preschool has its own line from FY2022.' };
    }
  };
  ROWS.sps.chg = { get: function (r) { return r.sch_tot; }, kind: 'pct', note: 'spending at the schools' };
  ROWS.pers = {
    money: true,
    aria: 'Teacher salaries and aide, paraprofessional and other instructional salaries, by fiscal year',
    domain: [0, 20000000], ticks: [0, 10000000, 20000000], axis: false,
    tickFmt: function (v) { return v === 0 ? '$0' : '$' + (v / 1e6) + 'M'; },
    series: [
      { id: 'ao', get: function (r) { return r.pers_ao_sal; }, alt: 'square' },
      { id: 't', get: function (r) { return r.pers_t_sal; }, main: true }
    ],
    label: function (r) {
      if (r.pers_t_sal == null) return nodata('DOE-25 for this year not yet filed', 'pers_t_sal', 'years', 'Pending');
      return { big: moneyM(r.pers_t_sal, 1), sub: 'Teacher salaries, instruction', delta: 'Aides and other staff ' + moneyM(r.pers_ao_sal, 1), tag: 'Reported', prov: false, src: 'years', field: 'pers_t_sal' };
    },
    tip: function (r) {
      if (r.pers_t_sal == null) return { lines: [['Instructional pay', 'DOE-25 not yet filed']], note: 'The DOE-25 for this year has not been published.' };
      var L = [['Teachers: salaries', money(r.pers_t_sal)], ['Teachers: benefits', money(r.pers_t_ben)], ['Aides and paraprofessionals: salaries', money(r.pers_a_sal)], ['Aides and paraprofessionals: benefits', money(r.pers_a_ben)], ['Other instructional: salaries', money(r.pers_o_sal)], ['Other instructional: benefits', money(r.pers_o_ben)]];
      return { lines: L, note: 'DOE-25 Salaries-Benefits sheet, summed over regular, special, vocational and other instructional programs (general and special revenue funds). The split between job classes is the district’s own coding; benefits by class move more from year to year than salaries do (for example aide benefits roughly double between FY2024 and FY2025), which may reflect how the district allocated benefits rather than a change in staffing.' };
    }
  };
  ROWS.pers.chg = { get: function (r) { return r.pers_t_sal; }, kind: 'pct', note: 'teacher salaries' };
  ROWS.fres = {
    money: true,
    aria: 'General Fund and Food Service Fund: revenue less expenditures, by fiscal year',
    domain: [-1000000, 1000000], ticks: [-1000000, 0, 1000000], axis: false,
    tickFmt: function (v) { return v === 0 ? '$0' : (v < 0 ? '−' : '') + '$' + (Math.abs(v) / 1e6) + 'M'; },
    series: [
      { id: 'food', get: function (r) { return r.fe_food_net; }, alt: 'square' },
      { id: 'gen', get: function (r) { return r.fe_gen_net; }, main: true }
    ],
    label: function (r) {
      if (r.fe_gen_net == null) return nodata('DOE-25 for this year not yet filed', 'fe_gen_net', 'years', 'Pending');
      return { big: (r.fe_gen_net < 0 ? '−' : '+') + kM(Math.abs(r.fe_gen_net)).replace('−', ''), sub: 'General Fund: revenue less expenditures', delta: 'Food service ' + (r.fe_food_net < 0 ? '−' : '+') + kM(Math.abs(r.fe_food_net)).replace('−', ''), tag: 'Reported', prov: false, src: 'years', field: 'fe_gen_net' };
    },
    tip: function (r) {
      if (r.fe_gen_net == null) return { lines: [['Fund results', 'DOE-25 not yet filed']], note: 'The DOE-25 for this year has not been published.' };
      var sg = function (v) { return (v < 0 ? '−' : '+') + money(Math.abs(v)); };
      var L = [['General Fund result', sg(r.fe_gen_net)], ['General Fund balance June 30', money(r.fe_gen_end)], ['Food service result', sg(r.fe_food_net)], ['Food service balance June 30', money(r.fe_food_end)], ['Special revenue (grants) result', sg(r.fe_spr_net)], ['Special revenue balance June 30', money(r.fe_spr_end)]];
      return { lines: L, note: 'DOE-25 Statement of Analysis of Change in Fund Equity: revenue and other additions less expenditures and other deletions. The General Fund balance here is the DOE-25 figure, which is lower than the “General fund balance” in the audited statements shown in the fund balance row (see CONFLICTS.md).' };
    }
  };
  ROWS.fres.chg = { get: function (r) { return r.fe_gen_end; }, kind: 'pct', note: 'General Fund balance at June 30' };
  ROWS.nhrs.chg = { get: function (r) { return r.nhrs_npl; }, kind: 'pct', note: 'net pension liability' };
  ROWS.debt.chg = { get: function (r) { return r.debt_total; }, kind: 'pct', note: 'total obligations' };
  ROWS.bvx.chg = { get: function (r) { return r.bd_unspent; }, kind: 'pct', note: 'budget not spent' };
  ROWS.dflt.chg = { get: function (r) { return r.dflt; }, kind: 'pct', note: 'default budget' };
  ROWS.timp.chg = { get: function (r) { return r.ti_dur; }, kind: 'pct', note: 'Durham estimate' };
  ROWS.cls.chg = { get: function (r) { return r.cs_doe; }, kind: 'pct', note: 'average class size' };
  ROWS.sat.chg = { get: function (r) { return r.sat_tot; }, kind: 'pts', note: 'ORHS average' };
  ROWS.coll.chg = { get: function (r) { return r.col4; }, kind: 'pts', dec: true, note: 'four-year college' };
  ROWS.sped.chg = { get: function (r) { return r.sp_share; }, kind: 'pts', dec: true };
  ROWS.frl.chg = { get: function (r) { return r.frl_share; }, kind: 'pts', dec: true };
  ROWS.ell.chg = { get: function (r) { return r.ell_share; }, kind: 'pts', dec: true };
  ROWS.ctc.chg = { get: function (r) { return r.ctc; }, kind: 'pct', note: 'career technology students' };
  ROWS.tdeg.chg = { get: function (r) { return r.td_adv; }, kind: 'pts', dec: true, note: 'master’s or higher' };
  ROWS.texp.chg = { get: function (r) { return r.exp_doe; }, kind: 'pts', dec: true, note: 'experienced educators' };
  ROWS.attlvl.chg = { get: function (r) { return r.at_d; }, kind: 'pts', dec: true };
  ROWS.proj.chg = { get: function (r) { return r.enrollment; }, kind: 'pct', note: 'actual enrollment' };

  function pend(field, src) { return { big: '—', sub: 'Not yet filed with the NH DOE', delta: '', tag: 'Pending', prov: true, src: src || 'derived', field: field }; }
  var DOEN = 'Source: DOE-25 District Profile (NH DOE), divided by October 1 enrollment.';
  ROWS.lvl = {
    money: true,
    aria: 'Actual cost per pupil by school level: elementary, middle and high school',
    domain: [16000, 26000], ticks: [16000, 20000, 24000], axis: false,
    tickFmt: function (v) { return '$' + v.toLocaleString('en-US'); },
    series: [
      { id: 'hs', get: function (r) { return r.cpp_hs; }, comp: true },
      { id: 'ms', get: function (r) { return r.cpp_ms; }, alt: 'square' },
      { id: 'el', get: function (r) { return r.cpp_el; }, main: true }
    ],
    label: function (r) {
      if (r.cpp_el == null) return pend('cpp_el', 'years');
      return { big: money(r.cpp_el), sub: 'Elementary schools, cost per pupil', delta: 'Middle ' + money(r.cpp_ms) + ' · High ' + money(r.cpp_hs), tag: 'Actual', prov: false, src: 'years', field: 'cpp_el' };
    },
    tip: function (r) {
      if (r.cpp_el == null) return { lines: [['Cost per pupil by level', 'not yet filed']], note: 'Appears after the district files its DOE-25.' };
      return { lines: [['Elementary', money(r.cpp_el)], ['Middle', money(r.cpp_ms)], ['High school', money(r.cpp_hs)], ['District total', money(r.nhed_cpp)]], note: 'Source: DOE-25 District Profile (NH DOE). Excludes construction and bond principal.' };
    }
  };
  ROWS.spec = {
    money: true,
    aria: 'Special education program spending per student by fiscal year',
    domain: [3000, 4000], ticks: [3000, 3500, 4000], axis: false,
    tickFmt: function (v) { return '$' + v.toLocaleString('en-US'); },
    series: [{ id: 'spec', get: function (r) { return r.spec_pps; }, main: true }],
    label: function (r) {
      if (r.spec_pps == null) return pend('spec_pps');
      return { big: money(r.spec_pps), sub: 'Classroom special programs (function 1200) per student', delta: pct1(r.spec_share) + ' of operating spending' + (r.nh_spec_sh != null ? ' · NH ' + pct1(r.nh_spec_sh) : ''), tag: 'Actual', prov: false, src: 'derived', field: 'spec_pps' };
    },
    tip: function (r) {
      if (r.spec_pps == null) return { lines: [['Special programs', 'not yet filed']], note: 'Appears after the district files its DOE-25.' };
      return { lines: [['Special programs spending (function 1200)', money(r.fn_spec)], ['Per October 1 student', money(r.spec_pps)], ['Share of operating spending', pct1(r.spec_share)], r.nh_spec_sh != null ? ['New Hampshire share (all districts)', pct1(r.nh_spec_sh)] : ['New Hampshire share', 'not yet published']], note: 'DOE-25 function 1200 (classroom special programs), which can be compared directly with the NH statewide summary. The next row adds related therapies, out-of-district tuition, transportation and administration across all functions. ' + DOEN };
    }
  };
  ROWS.adm = {
    aria: 'Administration and business services as a share of operating spending, Oyster River and New Hampshire, by fiscal year',
    domain: [10, 15], ticks: [11, 12, 13, 14], axis: false,
    tickFmt: function (v) { return v + '%'; },
    series: [
      { id: 'nh', get: function (r) { return r.nh_adm_sh; }, comp: true },
      { id: 'adm', get: function (r) { return r.adm_share; }, main: true }
    ],
    label: function (r) {
      if (r.adm_share == null) return pend('adm_share');
      return { big: pct1(r.adm_share), sub: 'Administration and business ÷ operating spending', delta: moneyM(r.adm_amt, 1) + ' in total' + (r.nh_adm_sh != null ? ' · NH ' + pct1(r.nh_adm_sh) : ''), tag: 'Actual', prov: false, src: 'derived', field: 'adm_share' };
    },
    tip: function (r) {
      if (r.adm_share == null) return { lines: [['Administration', 'not yet filed']], note: 'Appears after the district files its DOE-25.' };
      var L = [['General administration and business (2300, 2800)', moneyM(r.fn_gab, 2)], ['School administration (2400)', moneyM(r.fn_sadm, 2)], ['Business services (2500)', moneyM(r.fn_bus, 2)], ['Total', moneyM(r.adm_amt, 2) + ' · ' + pct1(r.adm_share)], r.nh_adm_sh != null ? ['New Hampshire share (all districts)', pct1(r.nh_adm_sh)] : ['New Hampshire share', 'not yet published']];
      if (r.co_sup != null) L.push(['Superintendent salary (vs. NH median)', money(r.co_sup) + ' (' + money(r.co_sup_med) + ' median)']);
      return { lines: L, note: 'Share of total recurring expenditures. The New Hampshire figure is the DOE’s statewide summary of all districts, using the same three functions. Source: DOE-25 District Profile.' };
    }
  };
  ROWS.bldg = {
    money: true,
    aria: 'Plant operations, transportation and bond interest per student by fiscal year',
    domain: [0, 2800], ticks: [0, 1000, 2000], axis: false,
    tickFmt: function (v) { return '$' + v.toLocaleString('en-US'); },
    series: [
      { id: 'debt', get: function (r) { return r.debt_pps; }, comp: true },
      { id: 'trans', get: function (r) { return r.trans_pps; }, alt: 'square' },
      { id: 'plant', get: function (r) { return r.plant_pps; }, main: true }
    ],
    label: function (r) {
      if (r.plant_pps == null) return pend('plant_pps');
      return { big: money(r.plant_pps), sub: 'Plant operations per student', delta: 'Buses ' + money(r.trans_pps) + ' · Bond interest ' + money(r.debt_pps), tag: 'Actual', prov: false, src: 'derived', field: 'plant_pps' };
    },
    tip: function (r) {
      if (r.plant_pps == null) return { lines: [['Buildings and buses', 'not yet filed']], note: 'Appears after the district files its DOE-25.' };
      return { lines: [['Plant operations', moneyM(r.fn_plant, 2) + ' · ' + money(r.plant_pps) + ' per student'], ['Transportation', moneyM(r.fn_trans, 2) + ' · ' + money(r.trans_pps) + ' per student'], ['Bond interest', moneyM(r.fn_bint, 2) + ' · ' + money(r.debt_pps) + ' per student']], note: 'Bond principal and construction are not included. ' + DOEN };
    }
  };
  ROWS.pay = {
    money: true,
    aria: 'Local property tax and state aid revenue per student by fiscal year',
    domain: [3000, 20000], ticks: [5000, 10000, 15000], axis: false,
    tickFmt: function (v) { return '$' + v.toLocaleString('en-US'); },
    series: [
      { id: 'state', get: function (r) { return r.state_pps; }, comp: true },
      { id: 'local', get: function (r) { return r.local_pps; }, main: true }
    ],
    label: function (r) {
      if (r.local_pps == null) return pend('local_pps');
      return { big: money(r.local_pps), sub: 'Local property tax revenue per student', delta: 'State aid ' + money(r.state_pps) + ' per student', tag: 'Actual', prov: false, src: 'derived', field: 'local_pps' };
    },
    tip: function (r) {
      if (r.local_pps == null) return { lines: [['Revenue per student', 'not yet filed']], note: 'Appears after the district files its DOE-25.' };
      return { lines: [['Local property tax', moneyM(r.rev_local, 1) + ' · ' + money(r.local_pps)], ['State aid (adequacy and other)', moneyM(r.state_aid_amt, 1) + ' · ' + money(r.state_pps)]], note: 'Per October 1 student. Source: DOE-25 District Profile revenue section.' };
    }
  };
  ROWS.aid = {
    money: true,
    aria: 'State adequacy aid: total state grant, the formula cost of an adequate education, and the school property tax the towns keep, by fiscal year',
    domain: [3e6, 10.8e6], ticks: [4e6, 6e6, 8e6, 10e6], axis: false,
    tickFmt: function (v) { return '$' + (v / 1e6) + 'M'; },
    series: [
      { id: 'cost', get: function (r) { return r.adq_cost; }, comp: true },
      { id: 'swept', get: function (r) { return r.adq_swept; }, alt: 'square' },
      { id: 'total', get: function (r) { return r.adq_total; }, main: true }
    ],
    label: function (r) {
      if (r.adq_total == null) return pend('adq_total');
      var est = r.adq_est;
      return { big: moneyM(r.adq_total, 2), sub: 'State adequacy grant, three towns' + (est ? ' (state estimate)' : ''), delta: r.adq_pct.toFixed(0) + '% of the ' + moneyM(r.adq_cost, 1) + ' formula cost', tag: est ? 'Estimate' : 'Actual', prov: est, src: 'years', field: 'adq_total' };
    },
    tip: function (r) {
      if (r.adq_total == null) return { lines: [['State adequacy aid', 'not available']], note: 'Appears when the state publishes it.' };
      var L = [];
      if (r.adq_base != null) {
        L.push(['Base adequacy (per pupil)', money(r.adq_base)]);
        L.push(['Free and reduced meal aid', money(r.adq_fr)]);
        L.push(['Special education aid', money(r.adq_sped)]);
        L.push(['English learner aid', money(r.adq_ell)]);
        if (r.adq_g3) L.push(['Grade 3 reading aid', money(r.adq_g3)]);
        if (r.adq_home) L.push(['Home education aid', money(r.adq_home)]);
      }
      L.push(['Formula cost of an adequate education', money(r.adq_cost)]);
      L.push(['SWEPT (school tax towns keep)', money(r.adq_swept) + ' (' + r.adq_swept_pct.toFixed(0) + '% of grant)']);
      L.push(['Grant paid on top of SWEPT', money(r.adq_total - r.adq_swept)]);
      L.push(['Total state grant', money(r.adq_total)]);
      if (r.adq_extra > 1) L.push(['Above formula (hold-harmless/targeted)', money(r.adq_extra)]);
      var n = r.adq_est ? 'State estimate: the district has not filed this year. ' : 'Matches the adequacy aid in the district DOE-25. ';
      return { lines: L, note: n + 'Sum of Durham, Lee and Madbury. Source: NH DOE Bureau of School Finance, adequate education aid files.' };
    }
  };
  ROWS.cmp = {
    money: true,
    aria: 'Oyster River cost per pupil compared with the New Hampshire average and the median K-12 district, by fiscal year',
    domain: [15000, 26000], ticks: [16000, 20000, 24000], axis: false,
    tickFmt: function (v) { return '$' + v.toLocaleString('en-US'); },
    series: [
      { id: 'avg', get: function (r) { return r.cpp_state_avg; }, comp: true },
      { id: 'med', get: function (r) { return r.cpp_k12_med; }, alt: 'square' },
      { id: 'orcsd', get: function (r) { return r.nhed_cpp; }, main: true }
    ],
    label: function (r) {
      if (r.cpp_state_avg == null) return pend('cpp_state_avg');
      return { big: (r.cpp_vs_avg >= 0 ? '+' : '−') + Math.abs(r.cpp_vs_avg).toFixed(1) + '%', sub: 'Cost per pupil vs. the NH average', delta: 'Rank ' + r.cpp_rank + ' of ' + r.cpp_rank_n + ' K-12 districts (1 = highest)', tag: 'Actual', prov: false, src: 'years', field: 'cpp_state_avg' };
    },
    tip: function (r) {
      if (r.cpp_state_avg == null) return { lines: [['Cost per pupil comparison', 'not yet published']], note: 'Appears after the DOE publishes cost per pupil.' };
      return { lines: [['Oyster River', money(r.nhed_cpp)], ['NH average', money(r.cpp_state_avg) + ' · ' + signPct(r.cpp_vs_avg)], ['Median K-12 district', money(r.cpp_k12_med) + ' · ' + signPct(r.cpp_vs_med)], ['Rank among K-12 districts', r.cpp_rank + ' of ' + r.cpp_rank_n]], note: 'Source: NH DOE Bureau of School Finance cost per pupil files. Median and rank are computed from the same file among districts that report elementary, middle and high school costs.' };
    }
  };
  ROWS.staff = {
    money: true,
    aria: 'Instruction staff salaries and benefits by fiscal year',
    domain: [6e6, 20e6], ticks: [8e6, 12e6, 16e6], axis: true,
    tickFmt: function (v) { return '$' + (v / 1e6) + 'M'; },
    series: [
      { id: 'ben', get: function (r) { return r.instr_ben; }, alt: 'square' },
      { id: 'sal', get: function (r) { return r.instr_sal; }, main: true }
    ],
    label: function (r) {
      if (r.instr_sal == null) return pend('instr_sal', 'years');
      return { big: moneyM(r.instr_sal, 1), sub: 'Instruction staff salaries', delta: 'Benefits ' + moneyM(r.instr_ben, 1), tag: 'Actual', prov: false, src: 'years', field: 'instr_sal' };
    },
    tip: function (r) {
      if (r.instr_sal == null) return { lines: [['Salaries and benefits', 'not yet filed']], note: 'Appears after the district files its DOE-25.' };
      return { lines: [['Salaries', money(r.instr_sal)], ['Benefits', money(r.instr_ben)], ['Total', money(r.instr_sal + r.instr_ben)]], note: 'Instruction accounts 1100 to 1400, general and special revenue funds. Source: DOE-25 Salaries-Benefits sheet.' };
    }
  };

  // ---- ORCSD among NH K-12 districts (build/peers.py) ----
  function pePend(r, field) {
    if (r.pe_prof == null && r.no_test) return { big: '—', sub: 'No state test was given this year', delta: r.pe_cost_rank ? 'Spending: #' + r.pe_cost_rank + ' of ' + r.pe_cost_n + ' (1 = highest)' : '', tag: 'No test', prov: true, src: 'years', field: field };
    return pend(field, 'years');
  }
  ROWS.peer = {
    aria: 'Oyster River percentile among New Hampshire K-12 districts for reading and math proficiency, student growth and cost per pupil, by fiscal year; 100 is the highest.',
    domain: [0, 100], ticks: [25, 50, 75], axis: true,
    tickFmt: function (v) { return v + 'th'; },
    noTestMark: true,
    series: [
      { id: 'cost', get: function (r) { return r.pe_cost_pct; }, comp: true },
      { id: 'sgp', get: function (r) { return r.pe_sgp_pct; }, alt: 'square' },
      { id: 'prof', get: function (r) { return r.pe_prof_pct; }, main: true }
    ],
    label: function (r) {
      if (r.pe_prof == null) return pePend(r, 'pe_prof');
      var sp = r.pe_cost_rank ? '#' + r.pe_cost_rank + ' of ' + r.pe_cost_n : (r.fy === '2025-26' ? '#24 of 54 in FY25' : 'not yet published');
      var d = 'Spending ' + sp + ' · Growth ' + (r.pe_sgp_rank ? '#' + r.pe_sgp_rank + ' of ' + r.pe_sgp_n : 'n/a') + ' (1 = highest)';
      return { big: '#' + r.pe_prof_rank + ' of ' + r.pe_n, sub: 'Reading and math proficiency among NH K-12 districts', delta: d, tag: 'Actual', prov: false, src: 'years', field: 'pe_prof' };
    },
    tip: function (r) {
      if (r.pe_prof == null) return { lines: [['Ranking', r.no_test ? 'no state test this year' : 'not yet published']], note: r.no_test ? 'Spending rank: ' + (r.pe_cost_rank ? '#' + r.pe_cost_rank + ' of ' + r.pe_cost_n : 'n/a') + '.' : 'Appears after the NH DOE publishes the results.' };
      var L = [['Proficient, reading and math', r.pe_prof + '% (reading ' + r.pe_ela + ', math ' + r.pe_mat + ')'], ['Median K-12 district', r.pe_prof_med + '%'], ['Proficiency rank', r.pe_prof_rank + ' of ' + r.pe_n]];
      if (r.pe_sgp != null) L.push(['Growth (mean percentile)', r.pe_sgp + ' · rank ' + r.pe_sgp_rank + ' of ' + r.pe_sgp_n]);
      if (r.pe_cost != null) L.push(['Cost per pupil', money(r.pe_cost) + ' · rank ' + r.pe_cost_rank + ' of ' + r.pe_cost_n], ['Median K-12 district', money(r.pe_cost_med)]);
      return { lines: L, note: 'Percentile: 100 = highest of the K-12 districts that year. Ranks: 1 = highest. Cost per pupil rank 1 means the highest-spending district. Growth is not available for every year.' };
    }
  };
  ROWS.peer.chg = { get: function (r) { return r.pe_prof_pct; }, kind: 'pts', dec: true, note: 'proficiency percentile' };
  ROWS.peeradj = {
    aria: 'Oyster River reading and math proficiency minus the proficiency expected for its share of low-income students, in percentage points, by fiscal year',
    domain: [0, 20], ticks: [5, 10, 15], axis: true,
    tickFmt: function (v) { return '+' + v; },
    noTestMark: true,
    series: [{ id: 'res', get: function (r) { return r.pe_res; }, main: true }],
    label: function (r) {
      if (r.pe_res == null) return pePend(r, 'pe_res');
      return { big: (r.pe_res >= 0 ? '+' : '−') + Math.abs(r.pe_res).toFixed(1) + ' pts', sub: 'Proficiency vs. NH districts with similar low-income shares', delta: r.pe_prof + '% actual vs. ' + r.pe_exp + '% expected · rank ' + r.pe_res_rank + ' of ' + r.pe_res_n, tag: 'Actual', prov: false, src: 'years', field: 'pe_res' };
    },
    tip: function (r) {
      if (r.pe_res == null) return { lines: [['Comparison', r.no_test ? 'no state test this year' : 'not yet published']], note: '' };
      return { lines: [['Proficient, reading and math', r.pe_prof + '%'], ['Expected at ' + r.pe_ses + '% low-income', r.pe_exp + '%'], ['Difference', (r.pe_res >= 0 ? '+' : '−') + Math.abs(r.pe_res).toFixed(1) + ' points'], ['Rank on the difference', r.pe_res_rank + ' of ' + r.pe_res_n], ['Median district low-income share', r.pe_ses_med + '%'], ['Across districts', 'each 10 points more low-income goes with ' + Math.abs(r.pe_slope * 10).toFixed(1) + ' points ' + (r.pe_slope < 0 ? 'lower' : 'higher') + ' proficiency (R² ' + r.pe_r2 + ')']], note: 'A straight-line fit of proficiency on the SES share across the K-12 districts of that year. It leaves out everything else that differs between districts.' };
    }
  };
  ROWS.peeradj.chg = { get: function (r) { return r.pe_res; }, kind: 'pts', dec: true, note: 'points above expected' };
  // ---- DOE-25 detail: tuition, transportation, bond schedule ----
  var BOND_SLOTS = ['$1.5M issue, 1.88%, 10 years', '$23.0M issue, 1.97%, 25 years', '$22.5M issue, 2.01%, 25 years', '$2.3M issue, 4.22%, 20 years', '$20.4M issue, 4.09%, 20 years'];
  ROWS.tuit = {
    money: true,
    aria: 'Tuition the district paid to other schools: total, special programs at private and other schools, and vocational programs, by fiscal year',
    domain: [0, 1500000], ticks: [0, 500000, 1000000, 1500000], axis: false,
    tickFmt: function (v) { return v === 0 ? '$0' : '$' + (v / 1e6) + 'M'; },
    series: [
      { id: 'voc', get: function (r) { return r.tuit_voc; }, comp: true },
      { id: 'priv', get: function (r) { return r.tuit_priv; }, alt: 'square' },
      { id: 'tot', get: function (r) { return r.tuit_tot; }, main: true }
    ],
    label: function (r) {
      if (r.tuit_tot == null) return nodata('DOE-25 for this year not yet filed', 'tuit_tot', 'years', 'Pending');
      return { big: moneyM(r.tuit_tot, 2), sub: 'Tuition paid to other schools', delta: 'Special programs at private and other schools ' + money(r.tuit_priv), tag: 'Reported', prov: false, src: 'years', field: 'tuit_tot' };
    },
    tip: function (r) {
      if (r.tuit_tot == null) return { lines: [['Tuition', 'DOE-25 not yet filed']], note: 'The DOE-25 for this year has not been published.' };
      return { lines: [['Special programs: private and other schools', money(r.tuit_priv)], ['Special programs: public schools and academies', money(r.tuit_spub)], ['Vocational programs (career technology)', money(r.tuit_voc)], ['Regular programs', money(r.tuit_reg)], ['Total tuition paid', money(r.tuit_tot)]],
        note: 'DOE-25 activity table: tuition by program and destination (public schools in and outside NH, public academies, private and other schools). Special-program tuition covers students the district places in other schools for special education and similar services. These payments are part of the spending shown elsewhere on the page; this row shows how much of it leaves the district’s own schools.' };
    }
  };
  ROWS.tuit.chg = { get: function (r) { return r.tuit_tot; }, kind: 'pct', note: 'total tuition' };
  ROWS.trans = {
    money: true,
    aria: 'Student transportation spending by type of trip, by fiscal year',
    domain: [0, 2500000], ticks: [0, 1000000, 2000000], axis: false,
    tickFmt: function (v) { return v === 0 ? '$0' : '$' + (v / 1e6) + 'M'; },
    series: [
      { id: 'sped', get: function (r) { return r.trans_sped; }, alt: 'square' },
      { id: 'tot', get: function (r) { return r.trans_tot; }, main: true }
    ],
    label: function (r) {
      if (r.trans_tot == null) return nodata('DOE-25 for this year not yet filed', 'trans_tot', 'years', 'Pending');
      return { big: moneyM(r.trans_tot, 2), sub: 'Student transportation, all types of trip', delta: 'Regular routes ' + money(r.trans_reg) + ' · special education ' + money(r.trans_sped), tag: 'Reported', prov: false, src: 'years', field: 'trans_tot' };
    },
    tip: function (r) {
      if (r.trans_tot == null) return { lines: [['Transportation', 'DOE-25 not yet filed']], note: 'The DOE-25 for this year has not been published.' };
      var L = [['Regular to and from school', money(r.trans_reg)], ['Special education', money(r.trans_sped)], ['Vocational and career technology', money(r.trans_voc)], ['Other and within-district', money(r.trans_oth)], ['Total by type', money(r.trans_tot)]];
      if (r.fn_trans != null) L.push(['Function-code total (used in the buses row above)', money(r.fn_trans)]);
      return { lines: L, note: 'DOE-25 activity table, accounts 2721 to 2729. The DOE-25’s own function-code total is 0.3% to 3.6% higher than the sum of the trip types, depending on the year; the filing does not explain the difference.' };
    }
  };
  ROWS.trans.chg = { get: function (r) { return r.trans_tot; }, kind: 'pct', note: 'transportation' };
  ROWS.bonds = {
    money: true,
    aria: 'School bond principal and interest still owed at June 30, by fiscal year',
    domain: [0, 60000000], ticks: [0, 20000000, 40000000, 60000000], axis: false,
    tickFmt: function (v) { return v === 0 ? '$0' : '$' + (v / 1e6) + 'M'; },
    series: [
      { id: 'int', get: function (r) { return r.bond_int; }, alt: 'square' },
      { id: 'prin', get: function (r) { return r.bond_prin; }, main: true }
    ],
    label: function (r) {
      if (r.bond_prin == null) return nodata('DOE-25 for this year not yet filed', 'bond_prin', 'years', 'Pending');
      return { big: moneyM(r.bond_prin, 1), sub: 'School bond principal still owed at June 30', delta: 'Interest still to pay ' + moneyM(r.bond_int, 1), tag: 'Reported', prov: false, src: 'years', field: 'bond_prin' };
    },
    tip: function (r) {
      if (r.bond_prin == null) return { lines: [['Bond debt', 'DOE-25 not yet filed']], note: 'The DOE-25 for this year has not been published.' };
      var L = [];
      BOND_SLOTS.forEach(function (nm, i) { var v = r['bond_p' + (i + 1)]; if (v) L.push([nm, money(v)]); });
      L.push(['Principal still owed', money(r.bond_prin)], ['Interest still to pay', money(r.bond_int)]);
      if (r.debt_bonds != null) L.push(['Audited bonds and loans (long-term debt row)', money(r.debt_bonds)]);
      if (r.debt_bond_prin != null) L.push(['Bond principal in the audit (Note 10)', money(r.debt_bond_prin)]);
      return { lines: L, note: 'DOE-25 debt schedule, balances at June 30. The audited bonds-and-loans figure equals this schedule through 2019-20 and is higher in later years (' + (r.debt_bonds != null ? 'FY ' + r.fy + ': ' + money(r.debt_bonds - r.bond_prin) + ' higher' : 'audit not yet posted for this year') + '); the filings do not reconcile the two.' + (r.debt_bond_prin != null && r.debt_bond_prin !== r.bond_prin ? ' The audit’s bond principal is ' + money(r.debt_bond_prin) + ' against ' + money(r.bond_prin) + ' on this schedule; the schedule lists ' + money(r.bond_p1) + ' outstanding on its $1.5M track and field bond and the audit ' + money(r.debt_bond_prin - r.bond_prin + r.bond_p1) + '.' : '') + (r.fy === '2020-21' ? ' The 2020-21 filing leaves the remaining interest of three older issues blank, so that year’s interest total is slightly low.' : '') };
    }
  };
  ROWS.bonds.chg = { get: function (r) { return r.bond_prin; }, kind: 'pct', note: 'principal still owed' };
  ROWS.dsvc = {
    money: true,
    aria: 'Bond principal and interest due in the following fiscal year, by fiscal year of the filing',
    domain: [0, 3500000], ticks: [0, 1000000, 2000000, 3000000], axis: false,
    tickFmt: function (v) { return v === 0 ? '$0' : '$' + (v / 1e6) + 'M'; },
    series: [
      { id: 'int', get: function (r) { return r.ds_int; }, alt: 'square' },
      { id: 'tot', get: function (r) { return r.ds_tot; }, main: true }
    ],
    label: function (r) {
      if (r.ds_tot == null) return nodata('DOE-25 for this year not yet filed', 'ds_tot', 'years', 'Pending');
      var sh = r.actual_recurring ? ' · ' + (100 * r.ds_tot / r.actual_recurring).toFixed(1) + '% of this year’s operating spending' : '';
      return { big: moneyM(r.ds_tot, 2), sub: 'Bond principal and interest due in the next fiscal year', delta: 'Principal ' + moneyM(r.ds_prin, 2) + ' · interest ' + moneyM(r.ds_int, 2) + sh, tag: 'Reported', prov: false, src: 'years', field: 'ds_tot' };
    },
    tip: function (r) {
      if (r.ds_tot == null) return { lines: [['Bond payments', 'DOE-25 not yet filed']], note: 'The DOE-25 for this year has not been published.' };
      var L = [];
      BOND_SLOTS.forEach(function (nm, i) { var v = r['ds_n' + (i + 1)]; if (v) L.push([nm, money(v)]); });
      L.push(['Principal due', money(r.ds_prin)], ['Interest due', money(r.ds_int)], ['Total due next fiscal year', money(r.ds_tot)]);
      return { lines: L, note: 'DOE-25 debt schedule: the payments the district reports it must make in the fiscal year after the one shown. Bond payments are part of the district’s spending, funded from the same revenue as the rest of the budget.' };
    }
  };
  ROWS.dsvc.chg = { get: function (r) { return r.ds_tot; }, kind: 'pct', note: 'payments due' };

  // ---- results by town of residence (DOE by-town assessment files) ----
  ROWS.twprof = {
    aria: 'Reading and math proficiency of Oyster River students living in Durham, Lee and Madbury, by fiscal year',
    domain: [50, 90], ticks: [60, 70, 80], axis: false,
    tickFmt: function (v) { return v + '%'; },
    series: townSeries('twp'),
    label: function (r) {
      if (r.twp_lee == null) return nodata('The DOE’s by-town files start with the 2021-22 test', 'twp_lee', 'years', 'Pending');
      return { big: pc1(r.twp_lee), sub: 'Lee students proficient in reading and math (average of the two)', delta: townDelta(r, 'twp', pc1), tag: 'Actual', prov: false, src: 'years', field: 'twp_lee' };
    },
    tip: function (r) {
      if (r.twp_lee == null) return { lines: [['Results by town', 'first available for 2021-22']], note: 'The DOE publishes these files from the 2022 test on.' };
      function ln(nm, t) {
        var s = 'reading ' + r['tw_rea_' + t] + ', math ' + r['tw_mat_' + t] + (r['tw_sci_' + t] != null ? ', science ' + r['tw_sci_' + t] : '') + (r['tw_sgp_' + t] != null ? ', growth ' + r['tw_sgp_' + t] : '') + ' · ' + Math.round(r['tw_n_' + t]) + ' tested';
        return [nm + ' ' + pc1(r['twp_' + t]), s];
      }
      return { lines: [ln('Durham', 'dur'), ln('Lee', 'lee'), ln('Madbury', 'mad')],
        note: 'Share of tested students at levels 3 and 4 on the state tests, by the town responsible for the student, all grades. The page averages reading and math. The DOE also lists a few Barrington students; they are in the district totals but not shown here. Town groups are 150 to 500 students, so a year-to-year change of a few points is within normal variation.' };
    }
  };
  ROWS.twprof.chg = { get: function (r) { return r.twp_lee; }, kind: 'pts', dec: true, note: 'Lee proficiency, since the first year' };


  // ---- rank among NH towns on school and total tax rates (NH DOE values files) ----
  function rankRow(pref, what, whatLong) {
    var S = {
      aria: whatLong + ': rank of Durham, Lee and Madbury among New Hampshire towns, by fiscal year; 100 is the highest rate',
      domain: [0, 100], ticks: [25, 50, 75], axis: false,
      tickFmt: function (v) { return v + 'th'; },
      series: townSeries(pref),
      label: function (r) {
        if (r[pref + '_lee'] == null) return nodata('The DOE’s town files start with tax year 2017', pref + '_lee', 'years', 'Pending');
        return { big: '#' + r[pref + '_rank_lee'] + ' of ' + r[pref + '_n'], sub: 'Lee’s ' + what + ' per $1,000 of full value, among NH towns (1 = lowest)', delta: 'Durham #' + r[pref + '_rank_dur'] + ' · Madbury #' + r[pref + '_rank_mad'], tag: 'Actual', prov: false, src: 'years', field: pref + '_lee' };
      },
      tip: function (r) {
        if (r[pref + '_lee'] == null) return { lines: [['Rank among NH towns', 'first available for tax year 2017']], note: '' };
        function ln(nm, t) { return [nm, d2(r[pref + '_val_' + t]) + ' · #' + r[pref + '_rank_' + t] + ' of ' + r[pref + '_n']]; }
        return { lines: [ln('Durham', 'dur'), ln('Lee', 'lee'), ln('Madbury', 'mad'), ['Median NH town', d2(r[pref + '_med'])]],
          note: 'Tax year ' + parseInt(r.fy, 10) + ' rates per $1,000 of equalized (full) value, from the NH DOE’s valuations and tax rates file, so towns with different assessment levels compare fairly. Rank 1 is the lowest rate. The ranking covers the towns in the file with a nonzero rate; unincorporated places are mostly outside it. The DOE and the DRA publish the same school rate and agree town by town (see build/verify_town_rates.py).' };
      }
    };
    S.chg = { get: function (r) { return r[pref + '_lee']; }, kind: 'pts', dec: true, note: 'Lee percentile' };
    return S;
  }
  ROWS.rks = rankRow('rks', 'school tax', 'School property tax per $1,000 of full value');

  // ---- DOE-25 revenue detail: school meals, federal programs, other local revenue, borrowing and reserves ----
  ROWS.food = {
    money: true,
    aria: 'School meal program: meal sales, federal reimbursement and program spending, by fiscal year',
    domain: [0, 1400000], ticks: [0, 500000, 1000000], axis: false,
    tickFmt: function (v) { return v === 0 ? '$0' : '$' + (v / 1e6) + 'M'; },
    series: [
      { id: 'exp', get: function (r) { return r.fe_food_exp; }, comp: true },
      { id: 'fed', get: function (r) { return r.food_fed; }, alt: 'square' },
      { id: 'sales', get: function (r) { return r.food_sales; }, main: true }
    ],
    label: function (r) {
      if (r.food_sales == null) return nodata('DOE-25 for this year not yet filed', 'food_sales', 'years', 'Pending');
      return { big: moneyM(r.food_sales, 2), sub: 'School meal sales (Food Service Fund)', delta: 'Federal reimbursement ' + moneyM(r.food_fed, 2) + ' · program spending ' + moneyM(r.fe_food_exp, 2), tag: 'Reported', prov: false, src: 'years', field: 'food_sales' };
    },
    tip: function (r) {
      if (r.food_sales == null) return { lines: [['School meals', 'DOE-25 not yet filed']], note: 'The DOE-25 for this year has not been published.' };
      return { lines: [['Meal sales', money(r.food_sales)], ['Federal child nutrition reimbursement', money(r.food_fed)], ['State child nutrition aid', money(r.food_state)], ['Donations, other and transfers', money(r.food_oth)], ['Total revenue', money(r.food_tot)], ['Program spending', money(r.fe_food_exp)]],
        note: 'DOE-25 Food Service Fund revenue by source. In 2020-21 and 2021-22 sales fell and federal reimbursement rose, the years of the federal pandemic-era meal waivers; sales recovered afterward and federal reimbursement fell back.' };
    }
  };
  ROWS.food.chg = { get: function (r) { return r.food_sales; }, kind: 'pct', note: 'meal sales' };
  ROWS.fedprog = {
    money: true,
    aria: 'Federal aid by program: all federal aid, special education (IDEA) and pandemic relief, by fiscal year',
    domain: [0, 2500000], ticks: [0, 1000000, 2000000], axis: false,
    tickFmt: function (v) { return v === 0 ? '$0' : '$' + (v / 1e6) + 'M'; },
    series: [
      { id: 'relief', get: function (r) { return r.fp_relief; }, comp: true },
      { id: 'idea', get: function (r) { return r.fp_idea; }, alt: 'square' },
      { id: 'tot', get: function (r) { return r.fp_tot; }, main: true }
    ],
    label: function (r) {
      if (r.fp_tot == null) return nodata('DOE-25 for this year not yet filed', 'fp_tot', 'years', 'Pending');
      return { big: moneyM(r.fp_tot, 2), sub: 'Federal aid, all programs', delta: 'Special education (IDEA) ' + money(r.fp_idea) + ' · pandemic relief ' + money(r.fp_relief), tag: 'Reported', prov: false, src: 'years', field: 'fp_tot' };
    },
    tip: function (r) {
      if (r.fp_tot == null) return { lines: [['Federal aid', 'DOE-25 not yet filed']], note: 'The DOE-25 for this year has not been published.' };
      return { lines: [['Special education (IDEA)', money(r.fp_idea)], ['School lunch (child nutrition)', money(r.fp_lunch)], ['Title I and other ESEA', money(r.fp_title)], ['Medicaid distributions', money(r.fp_med)], ['Pandemic relief (ESSER and other)', money(r.fp_relief)], ['Total federal aid', money(r.fp_tot)]],
        note: 'DOE-25 revenue from federal sources, all funds. The total equals the federal revenue on the DOE-25 District Profile in every year. Pandemic relief is the ESSER grant, other restricted federal aid passed through the state, and direct federal aid in 2020-21 to 2023-24.' };
    }
  };
  ROWS.fedprog.chg = { get: function (r) { return r.fp_tot; }, kind: 'pct', note: 'federal aid' };
  ROWS.othloc = {
    money: true,
    aria: 'General Fund other local revenue: all, earnings on investments and rentals, by fiscal year',
    domain: [0, 400000], ticks: [0, 100000, 200000, 300000, 400000], axis: false,
    tickFmt: function (v) { return v === 0 ? '$0' : '$' + (v / 1000) + 'K'; },
    series: [
      { id: 'rent', get: function (r) { return r.oloc_rent; }, comp: true },
      { id: 'inv', get: function (r) { return r.oloc_inv; }, alt: 'square' },
      { id: 'tot', get: function (r) { return r.oloc_tot; }, main: true }
    ],
    label: function (r) {
      if (r.oloc_tot == null) return nodata('DOE-25 for this year not yet filed', 'oloc_tot', 'years', 'Pending');
      return { big: money(r.oloc_tot), sub: 'Other local revenue, General Fund (not taxes, tuition or aid)', delta: 'Investment earnings ' + money(r.oloc_inv) + ' · rentals ' + money(r.oloc_rent), tag: 'Reported', prov: false, src: 'years', field: 'oloc_tot' };
    },
    tip: function (r) {
      if (r.oloc_tot == null) return { lines: [['Other local revenue', 'DOE-25 not yet filed']], note: 'The DOE-25 for this year has not been published.' };
      var L = [['Earnings on investments', money(r.oloc_inv)], ['Rentals', money(r.oloc_rent)], ['Other (donations, asset sales, miscellaneous)', money(r.oloc_oth)], ['Total other local revenue', money(r.oloc_tot)]];
      if (r.rev_tuit != null) L.push(['Tuition received (account 1300)', money(r.rev_tuit)]);
      return { lines: L,
        note: 'DOE-25 General Fund column, accounts 1500, 1910, 1920, 1930 and 1990. Tuition received from other school districts (mainly Barrington high school students) and individuals is reported separately under account 1300 and shown in the hover for context. The miscellaneous line varies from year to year and was negative in 2023-24. Earnings of the trust funds are reported separately and are not included.' };
    }
  };
  ROWS.othloc.chg = { get: function (r) { return r.oloc_tot; }, kind: 'pct', note: 'other local revenue' };
  ROWS.fin = {
    money: true,
    aria: 'Bond and note proceeds received, and money moved into the General Fund from reserve and trust funds, by fiscal year',
    domain: [0, 30000000], ticks: [0, 10000000, 20000000, 30000000], axis: false,
    tickFmt: function (v) { return v === 0 ? '$0' : '$' + (v / 1e6) + 'M'; },
    series: [
      { id: 'res', get: function (r) { return r.fin_res; }, alt: 'square' },
      { id: 'bonds', get: function (r) { return r.fin_bonds; }, main: true }
    ],
    label: function (r) {
      if (r.fin_bonds == null) return nodata('DOE-25 for this year not yet filed', 'fin_bonds', 'years', 'Pending');
      return { big: r.fin_bonds ? kM(r.fin_bonds) : '$0', sub: 'Bond and note proceeds received this year', delta: 'Moved in from reserve and trust funds ' + (r.fin_res ? kM(r.fin_res) : '$0'), tag: 'Reported', prov: false, src: 'years', field: 'fin_bonds' };
    },
    tip: function (r) {
      if (r.fin_bonds == null) return { lines: [['Borrowing and reserves', 'DOE-25 not yet filed']], note: 'The DOE-25 for this year has not been published.' };
      return { lines: [['Sale of bonds and notes (Capital Projects Fund)', money(r.fin_bonds)], ['From capital reserve and other trust funds (General Fund)', money(r.fin_res)]],
        note: 'DOE-25 revenue and other financing sources. The bond proceeds of 2019-20 to 2021-22 are the borrowing behind the larger bond balance and construction spending shown elsewhere. Transfers from trust funds were $200,000 in 2021-22 and $500,000 in 2024-25; the DOE-25 does not say what they paid for.' };
    }
  };
  ROWS.sgp.chg = { get: function (r) { return r.sgp_rea; }, kind: 'pts', note: 'reading' };
  ROWS.grp.chg = { get: function (r) { return r.ela_iep; }, kind: 'pts', note: 'students with IEPs' };
  ROWS.att.chg = { get: function (r) { return r.att; }, kind: 'pts', dec: true };
  ROWS.rate.chg = { get: function (r) { return r.tax_dur; }, kind: 'pct', note: 'Durham assessed rate; after revaluations' };
  ROWS.lvl.chg = { get: function (r) { return r.cpp_el; }, kind: 'pct', note: 'elementary' };
  ROWS.spec.chg = { get: function (r) { return r.spec_pps; }, kind: 'pct' };
  ROWS.adm.chg = { get: function (r) { return r.adm_share; }, kind: 'pts', dec: true };
  ROWS.bldg.chg = { get: function (r) { return r.plant_pps; }, kind: 'pct', note: 'plant operations' };
  ROWS.pay.chg = { get: function (r) { return r.local_pps; }, kind: 'pct', note: 'local property tax' };
  ROWS.aid.chg = { get: function (r) { return r.adq_total; }, kind: 'pct', note: 'total state grant' };
  ROWS.cmp.chg = { get: function (r) { return r.cpp_vs_avg; }, kind: 'pts', dec: true, note: 'gap vs. NH average' };
  ROWS.share.chg = { get: function (r) { return r.lsh_dur; }, kind: 'pts', note: 'Durham share' };
  ROWS.base.chg = { get: function (r) { return r.eq_pps; }, kind: 'pct', note: 'value per student' };
  ROWS.tstart.chg = { get: function (r) { return r.t_start; }, kind: 'pct', note: 'starting salary' };
  ROWS.tavg.chg = { get: function (r) { return r.t_avg; }, kind: 'pct', note: 'average salary' };
  ROWS.tmax.chg = { get: function (r) { return r.ts_ma_max; }, kind: 'pct', note: 'top of master’s scale' };
  ROWS.cpay.chg = { get: function (r) { return r.co_sup; }, kind: 'pct', note: 'superintendent salary' };
  ROWS.ratio.chg = { get: function (r) { return r.ratio; }, kind: 'pct', dec: true, note: 'students per teacher' };
  ROWS.staff.chg = { get: function (r) { return r.instr_sal; }, kind: 'pct', note: 'salaries' };
  var D0 = null;

  function setYearButtons() {
    document.querySelectorAll('.os-yr').forEach(function (b) {
      var on = +b.getAttribute('data-i') === sel;
      b.setAttribute('aria-pressed', String(on));
      var st = b.parentNode;
      if (on && st && st.scrollWidth > st.clientWidth) st.scrollLeft = b.offsetLeft - (st.clientWidth - b.offsetWidth) / 2;
    });
  }
  function redrawAll() {
    NAMES.forEach(function (k) { dash.draw('label-' + k); dash.draw('chart-' + k); dash.draw('src-' + k); });
  }
  function setSel(i) {
    sel = i;
    setYearButtons();

    redrawAll();
  }

  // When the selected year has no value for a row (not yet published, no test), show the nearest year that does
  // (latest earlier year first, then a later one) and say so.
  function effIdx(k, D) {
    var L = ROWS[k].label;
    function ok(i) { var l = L(D[i]); return !(l && (l.big === '\u2014' || l.tag === 'Pending' || l.tag === 'No test')); }
    if (ok(sel)) return sel;
    var i;
    for (i = sel - 1; i >= 0; i--) if (ok(i)) return i;
    for (i = sel + 1; i < D.length; i++) if (ok(i)) return i;
    return sel;
  }

  function autoDom(spec, D) {
    var vs = [];
    spec.series.forEach(function (s) { D.forEach(function (r) { var v = s.get(r); if (v != null) vs.push(v); }); });
    var lo = Math.min.apply(null, vs), hi = Math.max.apply(null, vs);
    var span = hi - lo, raw = span / 3;
    var p = Math.pow(10, Math.floor(Math.log10(raw)));
    var st = [1, 2, 2.5, 5, 10].map(function (m) { return m * p; }).filter(function (s) { return s >= raw; })[0];
    var d0 = Math.floor((lo - span * 0.08) / st) * st, d1 = Math.ceil((hi + span * 0.08) / st) * st;
    var ticks = [];
    for (var t = Math.ceil(d0 / st) * st; t < d1; t += st) ticks.push(t);
    return { domain: [d0, d1], ticks: ticks };
  }

  function renderChart(host, k, D) {
    var spec = ROWS[k];
    var es = effIdx(k, D);
    host.replaceChildren();
    host.style.position = 'relative';
    var W = Math.max(260, host.clientWidth || 560);
    var showX = true;
    var H = showX ? 150 : 128;
    var m = { l: k === 'budget' ? 58 : 50, r: 12, t: 10, b: showX ? 24 : 8 };
    var n = D.length;
    var pad = 16;
    var step = (W - m.l - m.r - pad * 2) / (n - 1);
    var x = function (i) { return m.l + pad + i * step; };
    var dm = (mode !== 'nom' && spec.money && !spec.split) ? autoDom(spec, D) : { domain: spec.domain || [0, 100], ticks: spec.ticks };
    var d0 = dm.domain[0], d1 = dm.domain[1];
    var y = spec.split ? function (v) {
      var sp = spec.split, ph = H - m.t - m.b;
      if (v >= sp[2]) return m.t + ph * 0.36 * (1 - (v - sp[2]) / (sp[3] - sp[2]));
      return m.t + ph * (0.46 + 0.54 * (1 - (v - sp[0]) / (sp[1] - sp[0])));
    } : function (v) { return m.t + (H - m.t - m.b) * (1 - (v - d0) / (d1 - d0)); };

    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, width: '100%', height: H, role: 'img', 'aria-label': spec.aria });
    host.appendChild(svg);

    // selected band
    svgEl('rect', { x: x(es) - step / 2, y: 0, width: step, height: H - m.b + 6, rx: 6, fill: 'var(--rc)', 'fill-opacity': 0.13 }, svg);
    // column guides
    D.forEach(function (r, i) { svgEl('line', { x1: x(i), x2: x(i), y1: m.t - 4, y2: H - m.b, class: 'gl' }, svg); });
    // y ticks
    dm.ticks.forEach(function (t, j) {
      var yy = y(t);
      svgEl('line', { x1: m.l, x2: W - m.r, y1: yy, y2: yy, class: j === 0 ? 'bl' : 'gl' }, svg);
      var tx = svgEl('text', { x: m.l - 8, y: yy + 4, 'text-anchor': 'end', class: 'ax' }, svg);
      tx.textContent = spec.tickFmt(t);
    });
    if (spec.split) {
      var by = m.t + (H - m.t - m.b) * 0.41;
      svgEl('line', { x1: m.l - 5, x2: m.l + 5, y1: by + 1, y2: by - 3, stroke: 'var(--color-fg-muted)', 'stroke-width': 1.2 }, svg);
      svgEl('line', { x1: m.l - 5, x2: m.l + 5, y1: by + 5, y2: by + 1, stroke: 'var(--color-fg-muted)', 'stroke-width': 1.2 }, svg);
    }
    // x labels
    if (showX) {
      D.forEach(function (r, i) {
        var tx = svgEl('text', { x: x(i), y: H - 6, 'text-anchor': 'middle', class: 'ax' + (i === es ? ' on' : '') }, svg);
        tx.textContent = (step >= 38 ? 'FY' : '\u2019') + r.short.slice(3);
      });
    }
    // no-test marks
    D.forEach(function (r, i) {
      if (r.no_test && spec.noTestMark) {
        var nt = svgEl('text', { x: x(i), y: (m.t + H - m.b) / 2 + 3, 'text-anchor': 'middle', class: 'nt' }, svg);
        nt.textContent = 'no test';
      }
    });
    // series
    spec.series.forEach(function (s) {
      var pts = [];
      D.forEach(function (r, i) {
        var v = s.get(r);
        if (v != null) pts.push({ i: i, v: v, r: r });
      });
      var color = (s.comp || s.sym === 'tri') ? 'var(--color-fg-muted)' : 'var(--rc)';
      var j;
      for (j = 1; j < pts.length; j++) {
        var a = pts[j - 1], b = pts[j];
        if (b.i - a.i > 1) continue;
        var dotted = s.main && s.prov && (s.prov(a.r) || s.prov(b.r));
        svgEl('line', {
          x1: x(a.i), y1: y(a.v), x2: x(b.i), y2: y(b.v),
          stroke: color, 'stroke-width': (s.comp || s.sym === 'tri') ? 1.5 : (s.alt ? 1.8 : 2.4), 'stroke-linecap': 'round',
          'stroke-dasharray': s.sym === 'tri' ? '2 3' : (s.comp ? '5 4' : (s.alt ? '7 3 1 3' : (dotted ? '1.5 5' : 'none')))
        }, svg);
      }
      pts.forEach(function (p) {
        var on = p.i === es;
        var hollow = s.comp || s.sym === 'tri' || (s.prov && s.prov(p.r));
        var fill = hollow ? 'var(--color-panel)' : color;
        var cx = x(p.i), cy = y(p.v);
        if (s.sym === 'tri') {
          var qt = on ? 6 : 4.5;
          svgEl('polygon', { points: cx + ',' + (cy - qt) + ' ' + (cx + qt) + ',' + (cy + qt * 0.85) + ' ' + (cx - qt) + ',' + (cy + qt * 0.85), fill: fill, stroke: color, 'stroke-width': 1.5 }, svg);
        } else if (s.comp) {
          var q = on ? 6 : 4.5;
          svgEl('polygon', { points: cx + ',' + (cy - q) + ' ' + (cx + q) + ',' + cy + ' ' + cx + ',' + (cy + q) + ' ' + (cx - q) + ',' + cy, fill: fill, stroke: color, 'stroke-width': 1.6 }, svg);
        } else if (s.alt) {
          var q2 = on ? 5.5 : 4;
          svgEl('rect', { x: cx - q2, y: cy - q2, width: q2 * 2, height: q2 * 2, rx: 1.5, fill: color, 'fill-opacity': 0.9, stroke: 'var(--color-panel)', 'stroke-width': 1.2 }, svg);
        } else {
          svgEl('circle', { cx: cx, cy: cy, r: on ? 6 : 3.6, fill: fill, stroke: on ? 'var(--color-panel)' : color, 'stroke-width': on ? 2 : 1.8 }, svg);
          if (on && hollow) svgEl('circle', { cx: cx, cy: cy, r: 6, fill: 'none', stroke: color, 'stroke-width': 2 }, svg);
        }
      });
    });

    // tooltip
    var tip = div('os-tip');
    tip.hidden = true;
    host.appendChild(tip);
    function showTip(i) {
      var r = D[i];
      var t = spec.tip(r);
      tip.replaceChildren();
      var h = document.createElement('h4');
      h.textContent = 'FY ' + r.fy;
      tip.appendChild(h);
      var st = document.createElement('span');
      st.className = 'st';
      st.textContent = stat(r);
      tip.appendChild(st);
      var dl = document.createElement('dl');
      t.lines.forEach(function (ln) {
        var dt = document.createElement('dt'); dt.textContent = ln[0];
        var dd = document.createElement('dd'); dd.textContent = ln[1];
        dl.appendChild(dt); dl.appendChild(dd);
      });
      tip.appendChild(dl);
      if (t.note) { var p = document.createElement('p'); p.textContent = t.note; tip.appendChild(p); }
      if (mode !== 'nom' && (spec.money || spec.tipMoney)) {
        var M = MODES[mode];
        var u = mode === 'cpi' ? 'months' : 'quarters';
        var extra = '';
        if (r.partial) extra = (mode === 'cpi' && r.n_used === 11) ? ' The index averages 11 of 12 months because no October 2025 CPI was published.' : ' The index averages only the ' + r.n_used + ' of ' + M.nn + ' ' + u + ' published so far.';
        var p2 = document.createElement('p');
        p2.textContent = 'Shown in FY 2024-25 dollars, adjusted with ' + M.label + '.' + extra;
        tip.appendChild(p2);
      }
      document.querySelectorAll('.os-tip').forEach(function (el) { if (el !== tip) el.hidden = true; });
      tip.classList.toggle('is-compact', t.lines.length >= 7 || !!(t.note && t.note.length > 260));
      tip.hidden = false;
      var cw = host.clientWidth || W, sc = cw / W;
      var tw = tip.offsetWidth, th = tip.offsetHeight;
      var xi = x(i) * sc, stp = step * sc;
      var left = xi + stp / 2 + 6;
      if (left + tw > cw) left = xi - stp / 2 - 6 - tw;
      if (left < 0) left = Math.max(0, Math.min(cw - tw, xi - tw / 2));
      var rowEl = host.closest('.os-row');
      var maxB = rowEl ? Math.max(H, rowEl.offsetHeight - 22) : H;
      var top = th <= H ? Math.max(0, Math.min(H - th, 6)) : Math.max(-12, Math.min(0, maxB - th));
      tip.style.left = Math.round(left) + 'px';
      tip.style.top = Math.round(top) + 'px';
    }
    D.forEach(function (r, i) {
      var hit = svgEl('rect', { x: x(i) - step / 2, y: 0, width: step, height: H, class: 'hit' }, svg);
      hit.addEventListener('pointerenter', function () { showTip(i); });
      hit.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') tip.hidden = true; });
      hit.addEventListener('click', function () { setSel(i); });
    });
    svg.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') tip.hidden = true; });
  }

  function renderLabel(host, k, D) {
    var es = effIdx(k, D);
    var r = D[es];
    var L = ROWS[k].label(r);
    var real = mode !== 'nom' && ROWS[k].money;
    if (real) L.sub += ' · FY 2024-25 dollars';
    host.replaceChildren();
    if (es !== sel) host.appendChild(div('os-latest', (es < sel ? 'Latest available: FY ' : 'Nearest available: FY ') + r.fy + ' (no value for FY ' + D[sel].fy + ')'));
    var big = div('os-big', L.big);
    if (!real) {
      big.setAttribute('data-source', L.src);
      big.setAttribute('data-field', L.field);
      big.setAttribute('data-where', 'fy=' + r.fy);
    }
    host.appendChild(big);
    host.appendChild(div('os-sub', L.sub));
    var C = ROWS[k].chg;
    if (C && !(L.delta && /since/.test(L.delta))) {
      var cur = C.get(r), bi = -1, i;
      for (i = 0; i < D.length; i++) { if (C.get(D[i]) != null) { bi = i; break; } }
      if (cur != null && bi >= 0) {
        var txt;
        if (D[es] === D[bi]) txt = 'Base year' + (bi > 0 ? ' (FY ' + D[bi].fy + ')' : '');
        else {
          var d = C.kind === 'pct' ? (cur / C.get(D[bi]) - 1) * 100 : cur - C.get(D[bi]);
          var mag = Math.abs(d);
          var u = C.kind === 'pct' ? '%' : (C.unit ? ' ' + C.unit : (Math.abs(mag - 1) < 0.05 ? ' point' : ' points'));
          var num1 = (C.kind === 'pct' || C.dec) ? mag.toFixed(1) : String(Math.round(mag));
          txt = (mag < 0.05 ? '▬ No change' : arrow(d) + ' ' + num1 + u) + ' since FY ' + D[bi].fy + (C.note ? ' (' + C.note + ')' : '');
        }
        host.appendChild(div('os-delta os-chg', txt));
      }
    }
    if (L.delta) host.appendChild(div('os-delta', L.delta));
    var tag = div('os-tag' + (L.prov ? ' is-prov' : ''), L.tag);
    host.appendChild(tag);
  }

  NAMES.forEach(function (k) {
    dash.draw('chart-' + k, function (el) {
      var D = getData();
      if (!D) { el.textContent = '—'; return; }
      renderChart(el, k, D);
    });
    dash.draw('label-' + k, function (el) {
      var D = getData();
      if (!D) { el.textContent = '—'; return; }
      renderLabel(el, k, D);
    });
  });


  // ---- Direct source links for the selected year ----
  var SRC = window.__SRC.SRC;
  var SRCMAP = window.__SRC.MAP;
  var BUDED = { 2018: '2018', 2019: '2019', 2020: '2020', 2021: '2020', 2022: '2021', 2023: '2022', 2024: '2023' };
  function srcKey(s, r) {
    var y = parseInt(r.fy, 10);
    if (s.k === 'fy') return r.fy;
    if (s.k === 'ty') return String(y);
    if (s.k === 'ef') return String(r.adm_file);
    if (s.k === 'endy') return String(y + 1);
    if (s.k === 'ar') return String(Math.min(2026, y + 2));
    if (s.k === 'bud') return BUDED[y + 1] || null;
    if (s.k === 'arap') return y + 1 <= 2024 ? String(y + 1) : null;
    if (s.k === 'arv') return y + 1 >= 2018 && y + 1 <= 2027 ? String(y + 1) : null;
    if (s.k === 'arp') return y >= 2018 && y <= 2024 ? String(y) : null;
    return null;
  }
  function fileExt(u) { var m = /\.(csv|pdf|xlsx|xls)(?:$|\?)/i.exec(u); return m ? m[1].toUpperCase() : (/DownloadRecords/.test(u) ? 'XLSX' : ''); }
  var REPO = 'https://github.com/C2BB/orcsd_10_year_glance/blob/main/raw/';
  // Path of the mirrored copy in the repo's raw/ folder (verified against raw/MANIFEST.csv by build/verify_raw.py).
  function rawPath(u) {
    var m;
    if (/education\.nh\.gov|revenue\.nh\.gov/.test(u)) {
      var path = decodeURIComponent(u.replace(/^https?:\/\/[^\/]+/, '').replace(/[?#].*$/, ''));
      m = /^.*\/files\/(.*)$/.exec(path); if (!m) return null;
      var a = m[1].replace(/\//g, '__');
      if (/\/(assessment\d+|disagg[\w-]*|publicdata[\w-]*|publicdisagg[\w-]*)\.csv$/.test(path)) a += '.gz';
      if (a.indexOf('cooperative-school-district') >= 0) a = 'dra--' + a.split('__').pop();
      return (/education/.test(u) ? 'nh-doe/' : 'nh-dra/') + a;
    }
    if (/reports\.collegeboard\.org/.test(u)) return 'collegeboard/' + decodeURIComponent(u.replace(/^.*\//, '')).replace(/ /g, '-');
    if (/orcsd\.org/.test(u)) {
      m = /\/files\/documents\/(.*)$/.exec(decodeURIComponent(u));
      return m ? 'orcsd/' + m[1].replace(/ /g, '_').replace(/\//g, '__') : (/1823327/.test(u) ? 'orcsd/web/news_2026-03-10_official-voting-results.html' : null);
    }
    m = /DownloadRecords\?id=(\d+)/.exec(u); return m ? 'nh-doe25/DOE25_id' + m[1] + '.xlsx' : null;
  }
  function aLink(href, text) {
    var a = document.createElement('a');
    a.href = href; a.target = '_blank'; a.rel = 'noopener'; a.textContent = text;
    return a;
  }
  function renderSrc(host, k, D) {
    var r = D[effIdx(k, D)];
    var has = ROWS[k].label(r).big !== '\u2014';
    host.replaceChildren();
    host.appendChild(document.createTextNode('Data: '));
    var first = true, shown = {};
    function sep() { if (!first) host.appendChild(document.createTextNode(' \u00b7 ')); first = false; }
    (SRCMAP[k] || []).forEach(function (id) {
      var s = SRC[id], url = null, text = null, kk;
      if (s.k === 'one') { url = s.u; text = s.n; }
      else if (s.k === 'page') { url = s.page; text = s.pn; }
      else if (has && (kk = srcKey(s, r)) && s.m[kk]) {
        url = s.m[kk];
        text = s.k === 'arv' && kk === '2027' ? 'ORCSD official results, March 10, 2026' : s.n + ', ' + (/^ar/.test(s.k) || s.k === 'bud' ? kk + ' edition' : (s.lab || 'FY ') + (s.k === 'fy' ? r.fy : (s.lb ? s.lb[kk] : kk)));
        var x = fileExt(url); if (x) text += ' (' + x + ')';
      }
      if (!url) { if (shown[s.page]) return; shown[s.page] = 1; }
      sep();
      if (url) { host.appendChild(aLink(url, text)); var rp = s.k === 'page' ? null : rawPath(url); if (rp) { host.appendChild(document.createTextNode(' (')); var ra = aLink(REPO + rp, 'repo copy'); ra.className = 'rawcopy'; host.appendChild(ra); host.appendChild(document.createTextNode(')')); } }
      else { host.appendChild(aLink(s.page, s.pn)); host.appendChild(document.createTextNode(' (no file for this year)')); }
    });
    sep();
    var all = aLink('#os-sources', 'all files by year');
    all.addEventListener('click', function () { var d = document.getElementById('os-sources'); if (d && d.tagName === 'DETAILS') d.open = true; else { var p = d && d.closest('details'); if (p) p.open = true; } });
    host.appendChild(all);
  }
  NAMES.forEach(function (k) {
    dash.draw('src-' + k, function (el) {
      var D = getData();
      if (!D) return;
      renderSrc(el, k, D);
    });
  });

  function headlineDraw(name, field, fmt) {
    dash.draw(name, function (el) {
      var h = dash.data('headline');
      if (h.status !== 'ok' || !h.data.length) { el.textContent = '—'; return; }
      el.setAttribute('data-source', 'headline');
      el.setAttribute('data-field', field);
      el.setAttribute('data-row', '0');
      el.textContent = fmt(h.data[0][field]);
    });
  }
  headlineDraw('t-spend', 'spend_pct', signPct);
  headlineDraw('t-spend-cpi', 'spend_cpi_pct', signPct);
  headlineDraw('t-spend-eci', 'spend_eci_pct', signPct);
  headlineDraw('t-cpp', 'cpp_pct', signPct);
  headlineDraw('t-cpp-cpi', 'cpp_cpi_pct', signPct);
  headlineDraw('t-cpp-eci', 'cpp_eci_pct', signPct);
  headlineDraw('t-enr', 'enrollment_pct', signPct);
  headlineDraw('t-elamin', 'ela_min', function (v) { return v + '%'; });
  headlineDraw('t-elamax', 'ela_max', function (v) { return v + '%'; });
  headlineDraw('t-stmin', 'state_min', function (v) { return v + '%'; });
  headlineDraw('t-stmax', 'state_max', function (v) { return v + '%'; });

  document.querySelectorAll('.os-yr').forEach(function (b) {
    b.addEventListener('click', function () { setSel(+b.getAttribute('data-i')); });
  });
  setYearButtons();

  var MODE_NOTE = {
    nom: 'Dollars as reported in each year, with no adjustment for inflation.',
    cpi: 'All dollar figures restated in FY 2024-25 dollars using the Northeast urban CPI-U (BLS), averaged July to June.',
    eci: 'All dollar figures restated in FY 2024-25 dollars using the BLS Employment Cost Index for state and local government education workers, a measure of what school labor costs, averaged July to June.'
  };
  dash.draw('modenote', function (el) { el.textContent = MODE_NOTE[mode]; });
  var MODE_SHORT = {
    nom: 'Showing dollars as recorded in each year.',
    cpi: 'Showing everything in FY 2024-25 dollars (Northeast CPI-U).',
    eci: 'Showing everything in FY 2024-25 dollars (education labor costs, ECI).'
  };
  dash.draw('modeshort', function (el) { el.textContent = MODE_SHORT[mode]; });
  // Tag on each dollar row: whether it follows the switch, and what it is showing right now.
  var CHIP_B = ['fnmix', 'instr', 'local', 'ben', 'adm', 'share', 'eff', 'cred', 'efa', 'ctc'];
  var CHIP_C = { rks: 'Every town is compared in the same year, so the dollar figures in the hover are as recorded; inflation does not apply.', peer: 'Every district is compared in the same year, so ranks and the dollar figures in the hover are as recorded; inflation does not apply.', base: 'Property values are market prices, not spending, so they are shown as recorded.', rate: 'A tax rate per $1,000 of value is a ratio, so inflation does not apply to it.', timp: 'An estimated change in a tax rate per $1,000 of value is a ratio, so inflation does not apply to it.' };
  CHIP_B.forEach(function (k) { ROWS[k].tipMoney = true; });
  var CHIP_NAMES = Object.keys(ROWS).filter(function (k) { return ROWS[k].money; }).concat(CHIP_B, Object.keys(CHIP_C));
  CHIP_NAMES.forEach(function (k) {
    dash.draw('chip-' + k, function (el) {
      var real = mode !== 'nom';
      var t, cls, tip = '';
      if (CHIP_C[k]) { t = 'Not adjusted'; cls = 'os-chip os-chip-n'; tip = CHIP_C[k]; }
      else if (ROWS[k].money) { t = real ? 'In FY 2024-25 dollars' : '$ adjusts with the switch'; cls = 'os-chip os-chip-a' + (real ? ' on' : ''); }
      else { t = real ? 'Dollar details in FY 2024-25 dollars' : 'Dollar details adjust'; cls = 'os-chip os-chip-b' + (real ? ' on' : ''); tip = 'The chart shows a share or rate, which inflation does not change. Dollar amounts in the hover details follow the switch.'; }
      el.replaceChildren();
      var s = document.createElement('span');
      s.className = cls; s.textContent = t; if (tip) s.title = tip;
      el.appendChild(s);
    });
  });
  function setModeButtons() {
    document.querySelectorAll('.os-md').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-m') === mode));
    });
    dash.draw('modenote');
    dash.draw('modeshort');
    CHIP_NAMES.forEach(function (k) { dash.draw('chip-' + k); });
  }
  document.querySelectorAll('.os-md').forEach(function (b) {
    b.addEventListener('click', function () { mode = b.getAttribute('data-m'); setModeButtons(); redrawAll(); });
  });
  setModeButtons();


  // ---- Deep links: every section, row and note heading has an address (#ela, #who-pays, #notes-attendance)
  (function () {
    var root = document.querySelector('.os');
    if (!root) return;
    var SEC = {
      'Spending, enrollment and budget': 'spending',
      'Cost per student, and how it compares': 'cost-per-student',
      'Overview': 'main',
      'Where the money comes from': 'money-in',
      'Where the money goes': 'money-out',
      'Students and results': 'results',
      'Who pays: local taxes, state aid and federal aid': 'who-pays',
      'How Durham, Lee and Madbury share the school bill': 'town-shares',
      'Who our students are': 'students',
      'How students are doing': 'results',
      'School climate and safety': 'climate-and-safety',
      'More detail': 'more-detail'
    };
    var ALIAS = { sources: 'os-sources', notes: 'os-notes' };
    var used = {};
    function slug(t) { return t.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 56); }
    function claim(id) { var base = id, n = 2; while (used[id] || (document.getElementById(id) && !used[id] && document.getElementById(id).getAttribute('data-anchor') == null)) { id = base + '-' + n++; } used[id] = 1; return id; }
    var live = document.createElement('div');
    live.className = 'os-copied'; live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite');
    root.appendChild(live);
    var liveT = 0;
    function say(msg) { live.textContent = msg; live.classList.add('on'); clearTimeout(liveT); liveT = setTimeout(function () { live.classList.remove('on'); live.textContent = ''; }, 2200); }
    function mk(id, label) {
      var a = document.createElement('a');
      a.className = 'os-anchor'; a.href = '#' + id; a.setAttribute('aria-label', 'Link to ' + label);
      a.title = 'Link to this ' + (label.length > 60 ? 'item' : 'item');
      a.innerHTML = '<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M6.5 9.5l3-3M7 4.5l1-1a2.8 2.8 0 014 4l-1 1M9 11.5l-1 1a2.8 2.8 0 01-4-4l1-1" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
      a.addEventListener('click', function () {
        setTimeout(function () {
          try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(location.href).then(function () { say('Link copied'); }, function () {}); } catch (e) {}
        }, 0);
      });
      return a;
    }
    var toc = [];
    root.querySelectorAll('h2.os-h2').forEach(function (h) {
      var t = h.textContent.trim(), id = claim(SEC[t] || slug(t));
      h.id = id; h.setAttribute('data-anchor', '1'); h.classList.add('os-anch'); h.appendChild(mk(id, t));
      toc.push([id, t]);
    });
    var more = root.querySelector('details.os-more');
    if (more) {
      more.id = 'more-detail'; more.setAttribute('data-anchor', '1'); used['more-detail'] = 1;
      toc.push(['more-detail', 'More detail (65 measures)']);
      more.addEventListener('toggle', function () {
        document.querySelectorAll('.os-tip').forEach(function (t) { t.hidden = true; });
        if (more.open) {
          try { redrawAll(); } catch (e) {}
          requestAnimationFrame(function () { try { redrawAll(); } catch (e) {} });
        }
      });
    }
    root.querySelectorAll('section.os-row[data-k]').forEach(function (r) {
      var id = claim(r.getAttribute('data-k')), nm = r.querySelector('.os-name');
      r.id = id; r.setAttribute('data-anchor', '1');
      if (nm) {
        var lab = nm.textContent.trim(), sp = document.createElement('span');
        while (nm.lastChild && !(nm.lastChild.nodeType === 1 && nm.lastChild.classList.contains('os-dot'))) sp.insertBefore(nm.lastChild, sp.firstChild);
        sp.id = (nm.id || 'os-n-' + id) + '-t'; nm.appendChild(sp); r.setAttribute('aria-labelledby', sp.id);
        nm.classList.add('os-anch'); nm.appendChild(mk(id, lab));
      }
    });
    var notes = root.querySelector('details.os-notes');
    if (notes) {
      notes.id = 'os-notes'; notes.setAttribute('data-anchor', '1'); used['os-notes'] = 1;
      notes.querySelectorAll('h3').forEach(function (h) {
        var id = h.id || claim('notes-' + slug(h.textContent)); h.id = id; h.setAttribute('data-anchor', '1'); used[id] = 1;
        h.classList.add('os-anch'); h.appendChild(mk(id, h.textContent.trim()));
      });
    }
    var take = root.querySelector('header.os-head');
    if (take && toc.length) {
      var nav = document.createElement('nav');
      nav.className = 'os-toc'; nav.setAttribute('aria-label', 'Jump to a section');
      nav.innerHTML = '<span class="os-toc-l">Jump to</span>' + toc.map(function (s) { return '<a href="#' + s[0] + '">' + s[1].replace(/&/g, '&amp;') + '</a>'; }).join('');
      take.parentNode.insertBefore(nav, take.nextSibling);
    }
    var bar = root.querySelector('.os-ctl');
    function bh() { if (bar) root.style.setProperty('--os-sticky', bar.offsetHeight + 'px'); }
    bh(); window.addEventListener('resize', bh); window.addEventListener('load', bh);
    var hl = 0;
    function go(first) {
      var h = location.hash.replace(/^#/, '');
      if (!h) return;
      try { h = decodeURIComponent(h); } catch (e) {}
      var el = document.getElementById(ALIAS[h] || h);
      if (!el || !root.contains(el)) return;
      var opened = false;
      for (var d = el.closest('details'); d; d = d.parentElement && d.parentElement.closest('details')) { if (!d.open) opened = true; d.open = true; }
      el.scrollIntoView({ block: 'start', behavior: first ? 'auto' : 'smooth' });
      if (opened) setTimeout(function () { el.scrollIntoView({ block: 'start' }); }, 200);
      document.querySelectorAll('.is-target').forEach(function (x) { x.classList.remove('is-target'); });
      el.classList.add('is-target'); clearTimeout(hl); hl = setTimeout(function () { el.classList.remove('is-target'); }, 2600);
      if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
      try { el.focus({ preventScroll: true }); } catch (e) {}
    }
    window.addEventListener('hashchange', function () { go(false); });
    go(true);
    window.addEventListener('load', function () { if (location.hash) go(true); });
  })();

  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' && !(e.target.closest && e.target.closest('.os-chart'))) {
      document.querySelectorAll('.os-tip').forEach(function (t) { t.hidden = true; });
    }
  });
  window.addEventListener('scroll', function () {
    document.querySelectorAll('.os-tip').forEach(function (t) { if (!t.hidden) t.hidden = true; });
  }, { passive: true });
})();
