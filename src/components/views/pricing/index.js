import React, { useEffect, useState } from 'react'
import escpos from 'escpos';
import { promisify } from 'util';
import PrintPreview from './PrintPreview';

const PricingDetail = () => {
    const [data, setData] = useState('Hello, Thermal Printer!');

    const printToThermalPrinter = async (data) => {
        try {
            const device = new escpos.USB(); // Replace with escpos.Network or escpos.Serial for network/serial printers
            const printer = new escpos.Printer(device);

            device.open(async () => {
                printer
                    .font('a')
                    .align('ct')
                    .style('b')
                    .size(1, 1)
                    .text(data)
                    .cut()
                    .close();
            });
        } catch (error) {
            console.error('Error printing to thermal printer:', error);
        }
    };
    const handlePrintToThermal = () => {
        printToThermalPrinter(data);
    };
    return (
        <div className='mt-4 text-center'>
            <h1 >Pricing</h1>
            <br />
            <div >Coming soon...</div>
            <div style={{ padding: '20px' }}>
                <h1>Thermal Printer Example</h1>
                <textarea
                    rows="4"
                    cols="50"
                    value={data}
                    onChange={(e) => setData(e.target.value)}
                    placeholder="Enter text to print"
                />
                <br />
                <button onClick={handlePrintToThermal} style={{ margin: '10px' }}>
                    Print to Thermal Printer
                </button>
                <PrintPreview data={data} />
            </div>
        </div>
    )
}

export default PricingDetail;