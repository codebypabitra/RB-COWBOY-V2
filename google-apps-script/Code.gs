/**
 * ============================================================================
 * ROBOMANIA 2K27 — Event-Wise Google Apps Script Backend (Sheets + Drive)
 * Parala Maharaja Engineering College (PMEC), Berhampur — Robostreaks Club
 * ============================================================================
 *
 * DEPLOYMENT STEPS:
 *   1. Open your Google Sheet -> Extensions -> Apps Script.
 *   2. Paste this ENTIRE file into Code.gs and Save (Ctrl+S).
 *   3. Run `setupEventSheets()` once from the editor toolbar to create all
 *      event-wise sheets & Drive folders and grant permissions.
 *   4. Click Deploy -> New deployment -> Web app:
 *        - Execute as: Me
 *        - Who has access: Anyone
 *   5. Copy the Web App URL into `.env` (or Vercel Env Vars):
 *        VITE_GAS_WEB_APP_URL=https://script.google.com/macros/s/.../exec
 *
 * EVENT-WISE REGISTRATION ACTIONS:
 *   - registerRoboRace             -> Robo Race (NO abstract)
 *   - registerLineFollower         -> Line Follower (NO abstract)
 *   - registerRoboSumo             -> Robo Sumo (NO abstract)
 *   - registerInnovationChallenge  -> The Innovation Challenge (Abstract REQUIRED)
 *   - registerEventTeam            -> Auto-routes by event_slug / event_name / theme
 *   - registerTeam                 -> Backwards-compatible alias for registerEventTeam
 * ============================================================================
 */

const CONFIG = {
  // Optional: Paste a specific Google Drive Folder ID, or leave blank to auto-create ROOT_FOLDER_NAME
  DRIVE_FOLDER_ID: '',
  ROOT_FOLDER_NAME: 'ROBOMANIA2K27_Uploads',
  FEST_NAME: 'ROBOMANIA 2K27',
  HOST_INSTITUTE: 'Parala Maharaja Engineering College (PMEC), Berhampur',
  SESSION_TTL_MS: 7 * 24 * 60 * 60 * 1000, // 7 days
  // Default passkey for /admin console (or set Script Property "ADMIN_PASSKEY" in Apps Script)
  ADMIN_PASSKEY: 'ROBOMANIA2K27_ADMIN',
};

/**
 * Official Event-Wise Registry — ONLY The Innovation Challenge requires an abstract upload.
 */
const EVENT_REGISTRY = {
  'robo-race': {
    slug: 'robo-race',
    officialName: 'Robo Race',
    code: 'RR',
    sheetName: 'Event_RoboRace',
    driveSubfolder: 'Robo_Race',
    venue: 'Activity Ground, In Front of Canara Bank, PMEC Berhampur',
    feeInr: 150,
    minMembers: 2,
    maxMembers: 5,
    requiresAbstract: false,
    aliases: ['robo-race', 'roborace', 'robo race'],
  },
  'line-follower': {
    slug: 'line-follower',
    officialName: 'Line Follower',
    code: 'LF',
    sheetName: 'Event_LineFollower',
    driveSubfolder: 'Line_Follower',
    venue: 'Robostreaks Club, PMEC, Berhampur',
    feeInr: 150,
    minMembers: 2,
    maxMembers: 5,
    requiresAbstract: false,
    aliases: ['line-follower', 'linefollower', 'line follower'],
  },
  'robo-sumo': {
    slug: 'robo-sumo',
    officialName: 'Robo Sumo',
    code: 'RS',
    sheetName: 'Event_RoboSumo',
    driveSubfolder: 'Robo_Sumo',
    venue: 'Activity Ground, In Front of Canara Bank, PMEC Berhampur',
    feeInr: 150,
    minMembers: 2,
    maxMembers: 5,
    requiresAbstract: false,
    aliases: ['robo-sumo', 'robosumo', 'robo sumo'],
  },
  'the-innovation-challenge': {
    slug: 'the-innovation-challenge',
    officialName: 'The Innovation Challenge',
    code: 'IC',
    sheetName: 'Event_InnovationChallenge',
    driveSubfolder: 'The_Innovation_Challenge',
    venue: 'Main Academic Building (Room - 110)',
    feeInr: 150,
    minMembers: 2,
    maxMembers: 5,
    requiresAbstract: true,
    aliases: [
      'the-innovation-challenge',
      'innovation-challenge',
      'the innovation challenge',
      'innovation challenge',
    ],
  },
};

const MASTER_SHEETS = {
  TEAMS: 'Teams',
  MEMBERS: 'Members',
  SESSIONS: 'Sessions',
  INQUIRIES: 'Inquiries',
};

// Master Teams sheet (used by /admin for overall + event-wise workbench)
const TEAM_HEADERS = [
  'team_id',
  'event_slug',
  'theme',
  'team_name',
  'college',
  'city',
  'state',
  'team_size',
  'fee_inr',
  'venue',
  'abstract_url',
  'ppt_link',
  'video_link',
  'payment_transaction_id',
  'receipt_url',
  'receipt_file_id',
  'team_logo_url',
  'allotted_lab',
  'verification_status',
  'created_at',
  'updated_at',
];

// Master Members sheet (every participant across events, linked via team_id + event_slug)
const MEMBER_HEADERS = [
  'member_id',
  'team_id',
  'event_slug',
  'event_name',
  'role',
  'name',
  'email',
  'phone',
  'gender',
  'is_leader',
  'profile_url',
  'status',
  'created_at',
  'updated_at',
];

// Dedicated Event Sheet columns for Robo Race, Line Follower, Robo Sumo (NO abstract column!)
const STANDARD_EVENT_SHEET_HEADERS = [
  'team_id',
  'team_name',
  'college',
  'city',
  'state',
  'team_size',
  'lead_name',
  'lead_email',
  'lead_phone',
  'lead_gender',
  'member_1',
  'member_2',
  'member_3',
  'member_4',
  'payment_transaction_id',
  'fee_inr',
  'receipt_url',
  'receipt_file_id',
  'venue',
  'allotted_lab',
  'verification_status',
  'created_at',
  'updated_at',
];

// Dedicated Event Sheet columns for The Innovation Challenge (INCLUDES abstract_url!)
const INNOVATION_EVENT_SHEET_HEADERS = [
  'team_id',
  'team_name',
  'college',
  'city',
  'state',
  'team_size',
  'lead_name',
  'lead_email',
  'lead_phone',
  'lead_gender',
  'member_1',
  'member_2',
  'member_3',
  'member_4',
  'abstract_url',
  'payment_transaction_id',
  'fee_inr',
  'receipt_url',
  'receipt_file_id',
  'venue',
  'allotted_lab',
  'verification_status',
  'created_at',
  'updated_at',
];

const SESSION_HEADERS = [
  'token',
  'member_id',
  'team_id',
  'email',
  'is_leader',
  'expires_at',
  'created_at',
];

const INQUIRY_HEADERS = [
  'inquiry_id',
  'name',
  'email',
  'topic',
  'message',
  'created_at',
];

/* ============================================================================
 * HTTP ENTRYPOINTS
 * ========================================================================== */

function doGet() {
  return jsonOut({
    success: true,
    service: CONFIG.FEST_NAME + ' Event-Wise Registration API',
    status: 'online',
    events: getEventsPublicConfig(),
    timestamp: new Date().toISOString(),
  });
}

function doPost(e) {
  try {
    var raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    var body = JSON.parse(raw);
    var action = String(body.action || '').trim();

    switch (action) {
      case 'health':
        return jsonOut({
          success: true,
          status: 'online',
          version: '2.0-event-wise',
          events: getEventsPublicConfig(),
        });

      case 'getEventsConfig':
        return jsonOut({
          success: true,
          data: { events: getEventsPublicConfig() },
        });

      // File uploads to Google Drive
      case 'uploadImage':
        return jsonOut({ success: true, data: handleUploadFile(body, false) });
      case 'uploadAbstract':
        return jsonOut({ success: true, data: handleUploadFile(body, true) });

      // Dedicated Event-Wise Registration Functions
      case 'registerRoboRace':
        return withLock(function () {
          return jsonOut({ success: true, data: handleRegisterRoboRace(body) });
        });
      case 'registerLineFollower':
        return withLock(function () {
          return jsonOut({ success: true, data: handleRegisterLineFollower(body) });
        });
      case 'registerRoboSumo':
        return withLock(function () {
          return jsonOut({ success: true, data: handleRegisterRoboSumo(body) });
        });
      case 'registerInnovationChallenge':
        return withLock(function () {
          return jsonOut({ success: true, data: handleRegisterInnovationChallenge(body) });
        });

      // Unified & Backwards-Compatible Registration Routers
      case 'registerEventTeam':
      case 'registerTeam':
        return withLock(function () {
          return jsonOut({ success: true, data: handleRegisterEventTeam(body) });
        });

      // Admin Console Endpoints (Overall + Event-Wise)
      case 'adminLogin':
        return withLock(function () {
          return jsonOut({ success: true, data: handleAdminLogin(body) });
        });
      case 'adminLogout':
        return withLock(function () {
          return jsonOut({ success: true, data: handleAdminLogout(body) });
        });
      case 'adminGetAllData':
        return jsonOut({ success: true, data: handleAdminGetAllData(body) });
      case 'adminGetEventData':
        return jsonOut({ success: true, data: handleAdminGetEventData(body) });
      case 'adminUpdateTeam':
        return withLock(function () {
          return jsonOut({ success: true, data: handleAdminUpdateTeam(body) });
        });
      case 'adminDeleteTeam':
        return withLock(function () {
          return jsonOut({ success: true, data: handleAdminDeleteTeam(body) });
        });

      // Contact Inquiries
      case 'submitContact':
        return withLock(function () {
          return jsonOut({ success: true, data: handleSubmitContact(body) });
        });

      default:
        return jsonOut({ success: false, message: 'Unknown action: ' + action });
    }
  } catch (err) {
    return jsonOut({
      success: false,
      message: err && err.message ? err.message : String(err),
    });
  }
}

/**
 * Run this once manually in the Apps Script editor to initialize all Master + Event sheets and Drive folders.
 */
function setupEventSheets() {
  ensureAllSheets();
  getOrCreateUploadFolder('receipts', 'robo-race');
  getOrCreateUploadFolder('receipts', 'line-follower');
  getOrCreateUploadFolder('receipts', 'robo-sumo');
  getOrCreateUploadFolder('receipts', 'the-innovation-challenge');
  getOrCreateUploadFolder('abstracts', 'the-innovation-challenge');
}

// Backwards-compatible alias for setupEventSheets
function setupSheets() {
  setupEventSheets();
}

/* ============================================================================
 * DEDICATED EVENT-WISE REGISTRATION HANDLERS
 * ========================================================================== */

/** Event 01: Robo Race — NO abstract required */
function handleRegisterRoboRace(body) {
  return registerSquadForEvent(EVENT_REGISTRY['robo-race'], body);
}

/** Event 02: Line Follower — NO abstract required */
function handleRegisterLineFollower(body) {
  return registerSquadForEvent(EVENT_REGISTRY['line-follower'], body);
}

/** Event 03: Robo Sumo — NO abstract required */
function handleRegisterRoboSumo(body) {
  return registerSquadForEvent(EVENT_REGISTRY['robo-sumo'], body);
}

/** Event 04: The Innovation Challenge — Abstract upload REQUIRED */
function handleRegisterInnovationChallenge(body) {
  return registerSquadForEvent(EVENT_REGISTRY['the-innovation-challenge'], body);
}

/** Unified router that resolves eventConfig from event_slug, event_name, or theme */
function handleRegisterEventTeam(body) {
  var rawEvent = body.event_slug || body.event_name || body.theme || '';
  var eventConfig = resolveEventConfig(rawEvent);
  if (!eventConfig) {
    throw new Error(
      'Invalid or missing event selection. Please choose Robo Race, Line Follower, Robo Sumo, or The Innovation Challenge.'
    );
  }
  return registerSquadForEvent(eventConfig, body);
}

/**
 * Core Event-Wise Registration Engine:
 *   - Strict event-scoped validation (abstract ONLY for The Innovation Challenge)
 *   - Per-event uniqueness checks (same student/team CAN register across multiple different events,
 *     but cannot double-register inside the same event)
 *   - Writes to BOTH the dedicated event sheet (Event_<Name>) AND Master Teams/Members sheets
 */
function registerSquadForEvent(eventConfig, body) {
  var tabs = ensureAllSheets();
  var eventSheet = tabs.events[eventConfig.slug];
  var eventHeaders = getHeadersForEvent(eventConfig);

  var teamName = String(body.team_name || '').trim();
  var college = String(body.college || '').trim();
  var city = String(body.city || '').trim();
  var state = String(body.state || 'Odisha').trim() || 'Odisha';
  var txId = String(body.payment_transaction_id || '').trim();
  var receiptUrl = String(body.receipt_url || '').trim();
  var receiptFileId = String(body.receipt_file_id || extractDriveFileId(receiptUrl) || '').trim();
  var videoLink = String(body.video_link || '').trim();
  var players = Array.isArray(body.players) ? body.players : [];

  // 1. Core Team Field Validations
  if (teamName.length < 3 || teamName.length > 30) {
    throw new Error('Team name must be between 3 and 30 characters.');
  }
  if (!/^[A-Za-z0-9][A-Za-z0-9 ._'-]*$/.test(teamName)) {
    throw new Error("Team name contains invalid characters. Use letters, numbers, spaces, . _ ' - only.");
  }
  if (college.length < 3) {
    throw new Error('Please enter your full college / institution name.');
  }
  if (city.length < 2) {
    throw new Error('Please enter a valid city.');
  }
  if (state.length < 2) {
    throw new Error('Please enter a valid state.');
  }

  // 2. Payment Validations
  if (txId.length < 6) {
    throw new Error('Please enter a valid Payment Transaction ID / UTR (at least 6 characters).');
  }
  if (!receiptUrl || !/^https?:\/\/.+/i.test(receiptUrl)) {
    throw new Error('Payment screenshot upload is required.');
  }

  // 3. STRICT Event-Scoped Abstract Rule:
  //    ONLY The Innovation Challenge requires/stores an abstract upload.
  //    Robo Race, Line Follower, and Robo Sumo NEVER require or validate any abstract!
  var rawAbstractUrl = String(body.abstract_url || body.ppt_link || '').trim();
  var finalAbstractUrl = '';
  if (eventConfig.requiresAbstract) {
    if (!rawAbstractUrl) {
      throw new Error('Project Abstract upload is required for The Innovation Challenge.');
    }
    if (!/^https?:\/\/.+/i.test(rawAbstractUrl)) {
      throw new Error('Uploaded Project Abstract URL is invalid. Please re-upload your abstract file.');
    }
    finalAbstractUrl = rawAbstractUrl;
  } else {
    // Explicitly ignore abstract for non-Innovation events so no stale value leaks
    finalAbstractUrl = '';
  }

  // 4. Squad Member Count & Field Validations
  if (players.length < eventConfig.minMembers || players.length > eventConfig.maxMembers) {
    throw new Error(
      eventConfig.officialName +
        ' requires ' +
        eventConfig.minMembers +
        ' to ' +
        eventConfig.maxMembers +
        ' squad members.'
    );
  }

  var emailRe = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
  var phoneRe = /^[6-9]\d{9}$/;
  var cleanPlayers = [];
  var batchEmails = {};
  var batchPhones = {};

  for (var p = 0; p < players.length; p++) {
    var pl = players[p] || {};
    var pName = String(pl.name || '').trim();
    var pEmail = String(pl.email || '').trim().toLowerCase();
    var pPhone = String(pl.phone || '').replace(/\D/g, '').slice(-10);
    var pGender = normalizeGender(pl.gender);
    var label = p === 0 ? 'Team Lead' : 'Member ' + p;

    if (pName.length < 3) {
      throw new Error(label + ' must have a valid full name (at least 3 characters).');
    }
    if (!emailRe.test(pEmail)) {
      throw new Error(label + ' must have a valid email address.');
    }
    if (!phoneRe.test(pPhone)) {
      throw new Error(label + ' must have a valid 10-digit Indian mobile number.');
    }
    if (batchEmails[pEmail]) {
      throw new Error('Duplicate email "' + pEmail + '" found within your squad.');
    }
    if (batchPhones[pPhone]) {
      throw new Error('Duplicate mobile "' + pPhone + '" found within your squad.');
    }
    batchEmails[pEmail] = true;
    batchPhones[pPhone] = true;

    cleanPlayers.push({
      role: p === 0 ? 'lead' : 'm' + p,
      name: pName,
      email: pEmail,
      phone: pPhone,
      gender: pGender,
      is_leader: p === 0,
    });
  }

  // 5. Per-Event Duplicate Checks (scoped ONLY to this event so teams can join multiple events!)
  var existingMasterTeams = sheetToObjects(tabs.teams);
  var existingMasterMembers = sheetToObjects(tabs.members);
  var sameEventTeamIds = {};
  var lowTeam = teamName.toLowerCase();
  var lowTx = txId.toLowerCase();

  for (var t = 0; t < existingMasterTeams.length; t++) {
    var row = existingMasterTeams[t];
    var rowEvent = resolveEventConfig(row.event_slug || row.theme);
    if (!rowEvent || rowEvent.slug !== eventConfig.slug) continue;

    sameEventTeamIds[String(row.team_id)] = true;

    if (String(row.team_name || '').trim().toLowerCase() === lowTeam) {
      throw new Error(
        'Team name "' + teamName + '" is already registered in ' + eventConfig.officialName + '.'
      );
    }
    if (String(row.payment_transaction_id || '').trim().toLowerCase() === lowTx) {
      throw new Error(
        'Transaction ID / UTR "' + txId + '" has already been used in ' + eventConfig.officialName + '.'
      );
    }
  }

  var usedEventEmails = {};
  var usedEventPhones = {};
  for (var m = 0; m < existingMasterMembers.length; m++) {
    var mem = existingMasterMembers[m];
    var memEventSlug = String(mem.event_slug || '').trim();
    var belongsToThisEvent =
      memEventSlug === eventConfig.slug || sameEventTeamIds[String(mem.team_id)];
    if (!belongsToThisEvent) continue;

    var memEmail = String(mem.email || '').trim().toLowerCase();
    var memPhone = String(mem.phone || '').trim();
    if (memEmail) usedEventEmails[memEmail] = true;
    if (memPhone) usedEventPhones[memPhone] = true;
  }

  for (var k = 0; k < cleanPlayers.length; k++) {
    if (usedEventEmails[cleanPlayers[k].email]) {
      throw new Error(
        'Email "' +
          cleanPlayers[k].email +
          '" is already registered in ' +
          eventConfig.officialName +
          '.'
      );
    }
    if (usedEventPhones[cleanPlayers[k].phone]) {
      throw new Error(
        'Mobile "' +
          cleanPlayers[k].phone +
          '" is already registered in ' +
          eventConfig.officialName +
          '.'
      );
    }
  }

  // 6. Generate Event-Specific Sequential Team ID (e.g. RM27-RR-0001, RM27-IC-0001)
  var existingEventRows = sheetToObjects(eventSheet);
  var maxSeq = 0;
  var scanList = existingEventRows.concat(existingMasterTeams);
  for (var idx = 0; idx < scanList.length; idx++) {
    var tidStr = String(scanList[idx].team_id || '');
    if (tidStr.indexOf('RM27-' + eventConfig.code + '-') === 0) {
      var match = tidStr.match(/(\d+)$/);
      if (match) {
        var num = parseInt(match[1], 10);
        if (num > maxSeq) maxSeq = num;
      }
    }
  }
  var nextSeq = Math.max(existingEventRows.length, maxSeq) + 1;
  var teamId = 'RM27-' + eventConfig.code + '-' + ('0000' + nextSeq).slice(-4);
  var now = new Date().toISOString();

  // 7. Write to Master Teams Sheet
  appendObjectRow(tabs.teams, TEAM_HEADERS, {
    team_id: teamId,
    event_slug: eventConfig.slug,
    theme: eventConfig.officialName,
    team_name: teamName,
    college: college,
    city: city,
    state: state,
    team_size: cleanPlayers.length,
    fee_inr: eventConfig.feeInr,
    venue: eventConfig.venue,
    abstract_url: finalAbstractUrl,
    ppt_link: finalAbstractUrl,
    video_link: videoLink,
    payment_transaction_id: txId,
    receipt_url: receiptUrl,
    receipt_file_id: receiptFileId,
    team_logo_url: '',
    allotted_lab: '',
    verification_status: 'PENDING',
    created_at: now,
    updated_at: now,
  });

  // 8. Write to Master Members Sheet
  for (var c = 0; c < cleanPlayers.length; c++) {
    var player = cleanPlayers[c];
    var memberId = teamId + '-' + (c === 0 ? 'LEAD' : 'M' + c);
    appendObjectRow(tabs.members, MEMBER_HEADERS, {
      member_id: memberId,
      team_id: teamId,
      event_slug: eventConfig.slug,
      event_name: eventConfig.officialName,
      role: player.role,
      name: player.name,
      email: player.email,
      phone: player.phone,
      gender: player.gender,
      is_leader: player.is_leader,
      profile_url: '',
      status: 'ACTIVE',
      created_at: now,
      updated_at: now,
    });
  }

  // 9. Write to Dedicated Event-Wise Sheet (Event_RoboRace / Event_LineFollower / Event_RoboSumo / Event_InnovationChallenge)
  var lead = cleanPlayers[0];
  var fmtMem = function (mObj) {
    if (!mObj) return '';
    return mObj.name + ' | ' + mObj.phone + ' | ' + mObj.email + ' (' + mObj.gender + ')';
  };
  var eventRowObj = {
    team_id: teamId,
    team_name: teamName,
    college: college,
    city: city,
    state: state,
    team_size: cleanPlayers.length,
    lead_name: lead.name,
    lead_email: lead.email,
    lead_phone: lead.phone,
    lead_gender: lead.gender,
    member_1: fmtMem(cleanPlayers[1]),
    member_2: fmtMem(cleanPlayers[2]),
    member_3: fmtMem(cleanPlayers[3]),
    member_4: fmtMem(cleanPlayers[4]),
    payment_transaction_id: txId,
    fee_inr: eventConfig.feeInr,
    receipt_url: receiptUrl,
    receipt_file_id: receiptFileId,
    venue: eventConfig.venue,
    allotted_lab: '',
    verification_status: 'PENDING',
    created_at: now,
    updated_at: now,
  };
  if (eventConfig.requiresAbstract) {
    eventRowObj.abstract_url = finalAbstractUrl;
  }
  appendObjectRow(eventSheet, eventHeaders, eventRowObj);

  return {
    team_id: teamId,
    team_name: teamName,
    event_slug: eventConfig.slug,
    event_name: eventConfig.officialName,
    sheet_name: eventConfig.sheetName,
    venue: eventConfig.venue,
    fee_inr: eventConfig.feeInr,
    abstract_url: finalAbstractUrl,
    message:
      'Registration successful for ' +
      eventConfig.officialName +
      '! Squad: ' +
      teamName +
      ' (ID: ' +
      teamId +
      ')',
  };
}

/* ============================================================================
 * GOOGLE DRIVE FILE UPLOADS (RECEIPTS + INNOVATION ABSTRACTS)
 * ========================================================================== */

function handleUploadFile(body, isAbstractEndpoint) {
  var base64 = String(body.base64 || '');
  if (!base64) throw new Error('File payload is empty.');
  var cleanBase64 = base64.indexOf(',') !== -1 ? base64.split(',')[1] : base64;

  var folderType = isAbstractEndpoint
    ? 'abstracts'
    : body.folderType === 'abstracts'
      ? 'abstracts'
      : body.folderType === 'receipts'
        ? 'receipts'
        : 'avatars';

  // Enforce that abstract uploads belong exclusively to The Innovation Challenge
  if (folderType === 'abstracts' && body.eventSlug) {
    var ev = resolveEventConfig(body.eventSlug);
    if (ev && !ev.requiresAbstract) {
      throw new Error('Abstract upload is only allowed for The Innovation Challenge.');
    }
  }

  var mimeType = String(
    body.mimeType || (folderType === 'abstracts' ? 'application/pdf' : 'image/webp')
  );
  var defaultExt = folderType === 'abstracts' ? '.pdf' : '.webp';
  var fileName = String(body.fileName || 'upload_' + Date.now() + defaultExt).replace(
    /[^A-Za-z0-9._-]/g,
    '_'
  );

  var bytes = Utilities.base64Decode(cleanBase64);
  if (bytes.length > 10 * 1024 * 1024) {
    throw new Error('File size exceeds the 10MB limit.');
  }

  var blob = Utilities.newBlob(bytes, mimeType, fileName);
  var folder = getOrCreateUploadFolder(folderType, body.eventSlug || '');
  var file = folder.createFile(blob);

  try {
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (shareErr1) {
    try {
      file.setSharing(DriveApp.Access.ANYONE, DriveApp.Permission.VIEW);
    } catch (shareErr2) {
      // File remains safely stored in Drive even if workspace blocks public link sharing
    }
  }

  var fileId = file.getId();
  var canonicalDriveUrl = 'https://drive.google.com/file/d/' + fileId + '/view';
  return {
    fileId: fileId,
    fileName: fileName,
    driveUrl: canonicalDriveUrl,
    imageUrl:
      folderType === 'abstracts'
        ? canonicalDriveUrl
        : 'https://drive.google.com/thumbnail?id=' + fileId + '&sz=w1000',
  };
}

function getOrCreateUploadFolder(folderType, eventSlug) {
  var rootFolder = null;
  if (CONFIG.DRIVE_FOLDER_ID) {
    rootFolder = DriveApp.getFolderById(CONFIG.DRIVE_FOLDER_ID);
  } else {
    var existing = DriveApp.getFoldersByName(CONFIG.ROOT_FOLDER_NAME);
    rootFolder = existing.hasNext()
      ? existing.next()
      : DriveApp.createFolder(CONFIG.ROOT_FOLDER_NAME);
  }

  var subName =
    folderType === 'receipts'
      ? 'Payment_Receipts'
      : folderType === 'abstracts'
        ? 'Innovation_Abstracts'
        : 'Uploads';

  var subs = rootFolder.getFoldersByName(subName);
  var targetFolder = subs.hasNext() ? subs.next() : rootFolder.createFolder(subName);

  // Organize Payment Receipts into event-wise subfolders automatically
  if (folderType === 'receipts' && eventSlug) {
    var ev = resolveEventConfig(eventSlug);
    if (ev && ev.driveSubfolder) {
      var evSubs = targetFolder.getFoldersByName(ev.driveSubfolder);
      targetFolder = evSubs.hasNext()
        ? evSubs.next()
        : targetFolder.createFolder(ev.driveSubfolder);
    }
  }

  return targetFolder;
}

/* ============================================================================
 * ADMIN CONSOLE ENDPOINTS (OVERALL + EVENT-WISE SYNC)
 * ========================================================================== */

function getAdminPasskey() {
  try {
    var prop = PropertiesService.getScriptProperties().getProperty('ADMIN_PASSKEY');
    if (prop && String(prop).trim()) return String(prop).trim();
  } catch (e) {}
  return CONFIG.ADMIN_PASSKEY;
}

function handleAdminLogin(body) {
  var passkey = String(body.passkey || '').trim();
  if (!passkey || passkey !== getAdminPasskey()) {
    throw new Error('Invalid admin passkey.');
  }
  var tabs = ensureAllSheets();
  var token = 'admin_' + randomHex(48);
  var now = new Date();
  var expiresAt = new Date(now.getTime() + CONFIG.SESSION_TTL_MS).toISOString();

  appendObjectRow(tabs.sessions, SESSION_HEADERS, {
    token: token,
    member_id: 'ADMIN',
    team_id: '__ADMIN__',
    email: 'admin@robomania2k27.in',
    is_leader: true,
    expires_at: expiresAt,
    created_at: now.toISOString(),
  });

  return {
    admin_token: token,
    expires_at: expiresAt,
    message: 'Admin authenticated successfully.',
  };
}

function handleAdminLogout(body) {
  var tabs = ensureAllSheets();
  var token = String(body.token || '').trim();
  if (!token) return { logged_out: true };
  var sessions = sheetToObjects(tabs.sessions);
  for (var i = sessions.length - 1; i >= 0; i--) {
    if (String(sessions[i].token) === token) {
      tabs.sessions.deleteRow(sessions[i]._row);
    }
  }
  return { logged_out: true };
}

function requireAdmin(body) {
  var passkey = String(body.passkey || '').trim();
  if (passkey && passkey === getAdminPasskey()) {
    return { tabs: ensureAllSheets() };
  }

  var cleanToken = String(body.token || '').trim();
  if (!cleanToken) throw new Error('Admin authentication required.');

  var tabs = ensureAllSheets();
  var sessions = sheetToObjects(tabs.sessions);
  var sess = null;
  for (var i = sessions.length - 1; i >= 0; i--) {
    if (
      String(sessions[i].token) === cleanToken &&
      String(sessions[i].team_id) === '__ADMIN__'
    ) {
      sess = sessions[i];
      break;
    }
  }
  if (!sess) throw new Error('Admin session expired. Please sign in again.');
  if (new Date(sess.expires_at).getTime() < Date.now()) {
    tabs.sessions.deleteRow(sess._row);
    throw new Error('Admin session expired. Please sign in again.');
  }
  return { tabs: tabs, session: sess };
}

function handleAdminGetAllData(body) {
  return buildAdminOverview(requireAdmin(body), null);
}

function handleAdminGetEventData(body) {
  var filterSlug = String(body.event_slug || body.event || '').trim();
  var ev = filterSlug && filterSlug.toUpperCase() !== 'ALL' ? resolveEventConfig(filterSlug) : null;
  return buildAdminOverview(requireAdmin(body), ev);
}

function buildAdminOverview(ctx, filterEvent) {
  var rawTeams = sheetToObjects(ctx.tabs.teams);
  var rawMembers = sheetToObjects(ctx.tabs.members);

  var membersByTeam = {};
  for (var m = 0; m < rawMembers.length; m++) {
    var mem = formatMember(rawMembers[m]);
    var tid = String(mem.team_id || '');
    if (!membersByTeam[tid]) membersByTeam[tid] = [];
    membersByTeam[tid].push(mem);
  }

  var roleOrder = { lead: 0, m1: 1, m2: 2, m3: 3, m4: 4 };
  var teams = [];
  var verifiedCount = 0;
  var pendingCount = 0;
  var rejectedCount = 0;
  var withPptCount = 0;
  var withVideoCount = 0;
  var withReceiptCount = 0;
  var totalParticipants = 0;
  var collegesSet = {};
  var statesSet = {};

  var eventSummary = {};
  var slugs = Object.keys(EVENT_REGISTRY);
  for (var eIdx = 0; eIdx < slugs.length; eIdx++) {
    var evCfg = EVENT_REGISTRY[slugs[eIdx]];
    eventSummary[evCfg.slug] = {
      slug: evCfg.slug,
      name: evCfg.officialName,
      teams: 0,
      participants: 0,
      verified: 0,
      pending: 0,
      rejected: 0,
    };
  }

  for (var i = 0; i < rawTeams.length; i++) {
    var rt = rawTeams[i];
    var formatted = formatTeam(rt);
    var resolvedEv = resolveEventConfig(rt.event_slug || formatted.theme);

    if (filterEvent && (!resolvedEv || resolvedEv.slug !== filterEvent.slug)) {
      continue;
    }

    var players = (membersByTeam[String(formatted.id)] || []).sort(function (a, b) {
      var ra = Object.prototype.hasOwnProperty.call(roleOrder, a.role) ? roleOrder[a.role] : 9;
      var rb = Object.prototype.hasOwnProperty.call(roleOrder, b.role) ? roleOrder[b.role] : 9;
      return ra - rb;
    });

    var fileId = String(rt.receipt_file_id || extractDriveFileId(formatted.receipt_url) || '');
    var statusUpper = String(formatted.verification_status || 'PENDING').toUpperCase();
    if (statusUpper === 'VERIFIED') verifiedCount++;
    else if (statusUpper === 'REJECTED') rejectedCount++;
    else pendingCount++;

    totalParticipants += players.length || formatted.size;
    if (formatted.abstract_url || formatted.ppt_link) withPptCount++;
    if (formatted.video_link) withVideoCount++;
    if (formatted.receipt_url) withReceiptCount++;

    if (formatted.college) collegesSet[String(formatted.college).trim().toLowerCase()] = true;
    if (formatted.state) statesSet[String(formatted.state).trim().toLowerCase()] = true;

    if (resolvedEv && eventSummary[resolvedEv.slug]) {
      var bucket = eventSummary[resolvedEv.slug];
      bucket.teams++;
      bucket.participants += players.length || formatted.size;
      if (statusUpper === 'VERIFIED') bucket.verified++;
      else if (statusUpper === 'REJECTED') bucket.rejected++;
      else bucket.pending++;
    }

    teams.push(
      Object.assign({}, formatted, {
        receipt_file_id: fileId,
        receipt_drive_url: fileId
          ? 'https://drive.google.com/file/d/' + fileId + '/view'
          : formatted.receipt_url,
        players: players,
      })
    );
  }

  teams.sort(function (a, b) {
    return String(b.created_at || '').localeCompare(String(a.created_at || ''));
  });

  return {
    stats: {
      total_teams: teams.length,
      total_participants: totalParticipants,
      verified_count: verifiedCount,
      pending_count: pendingCount,
      rejected_count: rejectedCount,
      with_ppt_count: withPptCount,
      with_video_count: withVideoCount,
      with_receipt_count: withReceiptCount,
      colleges_count: Object.keys(collegesSet).length,
      states_count: Object.keys(statesSet).length,
    },
    event_summary: eventSummary,
    teams: teams,
    synced_at: new Date().toISOString(),
  };
}

function handleAdminUpdateTeam(body) {
  var ctx = requireAdmin(body);
  var teamId = String(body.team_id || '').trim();
  if (!teamId) throw new Error('team_id is required.');

  var rawTeams = sheetToObjects(ctx.tabs.teams);
  var target = null;
  for (var i = 0; i < rawTeams.length; i++) {
    if (String(rawTeams[i].team_id) === teamId) {
      target = rawTeams[i];
      break;
    }
  }
  if (!target) throw new Error('Team "' + teamId + '" not found.');

  var patch = { updated_at: new Date().toISOString() };

  if (Object.prototype.hasOwnProperty.call(body, 'verification_status')) {
    var st = String(body.verification_status || 'PENDING').trim().toUpperCase();
    if (st !== 'PENDING' && st !== 'VERIFIED' && st !== 'REJECTED') {
      throw new Error('Invalid verification_status. Must be PENDING, VERIFIED, or REJECTED.');
    }
    patch.verification_status = st;
    target.verification_status = st;
  }

  if (Object.prototype.hasOwnProperty.call(body, 'allotted_lab')) {
    var lab = String(body.allotted_lab || '').trim();
    patch.allotted_lab = lab;
    target.allotted_lab = lab;
  }

  target.updated_at = patch.updated_at;
  updateRowByHeaders(ctx.tabs.teams, target._row, patch);

  // Sync status / lab change into the dedicated event sheet too
  var evCfg = resolveEventConfig(target.event_slug || target.theme);
  if (evCfg && ctx.tabs.events[evCfg.slug]) {
    var evSheet = ctx.tabs.events[evCfg.slug];
    var evRows = sheetToObjects(evSheet);
    for (var j = 0; j < evRows.length; j++) {
      if (String(evRows[j].team_id) === teamId) {
        updateRowByHeaders(evSheet, evRows[j]._row, patch);
        break;
      }
    }
  }

  return {
    team: formatTeam(target),
    message: 'Team ' + teamId + ' updated successfully.',
  };
}

function handleAdminDeleteTeam(body) {
  var ctx = requireAdmin(body);
  var teamId = String(body.team_id || '').trim();
  if (!teamId) throw new Error('team_id is required.');

  // Delete from Master Members
  var rawMembers = sheetToObjects(ctx.tabs.members);
  for (var m = rawMembers.length - 1; m >= 0; m--) {
    if (String(rawMembers[m].team_id) === teamId) {
      ctx.tabs.members.deleteRow(rawMembers[m]._row);
    }
  }

  // Delete from Dedicated Event Sheets
  var slugs = Object.keys(EVENT_REGISTRY);
  for (var s = 0; s < slugs.length; s++) {
    var evSheet = ctx.tabs.events[slugs[s]];
    var evRows = sheetToObjects(evSheet);
    for (var r = evRows.length - 1; r >= 0; r--) {
      if (String(evRows[r].team_id) === teamId) {
        evSheet.deleteRow(evRows[r]._row);
      }
    }
  }

  // Delete from Master Teams
  var rawTeams = sheetToObjects(ctx.tabs.teams);
  var deleted = false;
  for (var t = rawTeams.length - 1; t >= 0; t--) {
    if (String(rawTeams[t].team_id) === teamId) {
      ctx.tabs.teams.deleteRow(rawTeams[t]._row);
      deleted = true;
    }
  }
  if (!deleted) throw new Error('Team "' + teamId + '" not found.');

  return {
    deleted_team_id: teamId,
    message: 'Team ' + teamId + ' and all associated records were deleted.',
  };
}

/* ============================================================================
 * CONTACT INQUIRIES
 * ========================================================================== */

function handleSubmitContact(body) {
  var tabs = ensureAllSheets();
  var name = String(body.name || '').trim();
  var email = String(body.email || '').trim().toLowerCase();
  var topic = String(body.topic || 'General Fest Inquiry').trim();
  var message = String(body.message || '').trim();

  if (name.length < 2) throw new Error('Please enter your full name.');
  if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/.test(email)) {
    throw new Error('Please enter a valid email address.');
  }
  if (message.length < 10) throw new Error('Message must be at least 10 characters long.');
  if (message.length > 2000) throw new Error('Message must not exceed 2000 characters.');

  var inquiryId = 'INQ-' + Date.now().toString().slice(-6);
  var now = new Date().toISOString();

  appendObjectRow(tabs.inquiries, INQUIRY_HEADERS, {
    inquiry_id: inquiryId,
    name: name,
    email: email,
    topic: topic,
    message: message,
    created_at: now,
  });

  return {
    inquiry_id: inquiryId,
    message: 'Message received! Our Robostreaks team will reply soon (Ref: ' + inquiryId + ').',
  };
}

/* ============================================================================
 * SHEET & UTILITY HELPERS
 * ========================================================================== */

function getEventsPublicConfig() {
  var slugs = Object.keys(EVENT_REGISTRY);
  return slugs.map(function (slug) {
    var ev = EVENT_REGISTRY[slug];
    return {
      slug: ev.slug,
      officialName: ev.officialName,
      code: ev.code,
      sheetName: ev.sheetName,
      venue: ev.venue,
      feeInr: ev.feeInr,
      minMembers: ev.minMembers,
      maxMembers: ev.maxMembers,
      requiresAbstract: ev.requiresAbstract,
    };
  });
}

function resolveEventConfig(rawValue) {
  var s = String(rawValue || '').trim().toLowerCase();
  if (!s) return null;
  var normalized = s.replace(/[_\s]+/g, '-').replace(/[^a-z0-9-]/g, '');
  if (EVENT_REGISTRY[normalized]) return EVENT_REGISTRY[normalized];

  var slugs = Object.keys(EVENT_REGISTRY);
  for (var i = 0; i < slugs.length; i++) {
    var ev = EVENT_REGISTRY[slugs[i]];
    if (ev.officialName.toLowerCase() === s) return ev;
    for (var j = 0; j < ev.aliases.length; j++) {
      if (ev.aliases[j] === s || ev.aliases[j] === normalized) return ev;
    }
  }
  return null;
}

function getHeadersForEvent(eventConfig) {
  return eventConfig.requiresAbstract
    ? INNOVATION_EVENT_SHEET_HEADERS
    : STANDARD_EVENT_SHEET_HEADERS;
}

function withLock(fn) {
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    return fn();
  } finally {
    lock.releaseLock();
  }
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function getSs() {
  return SpreadsheetApp.getActiveSpreadsheet();
}

function ensureSheet(name, headers) {
  var ss = getSs();
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    return sheet;
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    return sheet;
  }

  // Safely evolve existing headers without deleting any existing participant data
  var lastCol = sheet.getLastColumn();
  if (lastCol > 0) {
    var existingHeaders = sheet
      .getRange(1, 1, 1, lastCol)
      .getValues()[0]
      .map(function (h) {
        return String(h).trim();
      });

    // Remove deprecated free-text "abstract" column if present
    for (var c = existingHeaders.length - 1; c >= 0; c--) {
      if (existingHeaders[c] === 'abstract' && headers.indexOf('abstract') === -1) {
        sheet.deleteColumn(c + 1);
        existingHeaders.splice(c, 1);
      }
    }

    // Append any newly introduced columns to the right
    for (var hIdx = 0; hIdx < headers.length; hIdx++) {
      if (existingHeaders.indexOf(headers[hIdx]) === -1) {
        var nextCol = sheet.getLastColumn() + 1;
        sheet.getRange(1, nextCol).setValue(headers[hIdx]).setFontWeight('bold');
        existingHeaders.push(headers[hIdx]);
      }
    }
  }
  return sheet;
}

function ensureAllSheets() {
  var eventSheets = {};
  var slugs = Object.keys(EVENT_REGISTRY);
  for (var i = 0; i < slugs.length; i++) {
    var ev = EVENT_REGISTRY[slugs[i]];
    eventSheets[ev.slug] = ensureSheet(ev.sheetName, getHeadersForEvent(ev));
  }
  return {
    teams: ensureSheet(MASTER_SHEETS.TEAMS, TEAM_HEADERS),
    members: ensureSheet(MASTER_SHEETS.MEMBERS, MEMBER_HEADERS),
    sessions: ensureSheet(MASTER_SHEETS.SESSIONS, SESSION_HEADERS),
    inquiries: ensureSheet(MASTER_SHEETS.INQUIRIES, INQUIRY_HEADERS),
    events: eventSheets,
  };
}

function getSheetHeaders(sheet) {
  var lastCol = sheet.getLastColumn();
  if (lastCol < 1) return [];
  return sheet
    .getRange(1, 1, 1, lastCol)
    .getValues()[0]
    .map(function (h) {
      return String(h).trim();
    });
}

function sheetToObjects(sheet) {
  var lastRow = sheet.getLastRow();
  var lastCol = sheet.getLastColumn();
  if (lastRow < 2 || lastCol < 1) return [];
  var values = sheet.getRange(1, 1, lastRow, lastCol).getValues();
  var headers = values[0].map(function (h) {
    return String(h).trim();
  });
  var rows = [];
  for (var r = 1; r < values.length; r++) {
    var rowObj = { _row: r + 1 };
    var hasValue = false;
    for (var c = 0; c < headers.length; c++) {
      rowObj[headers[c]] = values[r][c];
      if (values[r][c] !== '' && values[r][c] !== null) hasValue = true;
    }
    if (hasValue) rows.push(rowObj);
  }
  return rows;
}

function appendObjectRow(sheet, defaultHeaders, obj) {
  var actualHeaders = getSheetHeaders(sheet);
  var cols = actualHeaders.length > 0 ? actualHeaders : defaultHeaders;
  var row = cols.map(function (h) {
    return Object.prototype.hasOwnProperty.call(obj, h) ? obj[h] : '';
  });
  sheet.appendRow(row);
}

function updateRowByHeaders(sheet, rowNumber, patch) {
  var headers = getSheetHeaders(sheet);
  if (!headers.length) return;
  var rowVals = sheet.getRange(rowNumber, 1, 1, headers.length).getValues()[0];
  for (var c = 0; c < headers.length; c++) {
    var key = headers[c];
    if (Object.prototype.hasOwnProperty.call(patch, key)) {
      rowVals[c] = patch[key];
    }
  }
  sheet.getRange(rowNumber, 1, 1, headers.length).setValues([rowVals]);
}

function randomHex(length) {
  var raw = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
  return raw.slice(0, length || 32);
}

function normalizeGender(val) {
  var s = String(val || '').trim().toUpperCase();
  if (s === 'F' || s === 'FEMALE') return 'F';
  if (s === 'O' || s === 'OTHER') return 'O';
  return 'M';
}

function extractDriveFileId(url) {
  var s = String(url || '').trim();
  if (!s) return '';
  var m =
    s.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) ||
    s.match(/[?&]id=([a-zA-Z0-9_-]+)/) ||
    s.match(/\/d\/([a-zA-Z0-9_-]+)/);
  return m ? m[1] : '';
}

function isLeaderFlag(m) {
  return m && (m.is_leader === true || m.is_leader === 'TRUE' || m.is_leader === 'true');
}

function formatTeam(t) {
  var evCfg = resolveEventConfig(t.event_slug || t.theme);
  var isInnovation = Boolean(evCfg && evCfg.requiresAbstract);
  return {
    id: String(t.team_id || ''),
    event_slug: evCfg ? evCfg.slug : String(t.event_slug || ''),
    name: String(t.team_name || ''),
    college: String(t.college || ''),
    city: String(t.city || ''),
    state: String(t.state || ''),
    size: Number(t.team_size) || 2,
    theme: evCfg ? evCfg.officialName : String(t.theme || ''),
    ppt_link: isInnovation ? String(t.ppt_link || t.abstract_url || '') : '',
    abstract_url: isInnovation ? String(t.abstract_url || t.ppt_link || '') : '',
    video_link: String(t.video_link || ''),
    payment_transaction_id: String(t.payment_transaction_id || ''),
    receipt_url: String(t.receipt_url || ''),
    team_profile_pic: String(t.team_logo_url || ''),
    allotted_lab: t.allotted_lab ? String(t.allotted_lab) : null,
    verification_status: String(t.verification_status || 'PENDING'),
    created_at: String(t.created_at || ''),
    updated_at: String(t.updated_at || ''),
  };
}

function formatMember(m) {
  return {
    id: String(m.member_id || ''),
    user_id: String(m.member_id || ''),
    team_id: String(m.team_id || ''),
    role: String(m.role || 'm1'),
    name: String(m.name || ''),
    email: String(m.email || ''),
    phone: String(m.phone || ''),
    gender: String(m.gender || 'M'),
    is_leader: isLeaderFlag(m),
    profile_url: String(m.profile_url || ''),
    status: String(m.status || 'ACTIVE'),
    created_at: String(m.created_at || ''),
    updated_at: String(m.updated_at || ''),
  };
}
