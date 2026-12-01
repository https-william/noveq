/**
 * ==============================================================================
 * NOVEQ Brand Google Sheets Webhook v2.0 (Apps Script)
 * Sheet: NOVEQ Official Ledger (Orders, P&L, Summary)
 * Spreadsheet ID: 1ZLbOPcCztTgtxmKmWLW_BB_utKxS7-DpePflxXerA1I
 *
 * IMPROVEMENTS IN v2.0:
 * - Upsert by Order No.: prevents duplicate rows on Sync All / re-syncs
 * - In-place status updates (`action: 'update_status'`) from Admin Studio
 * - Strict action validation (unknown payloads never insert blank rows)
 * - Read-only `doGet` returns existing `orderIds` + capabilities for Admin Audit
 *
 * HOW TO UPDATE IN GOOGLE SHEETS:
 * 1. Open your spreadsheet in Google Sheets.
 * 2. Click "Extensions" -> "Apps Script".
 * 3. Replace the code in "Code.gs" with this ENTIRE file and Save.
 * 4. Click "Deploy" (top right) -> "Manage deployments".
 * 5. Click the pencil (Edit) icon next to the active deployment.
 * 6. Change Version to "New version".
 * 7. Ensure "Execute as": "Me" and "Who has access": "Anyone".
 * 8. Click "Deploy".
 * ==============================================================================
 */

function findOrdersSheet(ss) {
  var ordersSheet = ss.getSheetByName('Orders');
  if (!ordersSheet) {
    var all = ss.getSheets();
    for (var k = 0; k < all.length; k++) {
      if (
        all[k].getSheetId() === 87663893 ||
        all[k].getName().toLowerCase().indexOf('order') !== -1
      ) {
        ordersSheet = all[k];
        break;
      }
    }
  }
  return ordersSheet || ss.getSheets()[0];
}

function getExistingOrderRows(ordersSheet) {
  var lastRow = ordersSheet.getLastRow();
  var map = {};
  if (lastRow < 6) return map;
  var values = ordersSheet.getRange(6, 1, lastRow - 5, 1).getValues();
  for (var i = 0; i < values.length; i++) {
    var id = String(values[i][0] || '').trim();
    if (!id) continue;
    if (!map[id]) map[id] = [];
    map[id].push(i + 6);
  }
  return map;
}

/**
 * Handle GET requests (Read-only health check + existing Order IDs for sync audit)
 */
function doGet(e) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var ordersSheet = findOrdersSheet(ss);
    var existingMap = getExistingOrderRows(ordersSheet);
    var sheets = ss.getSheets().map(function (sheet) {
      return {
        name: sheet.getName(),
        id: sheet.getSheetId(),
        rows: sheet.getLastRow(),
      };
    });

    return ContentService.createTextOutput(
      JSON.stringify({
        status: 'success',
        version: '2.0',
        capabilities: ['ping', 'upsert_order', 'update_status', 'list_orders'],
        message: 'NOVEQ Google Apps Script Webhook v2.0 is active and healthy.',
        spreadsheet: ss.getName(),
        sheets: sheets,
        orderIds: Object.keys(existingMap),
        timestamp: new Date().toISOString(),
      })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({
        status: 'error',
        message: err.toString(),
      })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Handle POST requests (Ping, Upsert Order, Update Status)
 */
function doPost(e) {
  try {
    var data = {};
    if (e && e.postData && e.postData.contents) {
      data = JSON.parse(e.postData.contents);
    } else if (e && e.parameter) {
      data = e.parameter;
    }

    var action = String(data.action || '').trim().toLowerCase();

    // 1. Health check ping
    if (action === 'ping' || data.test === true) {
      return ContentService.createTextOutput(
        JSON.stringify({
          status: 'success',
          version: '2.0',
          message: 'NOVEQ webhook v2.0 ping verified. Connection is live.',
          receivedAt: new Date().toISOString(),
        })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var ordersSheet = findOrdersSheet(ss);
    var existingMap = getExistingOrderRows(ordersSheet);

    // 2. Reject unknown actions that carry no order ID (prevents blank junk rows)
    var orderNo = String(data.orderNo || data.orderId || '').trim();
    if (!orderNo) {
      return ContentService.createTextOutput(
        JSON.stringify({
          status: 'error',
          message: 'Missing orderNo or recognized action (ping, upsert_order, update_status).',
        })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    var status = data.orderStatus || data.status || 'Paid';
    var paymentStatus =
      data.paymentStatus || (data.payment && data.payment.status) || 'paid';
    var isPaid = paymentStatus === 'success' || paymentStatus === 'paid';
    var formattedPaymentStatus = isPaid ? 'Paid' : 'Pending';

    // 3. In-place status update if the order already exists
    if (existingMap[orderNo] && existingMap[orderNo].length > 0) {
      var rows = existingMap[orderNo];
      for (var r = 0; r < rows.length; r++) {
        var rowNum = rows[r];
        ordersSheet.getRange(rowNum, 12).setValue(status);
        ordersSheet.getRange(rowNum, 14).setValue(formattedPaymentStatus);
      }
      return ContentService.createTextOutput(
        JSON.stringify({
          status: 'success',
          updated: true,
          message: 'Updated existing row(s) for ' + orderNo + ' (' + status + ').',
          orderNo: orderNo,
          rowsUpdated: rows.length,
        })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    if (action === 'update_status') {
      return ContentService.createTextOutput(
        JSON.stringify({
          status: 'success',
          updated: false,
          message: 'Order ' + orderNo + ' was not yet in the sheet; sync the full order first.',
          orderNo: orderNo,
        })
      ).setMimeType(ContentService.MimeType.JSON);
    }

    // 4. Append new order rows
    var dateStr =
      data.dateReceived ||
      Utilities.formatDate(new Date(), 'Africa/Lagos', 'dd-MMM-yyyy');
    var customerName =
      (data.customer && data.customer.fullName) || data.customerName || 'Customer';
    var rawPhone = (data.customer && data.customer.phone) || data.phone || '';
    var phone = cleanPhoneFormat(rawPhone);

    var addressParts = [];
    if (data.customer && data.customer.address) addressParts.push(data.customer.address);
    if (data.customer && data.customer.city) addressParts.push(data.customer.city);
    if (data.customer && data.customer.state) addressParts.push(data.customer.state);
    var address =
      addressParts.length > 0
        ? addressParts.join(', ')
        : data.address || 'Lagos, Nigeria';

    var orderTotal = Number(data.total) || 0;
    var items = Array.isArray(data.items) && data.items.length > 0
      ? data.items
      : [
          {
            name: data.productName || 'The Weave',
            selectedSize: data.size || '38',
            selectedColour: data.colour || 'Black',
            quantity: Number(data.quantity) || 1,
            price: orderTotal || 20000,
          },
        ];

    var lastRow = ordersSheet.getLastRow();
    var nextRow = Math.max(lastRow + 1, 6);
    var rowsAdded = 0;

    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      var productName = item.name || 'The Weave';
      var rawSize = item.selectedSize || item.size || '38';
      var size = rawSize.toString().replace(/^EU\s*/i, '').trim();
      var colour = item.selectedColour || item.colour || 'Black';
      var qty = Number(item.quantity) || 1;
      var unitPrice =
        Number(item.price) ||
        (items.length > 0 ? Math.round(orderTotal / items.length) : 20000);
      var itemTotal = unitPrice * qty;
      var amountPaid = isPaid ? itemTotal : 0;

      var rowValues = [
        orderNo,
        dateStr,
        customerName,
        phone,
        address,
        productName,
        size,
        colour,
        qty,
        unitPrice,
        itemTotal,
        status,
        amountPaid,
        formattedPaymentStatus,
      ];

      ordersSheet
        .getRange(nextRow, 1, 1, rowValues.length)
        .setValues([rowValues]);
      nextRow++;
      rowsAdded++;
    }

    return ContentService.createTextOutput(
      JSON.stringify({
        status: 'success',
        updated: false,
        message: 'Order ' + orderNo + ' logged to Google Sheets (' + rowsAdded + ' row).',
        orderNo: orderNo,
        rowsAdded: rowsAdded,
        targetRow: nextRow - rowsAdded,
      })
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({
        status: 'error',
        message: err.toString(),
      })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

function cleanPhoneFormat(phoneStr) {
  if (!phoneStr) return '';
  var digits = phoneStr.replace(/[^0-9]/g, '');
  if (digits.startsWith('0')) {
    digits = '234' + digits.substring(1);
  } else if (!digits.startsWith('234') && digits.length === 10) {
    digits = '234' + digits;
  }
  if (digits.startsWith('234') && digits.length >= 13) {
    return '(+234)' + digits.substring(3);
  }
  return phoneStr;
}
