/**
 * 耶誕測驗的匿名作答統計（貼在 Google 試算表的「擴充功能 → Apps Script」）
 * 第一次使用：先執行 setup，再「部署 → 新增部署作業 → 網頁應用程式」。
 * 只記作答內容，不記姓名、Email、IP。
 * @OnlyCurrentDoc
 */
const LOG = "作答紀錄";
const SUMMARY = "統計";
const HEAD = ["編號", "開始時間", "完成時間", "Q1", "Q2", "Q3", "Q4", "Q5", "抽到誰", "按了升級", "按了續約"];
const MAX_ROWS = 50000; // 防止被灌爆

function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ss.setSpreadsheetTimeZone("Asia/Taipei");

  const log = ss.getSheetByName(LOG) || ss.insertSheet(LOG);
  log.getRange(1, 1, 1, HEAD.length).setValues([HEAD]).setFontWeight("bold");
  log.setFrozenRows(1);
  log.getRange("B2:C").setNumberFormat("yyyy/mm/dd hh:mm:ss");

  const s = ss.getSheetByName(SUMMARY) || ss.insertSheet(SUMMARY, 0);
  s.clear();
  s.getRange("A1:B6").setValues([
    ["總覽", ""],
    ["開始人次", `=COUNTA('${LOG}'!A2:A)`],
    ["完成人次", `=COUNTA('${LOG}'!C2:C)`],
    ["完成率", '=IF(B2=0,"",B3/B2)'],
    ["按升級人次", `=COUNTA('${LOG}'!J2:J)`],
    ["按續約人次", `=COUNTA('${LOG}'!K2:K)`],
  ]);
  s.getRange("B4").setNumberFormat("0.0%");

  // 每一欄各自統計次數，由多到少
  const table = (cell, title, col) => {
    const src = `'${LOG}'!${col}2:${col}`;
    // Q5 是複選，先用「 / 」拆開再算
    const data = col === "H" ? `FLATTEN(ARRAYFORMULA(SPLIT(FILTER(${src},${src}<>"")," / ",FALSE,TRUE)))` : `{${src}}`;
    s.getRange(cell).setFormula(
      `=IFERROR(QUERY(${data},"select Col1, count(Col1) where Col1 is not null and Col1 <> '' group by Col1 order by count(Col1) desc label Col1 '${title}', count(Col1) '次數'",0),"${title}：還沒有資料")`
    );
  };
  table("D1", "抽到誰", "I");
  table("G1", "Q1 起床的聲音", "D");
  table("J1", "Q2 陪伴方式", "E");
  table("M1", "Q3 怎麼度過", "F");
  table("P1", "Q4 吃什麼", "G");
  table("S1", "Q5 喜歡的作品", "H");
  s.getRange("A1:T1").setFontWeight("bold");
  s.setFrozenRows(1);
}

// 測驗網頁送資料過來時執行
function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return reply("bad"); }
  if (!d || !/^[a-z0-9]{8,20}$/.test(d.id) || !["start", "finish", "unlock", "renew"].includes(d.event)) return reply("bad");

  const lock = LockService.getScriptLock();
  lock.waitLock(20000); // 很多人同時送出時排隊寫入
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(LOG);
    const last = sheet.getLastRow();
    const hit = last > 1 && sheet.getRange(2, 1, last - 1, 1).createTextFinder(d.id).matchEntireCell(true).findNext();
    let row = hit ? hit.getRow() : 0;
    if (!row) {
      if (last >= MAX_ROWS) return reply("full");
      row = last + 1;
      sheet.getRange(row, 1, 1, 2).setValues([["'" + d.id, new Date()]]);
    }
    if (d.event === "finish") {
      const a = Array.isArray(d.answers) ? d.answers : [];
      sheet.getRange(row, 3, 1, 7).setValues([[new Date(), ...[0, 1, 2, 3, 4].map((i) => clean(a[i])), clean(d.result)]]);
    }
    if (d.event === "unlock") sheet.getRange(row, 10).setValue("是");
    if (d.event === "renew") sheet.getRange(row, 11).setValue("是");
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
  return reply("ok");
}

// 一律當成純文字寫入，避免有人送公式進來
function clean(v) {
  const t = String(v == null ? "" : v).slice(0, 150);
  return t ? "'" + t : "";
}

function reply(t) { return ContentService.createTextOutput(t); }
