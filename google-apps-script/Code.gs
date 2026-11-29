/**
 * ROBOMANIA 2K27 — Google Apps Script Backend (Google Sheets + Google Drive)
 *
 * Deploy as Web App:
 *   Execute as: Me
 *   Who has access: Anyone
 *
 * Copy the Web App URL into your Vercel / .env environment variable:
 *   VITE_GAS_WEB_APP_URL=https://script.google.com/macros/s/.../exec
 */

const CONFIG = {
  // Optional: Paste a specific Google Drive Folder ID here, or leave blank to auto-create "ROBOMANIA2K27_Uploads"
  DRIVE_FOLDER_ID: '',
  ROOT_FOLDER_NAME: 'ROBOMANIA2K27_Uploads',
  EVENT_NAME: 'ROBOMANIA 2K27',
  THEME_NAME: 'Technology, Robotics, Innovation, Coding, Engineering and Hackathons',
  SESSION_TTL_MS: 7 * 24 * 60 * 60 * 1000, // 7 days
  RESET_TTL_MS: 60 * 60 * 1000, // 1 hour
  // Default passkey for /admin organizer console (or set Script Property "ADMIN_PASSKEY" in Apps Script settings)
  ADMIN_PASSKEY: 'ROBOMANIA2K27_ADMIN',
};

const SHEETS = {
  TEAMS: 'Teams',
  MEMBERS: 'Members',
  SESSIONS: 'Sessions',
  RESETS: 'ResetTokens',
  INQUIRIES: 'Inquiries',
};

const TEAM_HEADERS = [
  'team_id',
  'team_name',
  'college',
  'city',
  'state',
  'team_size',
  'theme',
  'ppt_link',
  'abstract_url',
  'video_link',
  'payment_transaction_id',
  'receipt_url',
  'receipt_file_id',
  'team_logo_url',
  'password_hash',
  'password_salt',
  'round_1_passed',
  'allotted_lab',
  'verification_status',
  'created_at',
  'updated_at',
];

const MEMBER_HEADERS = [
  'member_id',
  'team_id',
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

const SESSION_HEADERS = [
  'token',
  'member_id',
  'team_id',
  'email',
  'is_leader',
  'expires_at',
  'created_at',
];

const RESET_HEADERS = [
  'token',
  'team_id',
  'email',
  'expires_at',
  'used',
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

function doGet() {
  return jsonOut({
    success: true,
    service: CONFIG.EVENT_NAME + ' API Service',
    status: 'online',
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
        return jsonOut({ success: true, status: 'online' });
      case 'uploadImage':
        return jsonOut({ success: true, data: handleUploadImage(body) });
      case 'registerTeam':
        return withLock(function () {
          return jsonOut({ success: true, data: handleRegisterTeam(body) });
        });
      case 'login':
        return withLock(function () {
          return jsonOut({ success: true, data: handleLogin(body) });
        });
      case 'logout':
        return withLock(function () {
          return jsonOut({ success: true, data: handleLogout(body) });
        });
      case 'getDashboard':
        return jsonOut({ success: true, data: handleGetDashboard(body) });
      case 'updateTeamInfo':
        return withLock(function () {
          return jsonOut({ success: true, data: handleUpdateTeamInfo(body) });
        });
      case 'updateSubmission':
        return withLock(function () {
          return jsonOut({ success: true, data: handleUpdateSubmission(body) });
        });
      case 'updateMember':
        return withLock(function () {
          return jsonOut({ success: true, data: handleUpdateMember(body) });
        });
      case 'updateProfilePicture':
        return withLock(function () {
          return jsonOut({ success: true, data: handleUpdateProfilePicture(body) });
        });
      case 'addMember':
        return withLock(function () {
          return jsonOut({ success: true, data: handleAddMember(body) });
        });
      case 'removeMember':
        return withLock(function () {
          return jsonOut({ success: true, data: handleRemoveMember(body) });
        });
      case 'changePassword':
        return withLock(function () {
          return jsonOut({ success: true, data: handleChangePassword(body) });
        });
      case 'forgotPassword':
        return withLock(function () {
          return jsonOut({ success: true, data: handleForgotPassword(body) });
        });
      case 'resetPassword':
        return withLock(function () {
          return jsonOut({ success: true, data: handleResetPassword(body) });
        });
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
      case 'adminUpdateTeam':
        return withLock(function () {
          return jsonOut({ success: true, data: handleAdminUpdateTeam(body) });
        });
      case 'adminDeleteTeam':
        return withLock(function () {
          return jsonOut({ success: true, data: handleAdminDeleteTeam(body) });
        });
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
 * Run this once manually in the Apps Script editor to initialize all tabs & Drive folders.
 */
function setupSheets() {
  ensureAllSheets();
  getOrCreateUploadFolder('receipts');
  getOrCreateUploadFolder('avatars');
  getOrCreateUploadFolder('abstracts');
}

function withLock(fn) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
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
  } else if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  } else {
    var lastCol = sheet.getLastColumn();
    if (lastCol > 0) {
      var existingHeaders = sheet
        .getRange(1, 1, 1, lastCol)
        .getValues()[0]
        .map(function (h) {
          return String(h).trim();
        });
      for (var c = existingHeaders.length - 1; c >= 0; c--) {
        if (existingHeaders[c] === 'abstract' && headers.indexOf('abstract') === -1) {
          sheet.deleteColumn(c + 1);
        }
      }
    }
  }
  return sheet;
}

function ensureAllSheets() {
  return {
    teams: ensureSheet(SHEETS.TEAMS, TEAM_HEADERS),
    members: ensureSheet(SHEETS.MEMBERS, MEMBER_HEADERS),
    sessions: ensureSheet(SHEETS.SESSIONS, SESSION_HEADERS),
    resets: ensureSheet(SHEETS.RESETS, RESET_HEADERS),
    inquiries: ensureSheet(SHEETS.INQUIRIES, INQUIRY_HEADERS),
  };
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

function updateRowByHeaders(sheet, rowNumber, headers, patch) {
  var rowVals = sheet.getRange(rowNumber, 1, 1, headers.length).getValues()[0];
  for (var c = 0; c < headers.length; c++) {
    var key = headers[c];
    if (Object.prototype.hasOwnProperty.call(patch, key)) {
      rowVals[c] = patch[key];
    }
  }
  sheet.getRange(rowNumber, 1, 1, headers.length).setValues([rowVals]);
}

function appendObjectRow(sheet, headers, obj) {
  var row = headers.map(function (h) {
    return Object.prototype.hasOwnProperty.call(obj, h) ? obj[h] : '';
  });
  sheet.appendRow(row);
}

function randomHex(length) {
  var raw = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
  return raw.slice(0, length || 32);
}

function hashPassword(password, salt) {
  var bytes = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    salt + ':' + password,
    Utilities.Charset.UTF_8
  );
  return bytes
    .map(function (b) {
      var v = (b + 256) % 256;
      return ('0' + v.toString(16)).slice(-2);
    })
    .join('');
}

function normalizeGender(val) {
  var s = String(val || '').trim().toUpperCase();
  if (s === 'F' || s === 'FEMALE') return 'F';
  if (s === 'O' || s === 'OTHER') return 'O';
  return 'M';
}

function validatePasswordStrength(pwd) {
  var s = String(pwd || '');
  if (s.length < 8) throw new Error('Password must be at least 8 characters');
  if (!/[A-Za-z]/.test(s) || !/\d/.test(s)) {
    throw new Error('Password must contain at least one letter and one number');
  }
}

function getOrCreateUploadFolder(folderType) {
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
        ? 'Project_Abstracts'
        : 'Member_Avatars';
  var subs = rootFolder.getFoldersByName(subName);
  return subs.hasNext() ? subs.next() : rootFolder.createFolder(subName);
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

function handleUploadImage(body) {
  var base64 = String(body.base64 || '');
  if (!base64) throw new Error('File payload is empty');
  var cleanBase64 = base64.indexOf(',') !== -1 ? base64.split(',')[1] : base64;
  var mimeType = String(body.mimeType || 'image/webp');
  var fileName = String(body.fileName || 'upload_' + Date.now() + '.webp').replace(
    /[^A-Za-z0-9._-]/g,
    '_'
  );
  var folderType =
    body.folderType === 'receipts'
      ? 'receipts'
      : body.folderType === 'abstracts'
        ? 'abstracts'
        : 'avatars';

  var bytes = Utilities.base64Decode(cleanBase64);
  var blob = Utilities.newBlob(bytes, mimeType, fileName);
  var folder = getOrCreateUploadFolder(folderType);
  var file = folder.createFile(blob);

  try {
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (shareErr1) {
    try {
      file.setSharing(DriveApp.Access.ANYONE, DriveApp.Permission.VIEW);
    } catch (shareErr2) {
      // File is still saved in Drive even if domain policy blocks public link sharing
    }
  }

  var fileId = file.getId();

  return {
    fileId: fileId,
    fileName: fileName,
    driveUrl: file.getUrl(),
    imageUrl: 'https://drive.google.com/thumbnail?id=' + fileId + '&sz=w1000',
  };
}

function handleRegisterTeam(body) {
  var tabs = ensureAllSheets();
  var teamName = String(body.team_name || '').trim();
  var college = String(body.college || '').trim();
  var city = String(body.city || '').trim();
  var state = String(body.state || 'Odisha').trim();
  var themeVal = String(body.theme || CONFIG.THEME_NAME).trim();
  var pptLink = String(body.ppt_link || '').trim();
  var abstractUrl = String(body.abstract_url || '').trim();
  var videoLink = String(body.video_link || '').trim();
  var txId = String(body.payment_transaction_id || '').trim();
  var receiptUrl = String(body.receipt_url || '').trim();
  var password = String(body.shared_password || '');
  var players = Array.isArray(body.players) ? body.players : [];

  if (teamName.length < 3) throw new Error('Team name must be at least 3 characters');
  if (college.length < 3) throw new Error('College name is required');
  if (city.length < 2) throw new Error('City is required');
  if (pptLink && !/^https?:\/\/.+/i.test(pptLink)) {
    throw new Error('PPT / Abstract link must start with http:// or https://');
  }
  if (abstractUrl && !/^https?:\/\/.+/i.test(abstractUrl)) {
    throw new Error('Abstract URL must start with http:// or https://');
  }
  var isInnovationEvent = themeVal.toLowerCase().indexOf('innovation') !== -1;
  if (isInnovationEvent && !abstractUrl && !pptLink) {
    throw new Error('Abstract upload is required for The Innovation Challenge');
  }
  if (!txId) throw new Error('Payment Transaction ID is required');
  if (!receiptUrl) throw new Error('Payment screenshot receipt URL is required');
  if (players.length < 2 || players.length > 5) {
    throw new Error('Team must have 2 to 5 members');
  }
  validatePasswordStrength(password);

  var existingTeams = sheetToObjects(tabs.teams);
  var existingMembers = sheetToObjects(tabs.members);

  var lowTeam = teamName.toLowerCase();
  for (var i = 0; i < existingTeams.length; i++) {
    if (String(existingTeams[i].team_name || '').trim().toLowerCase() === lowTeam) {
      throw new Error('Team name "' + teamName + '" is already registered.');
    }
  }

  var usedEmails = {};
  var usedPhones = {};
  for (var m = 0; m < existingMembers.length; m++) {
    var em = String(existingMembers[m].email || '').trim().toLowerCase();
    var ph = String(existingMembers[m].phone || '').trim();
    if (em) usedEmails[em] = true;
    if (ph) usedPhones[ph] = true;
  }

  var batchEmails = {};
  var batchPhones = {};
  for (var p = 0; p < players.length; p++) {
    var pl = players[p];
    var pEmail = String(pl.email || '').trim().toLowerCase();
    var pPhone = String(pl.phone || '').trim();
    var pName = String(pl.name || '').trim();
    if (pName.length < 3) throw new Error('Each member must have a valid full name');
    if (!pEmail) throw new Error('Each member must have a valid email');
    if (!/^[6-9]\d{9}$/.test(pPhone)) {
      throw new Error('Each member must have a valid 10-digit Indian mobile number');
    }
    if (usedEmails[pEmail] || batchEmails[pEmail]) {
      throw new Error('Email "' + pEmail + '" is already registered.');
    }
    if (usedPhones[pPhone] || batchPhones[pPhone]) {
      throw new Error('Phone "' + pPhone + '" is already registered.');
    }
    batchEmails[pEmail] = true;
    batchPhones[pPhone] = true;
  }

  var maxTeamNum = 0;
  for (var tIdx = 0; tIdx < existingTeams.length; tIdx++) {
    var mId = String(existingTeams[tIdx].team_id || '').match(/(\d+)$/);
    if (mId) {
      var n = parseInt(mId[1], 10);
      if (n > maxTeamNum) maxTeamNum = n;
    }
  }
  var nextNum = Math.max(existingTeams.length, maxTeamNum) + 1;
  var teamId = 'HF4-' + ('0000' + nextNum).slice(-4);
  var now = new Date().toISOString();
  var salt = randomHex(24);
  var hash = hashPassword(password, salt);
  var receiptFileId = String(body.receipt_file_id || extractDriveFileId(receiptUrl));

  appendObjectRow(tabs.teams, TEAM_HEADERS, {
    team_id: teamId,
    team_name: teamName,
    college: college,
    city: city,
    state: state,
    team_size: players.length,
    theme: themeVal,
    ppt_link: pptLink || abstractUrl,
    abstract_url: isInnovationEvent ? (abstractUrl || pptLink) : '',
    video_link: videoLink,
    payment_transaction_id: txId,
    receipt_url: receiptUrl,
    receipt_file_id: receiptFileId,
    team_logo_url: '',
    password_hash: hash,
    password_salt: salt,
    round_1_passed: false,
    allotted_lab: '',
    verification_status: 'PENDING',
    created_at: now,
    updated_at: now,
  });

  var roles = ['lead', 'm1', 'm2', 'm3', 'm4'];
  for (var idx = 0; idx < players.length; idx++) {
    var member = players[idx];
    var memberId = teamId + '-' + (idx === 0 ? 'LEAD' : 'M' + idx);
    appendObjectRow(tabs.members, MEMBER_HEADERS, {
      member_id: memberId,
      team_id: teamId,
      role: roles[idx],
      name: String(member.name || '').trim(),
      email: String(member.email || '').trim().toLowerCase(),
      phone: String(member.phone || '').trim(),
      gender: normalizeGender(member.gender),
      is_leader: Boolean(member.is_leader || idx === 0),
      profile_url: '',
      status: 'ACTIVE',
      created_at: now,
      updated_at: now,
    });
  }

  return {
    team_id: teamId,
    team_name: teamName,
    message: 'Registration successful! Team: ' + teamName + ' (ID: ' + teamId + ')',
  };
}

function handleLogin(body) {
  var tabs = ensureAllSheets();
  var email = String(body.email || '').trim().toLowerCase();
  var password = String(body.password || '');
  if (!email || !password) throw new Error('Email and password are required.');

  var members = sheetToObjects(tabs.members);
  var teams = sheetToObjects(tabs.teams);

  var member = null;
  for (var i = 0; i < members.length; i++) {
    if (String(members[i].email || '').trim().toLowerCase() === email) {
      member = members[i];
      break;
    }
  }
  if (!member) throw new Error('Invalid email or password. Please try again.');

  var team = null;
  for (var j = 0; j < teams.length; j++) {
    if (String(teams[j].team_id) === String(member.team_id)) {
      team = teams[j];
      break;
    }
  }
  if (!team) throw new Error('Team record not found for this account.');

  var computed = hashPassword(password, String(team.password_salt || ''));
  if (computed !== String(team.password_hash || '')) {
    throw new Error('Invalid email or password. Please try again.');
  }

  var token = randomHex(48);
  var now = new Date();
  var expiresAt = new Date(now.getTime() + CONFIG.SESSION_TTL_MS).toISOString();

  appendObjectRow(tabs.sessions, SESSION_HEADERS, {
    token: token,
    member_id: member.member_id,
    team_id: member.team_id,
    email: member.email,
    is_leader: Boolean(member.is_leader === true || member.is_leader === 'TRUE' || member.is_leader === 'true'),
    expires_at: expiresAt,
    created_at: now.toISOString(),
  });

  var teamPlayers = members.filter(function (m) {
    return String(m.team_id) === String(team.team_id);
  });

  return {
    access_token: token,
    user: formatMember(member),
    team: formatTeam(team),
    players: teamPlayers.map(formatMember),
  };
}

function handleLogout(body) {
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

function requireSession(token) {
  var clean = String(token || '').trim();
  if (!clean) throw new Error('Session expired. Please log in again.');
  var tabs = ensureAllSheets();
  var sessions = sheetToObjects(tabs.sessions);
  var sess = null;
  for (var i = sessions.length - 1; i >= 0; i--) {
    if (String(sessions[i].token) === clean) {
      sess = sessions[i];
      break;
    }
  }
  if (!sess) throw new Error('Session expired. Please log in again.');
  if (new Date(sess.expires_at).getTime() < Date.now()) {
    tabs.sessions.deleteRow(sess._row);
    throw new Error('Session expired. Please log in again.');
  }

  var teams = sheetToObjects(tabs.teams);
  var members = sheetToObjects(tabs.members);
  var team = null;
  for (var t = 0; t < teams.length; t++) {
    if (String(teams[t].team_id) === String(sess.team_id)) {
      team = teams[t];
      break;
    }
  }
  if (!team) throw new Error('Team not found.');

  var currentMember = null;
  var teamPlayers = [];
  for (var m = 0; m < members.length; m++) {
    if (String(members[m].team_id) === String(sess.team_id)) {
      teamPlayers.push(members[m]);
      if (String(members[m].member_id) === String(sess.member_id)) {
        currentMember = members[m];
      }
    }
  }
  if (!currentMember) throw new Error('Member record not found.');

  return {
    tabs: tabs,
    session: sess,
    team: team,
    currentMember: currentMember,
    allTeams: teams,
    allMembers: members,
    teamPlayers: teamPlayers,
  };
}

function handleGetDashboard(body) {
  var ctx = requireSession(body.token);
  return {
    user: formatMember(ctx.currentMember),
    team: formatTeam(ctx.team),
    players: ctx.teamPlayers.map(formatMember),
  };
}

function handleUpdateTeamInfo(body) {
  var ctx = requireSession(body.token);
  if (!isLeaderFlag(ctx.currentMember)) {
    throw new Error('Only Team Lead can edit Team Information.');
  }

  var teamName = String(body.team_name || ctx.team.team_name || '').trim();
  var college = String(body.college || '').trim();
  var city = String(body.city || '').trim();
  var state = String(body.state || ctx.team.state || '').trim();

  if (teamName.length < 3 || teamName.length > 30) {
    throw new Error('Team name must be between 3 and 30 characters.');
  }
  if (college.length < 3) throw new Error('Valid college name is required.');
  if (city.length < 2) throw new Error('Valid city is required.');
  if (state && state.length < 2) throw new Error('Valid state is required.');

  var lowNew = teamName.toLowerCase();
  for (var i = 0; i < ctx.allTeams.length; i++) {
    var other = ctx.allTeams[i];
    if (
      String(other.team_id) !== String(ctx.team.team_id) &&
      String(other.team_name || '').trim().toLowerCase() === lowNew
    ) {
      throw new Error('Team name "' + teamName + '" is already taken.');
    }
  }

  var now = new Date().toISOString();
  updateRowByHeaders(ctx.tabs.teams, ctx.team._row, TEAM_HEADERS, {
    team_name: teamName,
    college: college,
    city: city,
    state: state,
    updated_at: now,
  });

  ctx.team.team_name = teamName;
  ctx.team.college = college;
  ctx.team.city = city;
  ctx.team.state = state;
  ctx.team.updated_at = now;

  return {
    team: formatTeam(ctx.team),
    message: 'Team information updated successfully!',
  };
}

function handleUpdateSubmission(body) {
  var ctx = requireSession(body.token);
  if (!isLeaderFlag(ctx.currentMember)) {
    throw new Error('Only Team Lead can edit submission links.');
  }

  var pptLink = String(body.ppt_link || '').trim();
  var videoLink = String(body.video_link || '').trim();

  if (pptLink && !/^https?:\/\/.+/i.test(pptLink)) {
    throw new Error('PPT link must start with http:// or https://');
  }
  if (videoLink && !/^https?:\/\/.+/i.test(videoLink)) {
    throw new Error('Video link must start with http:// or https://');
  }

  var now = new Date().toISOString();
  updateRowByHeaders(ctx.tabs.teams, ctx.team._row, TEAM_HEADERS, {
    ppt_link: pptLink,
    video_link: videoLink,
    updated_at: now,
  });

  ctx.team.ppt_link = pptLink;
  ctx.team.video_link = videoLink;

  return {
    team: formatTeam(ctx.team),
    message: 'Presentation & demo links updated successfully!',
  };
}

function handleUpdateMember(body) {
  var ctx = requireSession(body.token);
  var targetId = String(body.member_id || '').trim();
  var isLeader = isLeaderFlag(ctx.currentMember);

  if (!isLeader && String(ctx.currentMember.member_id) !== targetId) {
    throw new Error('You do not have permission to edit this member.');
  }

  var target = null;
  for (var i = 0; i < ctx.teamPlayers.length; i++) {
    if (String(ctx.teamPlayers[i].member_id) === targetId) {
      target = ctx.teamPlayers[i];
      break;
    }
  }
  if (!target) throw new Error('Team member not found.');

  var name = String(body.name || '').trim();
  var email = String(body.email || '').trim().toLowerCase();
  var phone = String(body.phone || '').trim();
  var gender = normalizeGender(body.gender);

  if (name.length < 3) throw new Error('Full name must be at least 3 characters.');
  if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/.test(email)) {
    throw new Error('Please enter a valid email address.');
  }
  if (!/^[6-9]\d{9}$/.test(phone)) {
    throw new Error('Mobile number must be a valid 10-digit Indian number.');
  }

  for (var m = 0; m < ctx.allMembers.length; m++) {
    var other = ctx.allMembers[m];
    if (String(other.member_id) === targetId) continue;
    if (String(other.email || '').trim().toLowerCase() === email) {
      throw new Error('Email "' + email + '" is already used by another participant.');
    }
    if (String(other.phone || '').trim() === phone) {
      throw new Error('Mobile "' + phone + '" is already used by another participant.');
    }
  }

  var now = new Date().toISOString();
  updateRowByHeaders(ctx.tabs.members, target._row, MEMBER_HEADERS, {
    name: name,
    email: email,
    phone: phone,
    gender: gender,
    updated_at: now,
  });

  return {
    member: formatMember(
      Object.assign({}, target, { name: name, email: email, phone: phone, gender: gender })
    ),
    message: 'Member details updated successfully!',
  };
}

function handleUpdateProfilePicture(body) {
  var ctx = requireSession(body.token);
  var targetId = String(body.member_id || ctx.currentMember.member_id).trim();
  var isLeader = isLeaderFlag(ctx.currentMember);

  if (!isLeader && String(ctx.currentMember.member_id) !== targetId) {
    throw new Error('You do not have permission to update this avatar.');
  }

  var target = null;
  for (var i = 0; i < ctx.teamPlayers.length; i++) {
    if (String(ctx.teamPlayers[i].member_id) === targetId) {
      target = ctx.teamPlayers[i];
      break;
    }
  }
  if (!target) throw new Error('Member not found.');

  var profileUrl = String(body.profile_url || '').trim();
  if (!profileUrl && body.base64) {
    var uploaded = handleUploadImage({
      base64: body.base64,
      mimeType: body.mimeType || 'image/webp',
      fileName: body.fileName || targetId + '_avatar.webp',
      folderType: 'avatars',
    });
    profileUrl = uploaded.imageUrl;
  }
  if (!profileUrl) throw new Error('Profile picture URL or image data is required.');

  var now = new Date().toISOString();
  updateRowByHeaders(ctx.tabs.members, target._row, MEMBER_HEADERS, {
    profile_url: profileUrl,
    updated_at: now,
  });

  if (isLeaderFlag(target)) {
    updateRowByHeaders(ctx.tabs.teams, ctx.team._row, TEAM_HEADERS, {
      team_logo_url: profileUrl,
      updated_at: now,
    });
  }

  return {
    profile_url: profileUrl,
    member_id: targetId,
    message: 'Profile picture updated successfully!',
  };
}

function handleAddMember(body) {
  var ctx = requireSession(body.token);
  if (!isLeaderFlag(ctx.currentMember)) {
    throw new Error('Only Team Lead can add a team member.');
  }
  if (ctx.teamPlayers.length >= 5) {
    throw new Error('Your team already has the maximum of 5 members.');
  }

  var name = String(body.name || '').trim();
  var email = String(body.email || '').trim().toLowerCase();
  var phone = String(body.phone || '').trim();
  var gender = normalizeGender(body.gender);
  var profileUrl = String(body.profile_url || '').trim();

  if (name.length < 3) throw new Error('Full name must be at least 3 characters.');
  if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/.test(email)) {
    throw new Error('Please enter a valid email address.');
  }
  if (!/^[6-9]\d{9}$/.test(phone)) {
    throw new Error('Mobile number must be a valid 10-digit Indian number.');
  }

  for (var i = 0; i < ctx.allMembers.length; i++) {
    var other = ctx.allMembers[i];
    if (String(other.email || '').trim().toLowerCase() === email) {
      throw new Error('Email "' + email + '" is already registered.');
    }
    if (String(other.phone || '').trim() === phone) {
      throw new Error('Mobile "' + phone + '" is already registered.');
    }
  }

  var usedRoles = {};
  for (var r = 0; r < ctx.teamPlayers.length; r++) {
    usedRoles[String(ctx.teamPlayers[r].role || '')] = true;
  }
  var candidateSlots = ['m1', 'm2', 'm3', 'm4'];
  var nextRole = 'm4';
  for (var s = 0; s < candidateSlots.length; s++) {
    if (!usedRoles[candidateSlots[s]]) {
      nextRole = candidateSlots[s];
      break;
    }
  }

  if (!profileUrl && body.base64) {
    var uploaded = handleUploadImage({
      base64: body.base64,
      mimeType: body.mimeType || 'image/webp',
      fileName: body.fileName || ctx.team.team_id + '_' + nextRole + '_avatar.webp',
      folderType: 'avatars',
    });
    profileUrl = uploaded.imageUrl;
  }

  var now = new Date().toISOString();
  var newMemberId = ctx.team.team_id + '-M' + Date.now().toString().slice(-4);
  appendObjectRow(ctx.tabs.members, MEMBER_HEADERS, {
    member_id: newMemberId,
    team_id: ctx.team.team_id,
    role: nextRole,
    name: name,
    email: email,
    phone: phone,
    gender: gender,
    is_leader: false,
    profile_url: profileUrl,
    status: 'ACTIVE',
    created_at: now,
    updated_at: now,
  });

  updateRowByHeaders(ctx.tabs.teams, ctx.team._row, TEAM_HEADERS, {
    team_size: ctx.teamPlayers.length + 1,
    updated_at: now,
  });

  return handleGetDashboard({ token: body.token });
}

function handleRemoveMember(body) {
  var ctx = requireSession(body.token);
  if (!isLeaderFlag(ctx.currentMember)) {
    throw new Error('Only Team Lead can remove a team member.');
  }
  if (ctx.teamPlayers.length <= 2) {
    throw new Error('Minimum team size is 2 members. You cannot remove more members.');
  }

  var password = String(body.password || '');
  var computed = hashPassword(password, String(ctx.team.password_salt || ''));
  if (!password || computed !== String(ctx.team.password_hash || '')) {
    throw new Error('Incorrect leader password.');
  }

  var targetId = String(body.member_id || '').trim();
  var target = null;
  for (var i = 0; i < ctx.teamPlayers.length; i++) {
    if (String(ctx.teamPlayers[i].member_id) === targetId) {
      target = ctx.teamPlayers[i];
      break;
    }
  }
  if (!target) throw new Error('Member not found.');
  if (isLeaderFlag(target)) {
    throw new Error('Team Lead cannot be removed from the team.');
  }

  ctx.tabs.members.deleteRow(target._row);

  // Re-index remaining non-leader roles (m1, m2, m3, m4) cleanly
  var freshMembers = sheetToObjects(ctx.tabs.members).filter(function (m) {
    return String(m.team_id) === String(ctx.team.team_id);
  });
  var nonLeaders = freshMembers.filter(function (m) {
    return !isLeaderFlag(m);
  });
  var slots = ['m1', 'm2', 'm3', 'm4'];
  for (var idx = 0; idx < nonLeaders.length; idx++) {
    updateRowByHeaders(ctx.tabs.members, nonLeaders[idx]._row, MEMBER_HEADERS, {
      role: slots[idx] || 'm4',
      updated_at: new Date().toISOString(),
    });
  }

  updateRowByHeaders(ctx.tabs.teams, ctx.team._row, TEAM_HEADERS, {
    team_size: freshMembers.length,
    updated_at: new Date().toISOString(),
  });

  return handleGetDashboard({ token: body.token });
}

function handleChangePassword(body) {
  var ctx = requireSession(body.token);
  var currentPassword = String(body.current_password || '');
  var newPassword = String(body.new_password || '');

  var computed = hashPassword(currentPassword, String(ctx.team.password_salt || ''));
  if (!currentPassword || computed !== String(ctx.team.password_hash || '')) {
    throw new Error('Current password is incorrect.');
  }
  validatePasswordStrength(newPassword);

  var newSalt = randomHex(24);
  var newHash = hashPassword(newPassword, newSalt);
  updateRowByHeaders(ctx.tabs.teams, ctx.team._row, TEAM_HEADERS, {
    password_hash: newHash,
    password_salt: newSalt,
    updated_at: new Date().toISOString(),
  });

  return { message: 'Password updated successfully!' };
}

function handleForgotPassword(body) {
  var tabs = ensureAllSheets();
  var email = String(body.email || '').trim().toLowerCase();
  var appUrl = String(body.appUrl || '').replace(/\/+$/, '');
  if (!email) throw new Error('Email address is required.');

  var members = sheetToObjects(tabs.members);
  var member = null;
  for (var i = 0; i < members.length; i++) {
    if (String(members[i].email || '').trim().toLowerCase() === email) {
      member = members[i];
      break;
    }
  }

  if (member) {
    var resetToken = randomHex(48);
    var now = new Date();
    var expiresAt = new Date(now.getTime() + CONFIG.RESET_TTL_MS).toISOString();

    appendObjectRow(tabs.resets, RESET_HEADERS, {
      token: resetToken,
      team_id: member.team_id,
      email: email,
      expires_at: expiresAt,
      used: false,
      created_at: now.toISOString(),
    });

    var resetLink = appUrl
      ? appUrl + '/reset-password/' + resetToken + '?email=' + encodeURIComponent(email)
      : resetToken;

    MailApp.sendEmail({
      to: email,
      subject: CONFIG.EVENT_NAME + ' — Password Reset Instructions',
      body:
        'Hello ' +
        (member.name || 'Participant') +
        ',\n\n' +
        'We received a request to reset your team password for ' +
        CONFIG.EVENT_NAME +
        '.\n\n' +
        'Reset Link (valid for 1 hour):\n' +
        resetLink +
        '\n\n' +
        'Reset Token:\n' +
        resetToken +
        '\n\n' +
        'If you did not request this, you can safely ignore this email.\n',
    });
  }

  return {
    message:
      'Password reset instructions have been sent to your email if an eligible account exists.',
  };
}

function handleResetPassword(body) {
  var tabs = ensureAllSheets();
  var token = String(body.token || '').trim();
  var newPassword = String(body.new_password || '');

  if (!token || token.length < 32) throw new Error('Invalid reset token.');
  validatePasswordStrength(newPassword);

  var resets = sheetToObjects(tabs.resets);
  var record = null;
  for (var i = resets.length - 1; i >= 0; i--) {
    if (String(resets[i].token) === token) {
      record = resets[i];
      break;
    }
  }
  if (!record) throw new Error('Invalid or expired reset token.');
  if (record.used === true || record.used === 'TRUE' || record.used === 'true') {
    throw new Error('This reset token has already been used.');
  }
  if (new Date(record.expires_at).getTime() < Date.now()) {
    throw new Error('This reset token has expired. Please request a new link.');
  }

  var teams = sheetToObjects(tabs.teams);
  var team = null;
  for (var j = 0; j < teams.length; j++) {
    if (String(teams[j].team_id) === String(record.team_id)) {
      team = teams[j];
      break;
    }
  }
  if (!team) throw new Error('Team account not found.');

  var newSalt = randomHex(24);
  var newHash = hashPassword(newPassword, newSalt);
  var now = new Date().toISOString();

  updateRowByHeaders(tabs.teams, team._row, TEAM_HEADERS, {
    password_hash: newHash,
    password_salt: newSalt,
    updated_at: now,
  });

  updateRowByHeaders(tabs.resets, record._row, RESET_HEADERS, {
    used: true,
  });

  return { message: 'Password updated successfully! You can now log in with your new password.' };
}

function isLeaderFlag(m) {
  return m && (m.is_leader === true || m.is_leader === 'TRUE' || m.is_leader === 'true');
}

function formatTeam(t) {
  return {
    id: String(t.team_id || ''),
    name: String(t.team_name || ''),
    college: String(t.college || ''),
    city: String(t.city || ''),
    state: String(t.state || ''),
    size: Number(t.team_size) || 2,
    theme: String(t.theme || CONFIG.THEME_NAME),
    ppt_link: String(t.ppt_link || ''),
    abstract_url: String(t.abstract_url || ''),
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
    id: m.member_id,
    user_id: m.member_id,
    team_id: m.team_id,
    role: m.role,
    name: m.name,
    email: m.email,
    phone: String(m.phone || ''),
    gender: m.gender || 'M',
    is_leader: isLeaderFlag(m),
    profile_url: m.profile_url || '',
    status: m.status || 'ACTIVE',
    created_at: m.created_at || '',
    updated_at: m.updated_at || '',
  };
}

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
  return handleLogout(body);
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
  var ctx = requireAdmin(body);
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
  var collegesSet = {};
  var statesSet = {};

  for (var i = 0; i < rawTeams.length; i++) {
    var rt = rawTeams[i];
    var formatted = formatTeam(rt);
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

    if (formatted.ppt_link) withPptCount++;
    if (formatted.video_link) withVideoCount++;
    if (formatted.receipt_url) withReceiptCount++;

    if (formatted.college) collegesSet[String(formatted.college).trim().toLowerCase()] = true;
    if (formatted.state) statesSet[String(formatted.state).trim().toLowerCase()] = true;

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
      total_participants: rawMembers.length,
      verified_count: verifiedCount,
      pending_count: pendingCount,
      rejected_count: rejectedCount,
      with_ppt_count: withPptCount,
      with_video_count: withVideoCount,
      with_receipt_count: withReceiptCount,
      colleges_count: Object.keys(collegesSet).length,
      states_count: Object.keys(statesSet).length,
    },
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
  updateRowByHeaders(ctx.tabs.teams, target._row, TEAM_HEADERS, patch);

  return {
    team: formatTeam(target),
    message: 'Team ' + teamId + ' updated successfully.',
  };
}

function handleAdminDeleteTeam(body) {
  var ctx = requireAdmin(body);
  var teamId = String(body.team_id || '').trim();
  if (!teamId) throw new Error('team_id is required.');

  var rawMembers = sheetToObjects(ctx.tabs.members);
  for (var m = rawMembers.length - 1; m >= 0; m--) {
    if (String(rawMembers[m].team_id) === teamId) {
      ctx.tabs.members.deleteRow(rawMembers[m]._row);
    }
  }

  var rawSessions = sheetToObjects(ctx.tabs.sessions);
  for (var s = rawSessions.length - 1; s >= 0; s--) {
    if (String(rawSessions[s].team_id) === teamId) {
      ctx.tabs.sessions.deleteRow(rawSessions[s]._row);
    }
  }

  var rawResets = sheetToObjects(ctx.tabs.resets);
  for (var r = rawResets.length - 1; r >= 0; r--) {
    if (String(rawResets[r].team_id) === teamId) {
      ctx.tabs.resets.deleteRow(rawResets[r]._row);
    }
  }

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
    message: 'Team ' + teamId + ' and its member records were deleted.',
  };
}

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

