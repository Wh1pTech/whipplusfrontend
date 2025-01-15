import React, { useEffect, useState } from 'react'
import { Printer, Text, render, Cut, QRCode, Barcode } from 'react-thermal-printer';


const PricingDetail = () => {


    async function thermalprint() {

        try {
            let data = await render(
                <Printer type="epson">
                    <Text>Hello World</Text>
                </Printer>
            );
            console.log("****enter");

            if (!(data instanceof Uint8Array)) {
                const encoder = new TextEncoder();
                data = encoder.encode(data); // Ensure data is in Uint8Array format if not already
            }

            const port = await window.navigator.serial.requestPort();
            console.log("****port", port);

            await port.open({ baudRate: 9600 });

            const writer = port.writable?.getWriter();
            if (!writer) {
                throw new Error("Failed to get writer.");
            }

            console.log("****writer", writer);

            if (writer != null) {

                const writeSuccess = await writer.write(data);
                if (!writeSuccess) {
                    console.log("Stream backpressure. Retrying...");
                    await writer.ready;  // Wait for the stream to be ready
                    await writer.write(data);
                }
                writer.releaseLock();
                await port.close();
                console.log("Data written and port closed successfully.");
            }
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