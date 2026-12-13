/**
 * SOCC Incident Drill Deck — 2-File Google Apps Script + Google Sheets Shell
 * 100% Open Source (MIT). Zero external dependencies, zero servers, copy-and-paste ready.
 *
 * 4-Step Setup:
 *   1. Create a blank Google Sheet -> Extensions -> Apps Script.
 *   2. Paste this file into Code.gs, then click (+) -> HTML, name it "Index", and paste Index.html.
 *   3. Reload the Google Sheet -> click "SOCC Drill Deck -> Create Template Tabs" and fill in your cards.
 *   4. Click Deploy -> New deployment -> Web app -> open your Web App URL to play live!
 *      (Tip: append ?format=json to the Web App URL anytime to fetch the raw JSON pack.)
 */

var SHEET_NAMES = {
  META: 'Meta',
  VECTORS: 'Vectors',
  PIVOTS: 'Pivots',
  PERSONAS: 'Personas',
  TWISTS: 'Twists',
  CARDS: 'Cards'
};

/**
 * Adds the custom "SOCC Drill Deck" menu whenever the spreadsheet opens.
 */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('SOCC Drill Deck')
    .addItem('Create Template Tabs', 'setupTemplateSheets')
    .addItem('Show / Copy Pack JSON', 'showPackJsonDialog')
    .addItem('Preview Pack Summary', 'showPackSummaryAlert')
    .addToUi();
}

/**
 * Creates and styles all 6 scenario tabs with exact headers and starter example rows.
 * Existing tabs with data are preserved (never overwritten).
 */
function setupTemplateSheets() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var created = [];

  var definitions = [
    {
      name: SHEET_NAMES.META,
      headers: ['key', 'value', 'notes'],
      rows: [
        ['schemaVersion', '1.0', 'Keep as 1.0'],
        ['packId', 'team_sheet_drill_pack', 'Unique snake_case pack identifier'],
        ['name', 'Team Tabletop Drill Pack', 'Display title shown in the simulator (max 80 chars)'],
        ['description', 'Custom SOC incident response scenarios maintained in Google Sheets.', 'Short 1-2 sentence pack summary'],
        ['author', 'SOC Engineering Team', 'Pack author or team label']
      ]
    },
    {
      name: SHEET_NAMES.VECTORS,
      headers: [
        'id', 'name', 'mitre', 'products', 'summary', 'openingAlert',
        'detectCards', 'mitigateCards', 'clueTelemetry', 'partialHint',
        'mitigationTelemetry', 'baseRps', 'baseGbps', 'baseErrPct'
      ],
      rows: [
        [
          'sheet_api_token_abuse',
          'Compromised Service Account Token Replay',
          'T1528',
          'api, siem',
          'Leaked CI service token is replaying high-volume read requests against internal customer endpoints from an external ASN.',
          'API-GW P1: Service token svc-sync-prod spiked 18x from 203.0.113.64 (AS64540) querying /v2/accounts/export.',
          'audit_oauth_api, correlate_siem_auth',
          'rotate_revoke_tokens, deploy_l7_mitigation',
          'API-AUDIT: Bearer token family tok_991a replayed from unapproved ASN AS64540 while legitimate CI runner 192.0.2.21 is idle.',
          'Requests pass auth with HTTP 200 OK—audit OAuth token activity and SIEM identity correlation.',
          'IAM-REVOKE: Revoked svc-sync-prod token family, rotated signing secret, and enforced mTLS binding. Replay traffic now 401.',
          85,
          3.2,
          19
        ],
        [
          'sheet_edge_cache_bypass',
          'Cache-Busting Query Storm on Search API',
          'T1499.003',
          'waf, ddos, cloud',
          'Distributed bot fleet appends randomized query parameters to /api/search to bypass edge caching and saturate origin databases.',
          'EDGE-WAF P1: Cache hit ratio dropped from 92% to 17%; uncached /api/search?nonce=* surged to 240k RPS with 504 timeouts.',
          'inspect_waf_ja4, query_origin_dns',
          'deploy_l7_mitigation, activate_bgp_scrubbing',
          'WAF-JA4: 3,800 rotating IPs share identical headless JA4 fingerprint sending random ?nonce= strings with zero static asset loads.',
          'Traffic appears to be standard GET requests, but origin DB queues are pegging 99% CPU. Inspect WAF JA4 and origin cache hit ratios.',
          'EDGE-MITIGATE: Enabled JA4 challenge and stripped unkeyed query params on /api/search. Cache hit ratio recovered to 89%.',
          240,
          14.8,
          42
        ]
      ]
    },
    {
      name: SHEET_NAMES.PIVOTS,
      headers: [
        'id', 'name', 'mitre', 'products', 'summary',
        'detectCards', 'mitigateCards', 'clueTelemetry', 'mitigationTelemetry', 'availDrain'
      ],
      rows: [
        [
          'sheet_lateral_jump_pivot',
          'East-West Jump Host SSH Pivot',
          'T1021',
          'siem, cloud',
          'Adversary pivoted from an exposed staging node over SSH/22 using a harvested deploy key to probe production database subnets.',
          'hunt_endpoint_tree, correlate_siem_auth',
          'isolate_host, rotate_revoke_tokens',
          'EDR-TREE: staging-worker-04 (192.0.2.72) launched SSH fan-out across 192.0.2.100-112 using copied id_ed25519 deploy key.',
          'HOST-ISOLATE: Quarantined staging-worker-04 at network fabric and revoked compromised SSH CA certificate. Lateral probing halted.',
          6
        ],
        [
          'sheet_webhook_exfil_pivot',
          'Bulk Export Endpoint Data Scraping',
          'T1530',
          'api, waf',
          'Secondary session is quietly iterating sequential report IDs on /v2/reports/{id} to exfiltrate archive payloads while primary alarms fire.',
          'audit_oauth_api, inspect_waf_ja4',
          'deploy_l7_mitigation, rotate_revoke_tokens',
          'API-TRACE: Session iterating /v2/reports/50001..54820 at 55 req/sec with 200 OK payloads (1.4 GB transferred). Missing tenant check.',
          'API-CONTAIN: Blocked sequential object enumeration rule at edge gateway and invalidated active bearer session.',
          5
        ]
      ]
    },
    {
      name: SHEET_NAMES.PERSONAS,
      headers: [
        'id', 'name', 'role', 'initials', 'trait',
        'opening', 'goodProgress', 'twistReaction', 'lowAvailability',
        'lowTrust', 'collateralDamage', 'commsRestored', 'victory', 'defeat'
      ],
      rows: [
        [
          'sheet_ops_director',
          'Jordan Morales',
          'Director of Platform Reliability',
          'JM',
          'Expects crisp telemetry-backed updates and zero unverified blanket blocks.',
          'Bridge is live and customer latency just crossed our P1 threshold—confirm what telemetry is pointing to before we push broad rules.',
          'Solid telemetry confirmation. Keep pressing containment while monitoring legitimate error rates.',
          'Hold on—another dashboard just lit up! Verify whether this is a secondary vector or fallout from our last change.',
          'Customer availability is dropping into Sev-1 breach territory—stabilize ingress immediately!',
          'Leadership is asking for a verified SitRep on this bridge. Brief us with confirmed facts and next ETA.',
          'Wait—partner callbacks just started throwing 403s after that rule push! Carve out an exception right away.',
          'Clear, metrics-backed update. I will hold executive escalations while you finish containment.',
          'Availability is green, error rates are flat, and containment held cleanly. Great work on the bridge.',
          'SLA thresholds breached before containment stabilized. Pull the turn-by-turn audit log for debrief.'
        ]
      ]
    },
    {
      name: SHEET_NAMES.TWISTS,
      headers: [
        'id', 'title', 'severity', 'products', 'summary', 'telemetryLog',
        'resolveCards', 'resolvedLog', 'lockCard', 'lockTurns',
        'availHit', 'trustHit', 'ongoingAvailDrain', 'ongoingTrustDrain'
      ],
      rows: [
        [
          'sheet_partner_webhook_fp',
          'Partner Webhook False-Positive Spike',
          'HIGH',
          'waf, api, cloud',
          'Tightened L7 rate rules just started returning 403 Forbidden to a verified payment partner webhook (203.0.113.92).',
          'TWIST-INJECT: ALERT — Partner webhook 203.0.113.92 returning 100% HTTP 403 on /webhooks/billing-confirm!',
          'tune_fp_exception, inspect_waf_ja4',
          'TWIST-RESOLVED: Added scoped cryptographic signature + CIDR exception for 203.0.113.92. Partner callbacks restored to 200 OK.',
          '',
          '',
          -6,
          -10,
          2,
          5
        ],
        [
          'sheet_exec_bridge_ping',
          'Executive Bridge Escalation Check',
          'HIGH',
          'ddos, waf, siem, cloud, api',
          'Executive leadership joined the Sev-1 bridge requesting immediate confirmation of root cause, blast radius, and containment ETA.',
          'TWIST-INJECT: BRIDGE-JOIN — VP of Engineering joined #sev1-incident-bridge asking for an immediate SitRep and SLA update.',
          'brief_bridge_comms',
          'TWIST-RESOLVED: Delivered concise SitRep with confirmed indicators and ETA. Stakeholders aligned and escalation calmed.',
          '',
          '',
          0,
          -11,
          0,
          6
        ]
      ]
    },
    {
      name: SHEET_NAMES.CARDS,
      headers: ['id', 'name', 'category', 'products', 'cooldown', 'desc', 'genericSuccess'],
      rows: [
        [
          'audit_dns_sinkhole',
          'Audit Recursive DNS & Sinkhole Logs',
          'investigate',
          'cloud, siem',
          0,
          'Optional custom procedure card example: inspect outbound C2 domain lookups and DNS sinkhole hits.',
          'DNS-SINKHOLE: Audited recursive resolver telemetry and correlated outbound C2 beacon domain hits across production subnets.'
        ]
      ]
    }
  ];

  definitions.forEach(function (def) {
    var sheet = ss.getSheetByName(def.name);
    if (!sheet) {
      sheet = ss.insertSheet(def.name);
      created.push(def.name);
    }
    if (sheet.getLastRow() === 0) {
      var allRows = [def.headers].concat(def.rows);
      sheet.getRange(1, 1, allRows.length, def.headers.length).setValues(allRows);
      sheet.setFrozenRows(1);
      sheet.getRange(1, 1, 1, def.headers.length)
        .setFontWeight('bold')
        .setBackground('#0f172a')
        .setFontColor('#e2e8f0');
      sheet.autoResizeColumns(1, Math.min(def.headers.length, 10));
    }
  });

  SpreadsheetApp.getUi().alert(
    'SOCC Drill Deck Template Ready!\n\n' +
    (created.length > 0 ? ('Created tabs: ' + created.join(', ') + '\n') : 'All template tabs already exist (existing data preserved).\n') +
    '\nValid product IDs: ddos, waf, siem, cloud, api\n' +
    'Built-in Investigate cards: inspect_waf_ja4, run_pcap_flow, correlate_siem_auth, query_origin_dns, hunt_endpoint_tree, audit_oauth_api\n' +
    'Built-in Contain cards: deploy_l7_mitigation, activate_bgp_scrubbing, rotate_revoke_tokens, lock_origin_fw, isolate_host, tune_fp_exception, enforce_dnssec_anycast\n' +
    'Built-in Comms card: brief_bridge_comms'
  );
}

/**
 * Web App HTTP GET handler.
 * Returns valid schemaVersion 1.0 JSON (or JSONP when ?callback= is supplied).
 */
function doGet(e) {
  var format = e && e.parameter && e.parameter.format ? String(e.parameter.format).toLowerCase() : '';
  var callback = e && e.parameter && e.parameter.callback ? String(e.parameter.callback).trim() : '';

  if (format === 'json' || callback) {
    var pack = buildPackFromSpreadsheet();
    var jsonText = JSON.stringify(pack, null, 2);
    if (callback && /^[A-Za-z_$][A-Za-z0-9_$.]{0,64}$/.test(callback)) {
      return ContentService
        .createTextOutput(callback + '(' + jsonText + ');')
        .setMimeType(ContentService.MimeType.JAVASCRIPT);
    }
    return ContentService
      .createTextOutput(jsonText)
      .setMimeType(ContentService.MimeType.JSON);
  }

  try {
    return HtmlService.createHtmlOutputFromFile('Index')
      .setTitle('SOCC Incident Drill Deck')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  } catch (err) {
    var fallbackPack = buildPackFromSpreadsheet();
    return ContentService
      .createTextOutput(JSON.stringify(fallbackPack, null, 2))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Direct Apps Script bridge called by Index.html via google.script.run.getDrillPackFromSheet().
 * Loads your Google Sheet's live scenarios with zero CORS issues and zero external servers.
 */
function getDrillPackFromSheet() {
  return buildPackFromSpreadsheet();
}

/**
 * Reads all 6 tabs and returns a normalized SOCC Drill Deck JSON pack object.
 */
function buildPackFromSpreadsheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var meta = readMetaSheet_(ss.getSheetByName(SHEET_NAMES.META));

  var pack = {
    schemaVersion: meta.schemaVersion || '1.0',
    packId: meta.packId || 'google_sheet_pack',
    name: meta.name || ss.getName() || 'Google Sheets Drill Pack',
    description: meta.description || '',
    author: meta.author || 'Google Sheets',
    vectors: readVectors_(ss.getSheetByName(SHEET_NAMES.VECTORS)),
    pivots: readPivots_(ss.getSheetByName(SHEET_NAMES.PIVOTS)),
    personas: readPersonas_(ss.getSheetByName(SHEET_NAMES.PERSONAS)),
    twists: readTwists_(ss.getSheetByName(SHEET_NAMES.TWISTS))
  };

  var customCards = readCards_(ss.getSheetByName(SHEET_NAMES.CARDS));
  if (customCards.length > 0) {
    pack.cards = customCards;
  }

  return pack;
}

/**
 * Opens an in-Sheet modal dialog with copy-ready Pack JSON (ideal for air-gapped or org-restricted setups).
 */
function showPackJsonDialog() {
  var pack = buildPackFromSpreadsheet();
  var jsonStr = JSON.stringify(pack, null, 2);
  var escaped = jsonStr
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  var html =
    '<div style="font-family:system-ui,-apple-system,sans-serif;padding:4px;">' +
      '<p style="margin:0 0 8px;font-size:13px;color:#334155;">' +
        'Copy this JSON and paste it straight into <strong>SOCC Incident Drill Deck &rarr; Import / Manage Packs &rarr; Upload / Paste JSON</strong>.' +
      '</p>' +
      '<textarea id="jsonBox" readonly style="width:100%;height:330px;font-family:monospace;font-size:12px;padding:10px;border:1px solid #cbd5e1;border-radius:8px;box-sizing:border-box;">' +
        escaped +
      '</textarea>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;">' +
        '<span id="copyStatus" style="font-size:12px;color:#059669;font-weight:600;"></span>' +
        '<button onclick="copyPack()" style="background:#0284c7;color:#fff;border:none;border-radius:8px;padding:8px 16px;font-weight:700;cursor:pointer;">Copy Pack JSON</button>' +
      '</div>' +
      '<script>' +
        'function copyPack(){' +
          'var el=document.getElementById("jsonBox");el.select();' +
          'if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(el.value).then(done,fallback);}else{fallback();}' +
          'function fallback(){document.execCommand("copy");done();}' +
          'function done(){document.getElementById("copyStatus").textContent="Copied! Paste into SOCC Drill Deck.";}' +
        '}' +
      '</script>' +
    '</div>';

  var output = HtmlService.createHtmlOutput(html).setWidth(640).setHeight(435);
  SpreadsheetApp.getUi().showModalDialog(output, 'SOCC Drill Deck — Pack JSON');
}

/**
 * Quick summary alert displaying current row counts across all tabs.
 */
function showPackSummaryAlert() {
  var pack = buildPackFromSpreadsheet();
  var cardCount = pack.cards ? pack.cards.length : 0;
  SpreadsheetApp.getUi().alert(
    'Pack: ' + pack.name + ' (' + pack.packId + ')\n\n' +
    '- Vectors: ' + pack.vectors.length + '\n' +
    '- Pivots: ' + pack.pivots.length + '\n' +
    '- Personas: ' + pack.personas.length + '\n' +
    '- Twists: ' + pack.twists.length + '\n' +
    '- Custom Cards: ' + cardCount + '\n\n' +
    'Ready to publish via Deploy -> Web app or copy via "Show / Copy Pack JSON".'
  );
}

/* =========================================================================
 * INTERNAL SHEET PARSING HELPERS
 * ========================================================================= */

function readSheetObjects_(sheet) {
  if (!sheet || sheet.getLastRow() < 2) return [];
  var values = sheet.getDataRange().getValues();
  var headers = values[0].map(function (h) { return String(h || '').trim(); });
  var items = [];

  for (var r = 1; r < values.length; r++) {
    var row = values[r];
    var obj = {};
    var hasValue = false;
    for (var c = 0; c < headers.length; c++) {
      var key = headers[c];
      if (!key) continue;
      var cell = row[c];
      if (cell !== '' && cell !== null && cell !== undefined) {
        hasValue = true;
      }
      obj[key] = cell;
    }
    if (hasValue) items.push(obj);
  }
  return items;
}

function readMetaSheet_(sheet) {
  var meta = {};
  var rows = readSheetObjects_(sheet);
  rows.forEach(function (r) {
    var k = str_(r.key);
    if (k) meta[k] = str_(r.value);
  });
  return meta;
}

function str_(val) {
  return val === null || val === undefined ? '' : String(val).trim();
}

function csvList_(val) {
  var s = str_(val);
  if (!s) return [];
  return s.split(',').map(function (item) { return item.trim(); }).filter(Boolean);
}

function numOr_(val, fallback) {
  if (val === '' || val === null || val === undefined) return fallback;
  var n = Number(val);
  return isNaN(n) ? fallback : n;
}

function readVectors_(sheet) {
  return readSheetObjects_(sheet)
    .filter(function (r) { return str_(r.name); })
    .map(function (r) {
      return {
        id: str_(r.id) || undefined,
        name: str_(r.name),
        mitre: str_(r.mitre) || 'T1190',
        products: csvList_(r.products),
        summary: str_(r.summary),
        openingAlert: str_(r.openingAlert),
        detectCards: csvList_(r.detectCards),
        mitigateCards: csvList_(r.mitigateCards),
        clueTelemetry: str_(r.clueTelemetry),
        partialHint: str_(r.partialHint) || undefined,
        mitigationTelemetry: str_(r.mitigationTelemetry),
        baseRps: numOr_(r.baseRps, 120),
        baseGbps: numOr_(r.baseGbps, 14.5),
        baseErrPct: numOr_(r.baseErrPct, 32)
      };
    });
}

function readPivots_(sheet) {
  return readSheetObjects_(sheet)
    .filter(function (r) { return str_(r.name); })
    .map(function (r) {
      return {
        id: str_(r.id) || undefined,
        name: str_(r.name),
        mitre: str_(r.mitre) || 'T1021',
        products: csvList_(r.products),
        summary: str_(r.summary),
        detectCards: csvList_(r.detectCards),
        mitigateCards: csvList_(r.mitigateCards),
        clueTelemetry: str_(r.clueTelemetry),
        mitigationTelemetry: str_(r.mitigationTelemetry),
        availDrain: numOr_(r.availDrain, 6)
      };
    });
}

function readPersonas_(sheet) {
  return readSheetObjects_(sheet)
    .filter(function (r) { return str_(r.name); })
    .map(function (r) {
      var quotes = { opening: str_(r.opening) };
      ['goodProgress', 'twistReaction', 'lowAvailability', 'lowTrust', 'collateralDamage', 'commsRestored', 'victory', 'defeat'].forEach(function (k) {
        if (str_(r[k])) quotes[k] = str_(r[k]);
      });
      return {
        id: str_(r.id) || undefined,
        name: str_(r.name),
        role: str_(r.role),
        initials: str_(r.initials) || undefined,
        trait: str_(r.trait) || undefined,
        quotes: quotes
      };
    });
}

function readTwists_(sheet) {
  return readSheetObjects_(sheet)
    .filter(function (r) { return str_(r.title); })
    .map(function (r) {
      var twist = {
        id: str_(r.id) || undefined,
        title: str_(r.title),
        severity: str_(r.severity).toUpperCase() || 'HIGH',
        products: csvList_(r.products),
        summary: str_(r.summary),
        telemetryLog: str_(r.telemetryLog),
        resolveCards: csvList_(r.resolveCards),
        resolvedLog: str_(r.resolvedLog),
        availHit: numOr_(r.availHit, -6),
        trustHit: numOr_(r.trustHit, -6),
        ongoingAvailDrain: numOr_(r.ongoingAvailDrain, 3),
        ongoingTrustDrain: numOr_(r.ongoingTrustDrain, 3)
      };
      if (str_(r.lockCard)) {
        twist.lockCard = str_(r.lockCard);
        twist.lockTurns = numOr_(r.lockTurns, 2);
      }
      return twist;
    });
}

function readCards_(sheet) {
  return readSheetObjects_(sheet)
    .filter(function (r) { return str_(r.id) && str_(r.name); })
    .map(function (r) {
      return {
        id: str_(r.id),
        name: str_(r.name),
        category: str_(r.category).toLowerCase(),
        products: csvList_(r.products),
        cooldown: numOr_(r.cooldown, 1),
        desc: str_(r.desc),
        genericSuccess: str_(r.genericSuccess) || undefined
      };
    });
}
