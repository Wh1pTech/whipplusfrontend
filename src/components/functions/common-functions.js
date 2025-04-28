import { printAirwayInvoiceAction, printOrderInvoiceAction, printOrderThermalInvoiceAction } from "../actions";

export const capitalizeFirstLetter = (val) => {
    return String(val).charAt(0).toUpperCase() + String(val).slice(1);
};

function printInvoice(invoice) {
    // Define your invoice HTML as a string
    var invoiceHtml = invoice;

    // Open a new window
    var printWindow = window.open('', '', 'width=1200,height=600');

    // Write the HTML content to the new window
    printWindow.document.write(invoiceHtml);

    // // Close the document to render the content
    printWindow.document.close();
    setTimeout(() => {
        // Call the print method
        printWindow.print();
    }, 500);
}
function printThermalInvoice(invoice) {
    // Define your invoice HTML as a string
    let cashDrawerCommand = `<div style="display: none;">\x1B\x70\x00\x19\xFA</div>`;
    var invoiceHtml = cashDrawerCommand + invoice;
    // Open a new window
    var printWindow = window.open('', '', 'width=58');

    // Write the HTML content to the new window
    printWindow.document.write(invoiceHtml);

    // // Close the document to render the content
    printWindow.document.close();
    setTimeout(() => {
        // Call the print method
        printWindow.print();
    }, 500);
}
export const printOrderInvoice = (orderId) => {
    const payload = {
        order_id: orderId || '',
    }
    printOrderInvoiceAction(payload, (response, error) => {
        if (response) {
            // dispatch(setActiveOrderData({}));
            // const button = document.getElementById('completedPaymentRef'); // Access the button by ID
            // if (button) {
            //     button.click(); // Trigger the click event
            // }
            printInvoice(response.invoice_html);
            } 
    })
}

export const thermalPrintInvoice = (orderId) => {
    const payload = {
        order_id: orderId || '',
    }
    printOrderThermalInvoiceAction(payload, (response, error) => {
        if (response) {
            printThermalInvoice(response.invoice_html);
        }
    })
}
export const airwayInvoicePrintInvoice = (orderId) => {
    const payload = {
        order_id: orderId || '',
    }
    printAirwayInvoiceAction(payload, (response, error) => {
        if (response) {
            printInvoice(response.airway_bill_html);
        }
    })
}