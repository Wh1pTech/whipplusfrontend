import React, { useEffect, useState } from 'react'
import { Printer, Text, render, Cut, QRCode, Barcode } from 'react-thermal-printer';


const PricingDetail = () => {


    async function thermalprint() {
        try {
            let data = "\x1B\x40";
            console.log("****enter");

            // Ensure that the Web Serial API is supported
            if (!window?.navigator?.serial) {
                throw new Error("Web Serial API is not supported by this browser.");
            }
            // Request the port and open the connection
            const port = await window.navigator.serial.requestPort();
            await port.open({ baudRate: 9600 });
            console.log("****port", port);
            const writer = port.writable?.getWriter();
            if (!writer) {
                throw new Error("Failed to get writer.");
            }



            // Ensure writer is ready to write
            await writer.ready; // Wait for the writer to be ready
            console.log("****writer ready", writer);
            // Encoding the data to be written to the printer
            const encoder = new TextEncoder();
            const encodedData = encoder.encode(data);

            // Write the data to the writer
            await writer.write(encodedData);
            console.log("****writer write", writer);
            // Release the lock and close the port after writing is completed
            let resetCommand = "\x1B\x64\x03"; // Example feed command: ESC d 3 (feed 3 lines)
            await writer.write(new TextEncoder().encode(resetCommand));
            console.log("Feed command sent");
            writer.releaseLock();
            await port.close();

            console.log("Data written and port closed successfully.");
        } catch (error) {
            console.error("Error during serial communication:", error);
        }
    }




    return (
        <div className='mt-4 text-center'>
            <h1 >Pricing</h1>
            <br />
            <div >Coming soon...</div>
            <button className='btn btn-primary' onClick={() => thermalprint()}>Print</button>
        </div>
    )
}

export default PricingDetail;