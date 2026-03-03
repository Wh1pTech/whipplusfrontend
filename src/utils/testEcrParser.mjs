
import { parseEcrResponse, FIELD_MAP } from './ecrParser.js';

// Helper to create BCD length
function bcdLength(n) {
    const high = Math.floor(n / 100);
    const low = n % 100;
    // This is simple BCD for 2 bytes:
    // Python: ((n // 1000) << 4) | ((n // 100) % 10), (((n // 10) % 10) << 4) | (n % 10)
    // Wait, the python implementation is weird. 
    // ((n // 1000) << 4) | ((n // 100) % 10) -> First byte
    // (((n // 10) % 10) << 4) | (n % 10) -> Second byte
    // field length 20 -> 0020.
    // 0020 decimal is 20.
    // 0 * 1000 + 0 * 100...

    // Let's just manually construct the hex string based on how the parser reads it.
    // Parser: const lenHex = Array.from(lenBytes).map(b => b.toString(16).padStart(2, '0')).join('');
    //         length = parseInt(lenHex, 10);
    // So if I want length 20, I need hex string "0020". Bytes: 0x00, 0x20.
    // If I want length 12, hex "0012". Bytes: 0x00, 0x12.

    // So basically, the "BCD" here is just the decimal number written as hex digits.
    // 20 -> "20" -> 0x20.
    // 100 -> "0100" -> 0x01, 0x00.

    const s = n.toString().padStart(4, '0');
    const b1 = parseInt(s.substring(0, 2), 16);
    const b2 = parseInt(s.substring(2, 4), 16);
    return [b1, b2];
}

function createField(code, value) {
    const codeBytes = [code.charCodeAt(0), code.charCodeAt(1)];
    const valBytes = [];
    for (let i = 0; i < value.length; i++) {
        valBytes.push(value.charCodeAt(i));
    }
    const len = valBytes.length;
    const lenBytes = bcdLength(len);
    const sep = 0x1C;

    return [...codeBytes, ...lenBytes, ...valBytes, sep];
}

function toHexString(bytes) {
    return bytes.map(b => b.toString(16).padStart(2, '0').toUpperCase()).join('');
}

const fields = [
    { code: '00', value: '12345678901234567890', key: 'pay_account_id' },
    { code: '01', value: 'APPR01', key: 'approval_code' },
    { code: '02', value: 'APPROVED', key: 'response_text' },
    { code: '03', value: '231027', key: 'transaction_date' },
    { code: '04', value: '103000', key: 'transaction_time' },
    { code: '06', value: 'RREF12345678', key: 'retrieval_reference_no' },
    { code: '16', value: '88888888', key: 'terminal_id' },
    { code: '29', value: 'ENC123456', key: 'encrypted_pan' },
    { code: '30', value: '123456******7890', key: 'masked_pan' },
    { code: '38', value: '000000005000', key: 'account_balance', decimal: '50' },
    { code: '39', value: '00', key: 'transaction_status' },
    { code: '40', value: '000000001000', key: 'amount', decimal: '10' },
    { code: '42', value: '000000000000', key: 'cashback_amount', decimal: '0' },
    { code: '43', value: '000000000500', key: 'redemption_amount', decimal: '5' },
    { code: '45', value: '000000000500', key: 'net_sale_amount', decimal: '5' },
    { code: '50', value: '000001', key: 'batch_no' },
    { code: '52', value: '1', key: 'force_settlement_flag' },
    { code: '61', value: 'Welcome', key: 'screen_text' },
    { code: '62', value: '030', key: 'screen_timeout' },
    { code: '66', value: 'TXN1001', key: 'transaction_id' },
    { code: '67', value: 'INV1234567890123456789012', key: 'extended_invoice_no' },
    { code: '80', value: '000000002000', key: 'sales_total', decimal: '20' },
    { code: '81', value: '000000000000', key: 'offline_sales_total', decimal: '0' },
    { code: '82', value: '000000000000', key: 'void_sales_total', decimal: '0' },
    { code: '83', value: '000000000000', key: 'cashback_total', decimal: '0' },
    { code: '84', value: '000000000000', key: 'void_cashback_total', decimal: '0' },
    { code: '85', value: '000000000000', key: 'refund_total', decimal: '0' },
    { code: '86', value: '000000000000', key: 'void_refund_total', decimal: '0' },
    { code: '87', value: '000000000005', key: 'batch_transaction_count' },
    { code: 'A1', value: '900101145678', key: 'malaysian_nric' },
    { code: 'A2', value: 'John Doe bin Abdullah', key: 'name_as_per_ic' },
    { code: 'AA', value: 'ISO Msg Data', key: 'iso_message' },
    { code: 'D6', value: '1', key: 'contact_type' },
    { code: 'D7', value: '0123456789', key: 'phone' },
    { code: 'D8', value: 'john.doe@example.com', key: 'email' },
    { code: 'D9', value: 'SALES', key: 'transaction_label' },
    { code: 'DA', value: '01', key: 'host_count' },
    { code: 'ET', value: '12', key: 'epp_tenure' },
    { code: 'FF', value: 'SN12345678901234', key: 'serial_number' },
    { code: 'S1', value: '99', key: 'settlement_seq_no' },
    { code: 'M1', value: '01', key: 'merchant_index' },
    { code: 'T1', value: 'TRACK1DATA', key: 'track_1_data' },
    { code: 'T2', value: 'TRACK2DATA', key: 'track_2_data' },
    { code: 'T3', value: 'TRACK3DATA', key: 'track_3_data' },
    { code: 'W1', value: '02', key: 'wallet_product_id' },
    { code: 'W2', value: '1', key: 'qr_type' },
    { code: 'N1', value: 'MID12345678', key: 'merchant_id' },
    { code: 'N2', value: 'Cashier001', key: 'cashier_id_n2' },
    { code: 'N3', value: 'Outlet Store 1', key: 'outlet_name' },
    { code: 'N4', value: 'OID12345678', key: 'outlet_id' },
    { code: 'N5', value: 'BILL1234', key: 'bill_number' },
    { code: 'N6', value: 'BIZMSGID1234567890', key: 'biz_msg_id' },
    { code: 'N7', value: 'TRF12345678901234567890', key: 'transaction_ref_no' },
    { code: 'N8', value: 'TID12345678', key: 'terminal_id_n8' },
    { code: 'N9', value: 'QRID12345678901234567', key: 'qr_id' },
];

let allBytes = [0x1C]; // Add initial Separator because parser skips until first FS
fields.forEach(f => {
    allBytes = allBytes.concat(createField(f.code, f.value));
});

const hexString = toHexString(allBytes);
console.log("Generated Hex:", hexString);

const result = parseEcrResponse(hexString);
console.log("Parsed Result:", JSON.stringify(result, null, 2));

let failed = false;
fields.forEach(f => {
    if (result[f.key] !== f.value) {
        console.error(`FAILED: ${f.key} expected '${f.value}', got '${result[f.key]}'`);
        failed = true;
    }
    if (f.decimal) {
        const decimalKey = f.key === 'amount' ? 'amount_decimal' :
            f.key === 'cashback_amount' ? 'cashback_decimal' :
                f.key === 'account_balance' ? 'account_balance_decimal' :
                    f.key + '_decimal';

        if (result[decimalKey] !== f.decimal && parseFloat(result[decimalKey]) !== parseFloat(f.decimal)) {
            console.error(`FAILED DECIMAL: ${decimalKey} expected '${f.decimal}', got '${result[decimalKey]}'`);
            failed = true;
        }
    }
});

if (failed) {
    console.log("Tests FAILED");
    process.exit(1);
} else {
    console.log("Tests PASSED");
}
