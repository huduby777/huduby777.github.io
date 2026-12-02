function doPost(e) {
  try {
    const sheetName = "Sheet1";

    if (!e) {
      throw new Error("e 객체가 없습니다.");
    }

    if (!e.postData) {
      throw new Error("postData가 없습니다.");
    }

    const contents = e.postData.contents;
    const data = JSON.parse(contents);

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(sheetName);

    if (!sheet) {
      throw new Error("시트를 찾을 수 없습니다: " + sheetName);
    }

    sheet.appendRow([
      data.regist_dt || "",
      data.text || "",
      data.emotion1 || "",
      data.emotion2 || ""
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({
        result: "success",
        message: "저장 완료",
        received: data
      }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({
        result: "error",
        message: err.message,
        stack: err.stack
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function testRecentData() {
  const sheetName = "Sheet1"; // 시트 이름 수정
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);

  const values = sheet.getDataRange().getValues();

  Logger.log("전체 행 수: " + values.length);
  Logger.log("첫 번째 행(헤더): " + JSON.stringify(values[0]));

  const headers = values[0];
  const rows = values.slice(1);

  const dateIndex = headers.indexOf("regist_dt");

  Logger.log("date 컬럼 위치: " + dateIndex);

  const today = new Date();
  const oneMonthAgo = new Date();
  oneMonthAgo.setDate(today.getDate() - 30);

  Logger.log("오늘: " + today);
  Logger.log("한 달 전: " + oneMonthAgo);

  const result = rows
    .filter(row => {
      const cellDate = new Date(row[dateIndex]);

      Logger.log("원본 날짜값: " + row[dateIndex]);
      Logger.log("변환된 날짜값: " + cellDate);

      if (isNaN(cellDate.getTime())) {
        Logger.log("날짜 변환 실패");
        return false;
      }

      const isInRange = cellDate >= oneMonthAgo && cellDate <= today;
      Logger.log("최근 한 달 포함 여부: " + isInRange);

      return isInRange;
    })
    .map(row => {
      let obj = {};

      headers.forEach((header, i) => {
        obj[header] = row[i];
      });

      return obj;
    });

  Logger.log("필터링 결과 개수: " + result.length);
  Logger.log("필터링 결과:");
  Logger.log(JSON.stringify(result, null, 2));
}

function doGet(e) {
  try {
    const sheetName = "Sheet1";


    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(sheetName);

    if (!sheet) {
      throw new Error("시트를 찾을 수 없습니다: " + sheetName);
    }
    const values = sheet.getDataRange().getValues();


    if (values.length <= 1) {
      return ContentService
        .createTextOutput(JSON.stringify([]))
        .setMimeType(ContentService.MimeType.JSON);
    }
    const headers = values[0];
    const rows = values.slice(1);

    const today = new Date();
    const dateIndex = headers.indexOf("regist_dt");
    const timeZone = Session.getScriptTimeZone();

    // 최근 30일 기준 날짜
    const oneMonthAgo = new Date();
    oneMonthAgo.setDate(today.getDate() - 30);
    const result = rows
      .filter(row => {
        const cellDate = new Date(row[dateIndex]);

        // 날짜가 유효하지 않은 경우 제외
        if (isNaN(cellDate.getTime())) {
          return false;
        }

        return cellDate >= oneMonthAgo && cellDate <= today;
      })
      .map(row => {
        let obj = {};

        headers.forEach((header, i) => {
          // 날짜는 "yyyy-MM-dd" 문자열로 변환 (UTC 변환으로 하루 밀리는 문제 방지)
          obj[header] = row[i] instanceof Date
            ? Utilities.formatDate(row[i], timeZone, "yyyy-MM-dd")
            : row[i];
        });

        return obj;
      });

    return ContentService
      .createTextOutput(JSON.stringify({
        result: "success",
        data: result
      }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({
        result: "error",
        message: err.message
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}