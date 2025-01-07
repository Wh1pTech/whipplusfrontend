import React,{ useEffect,useState } from 'react'
import { render,Printer,Text } from 'react-thermal-printer';

const PricingDetail=() => {
    async function initJPPrinter() {

        const data=await render(
            <Printer type="epson">
                <Text>Hello World</Text>
            </Printer>
        );
       console.log("****enter");
        const port=await window.navigator.serial.requestPort();
        console.log("****port",port);
        await port.open({ baudRate: 9600 });

        const writer=port.writable?.getWriter();
        console.log("****writer",writer);    
        if (writer!=null) {
            await writer.write(data);
            writer.releaseLock();
        }
    }
    useEffect(() => {
        // initJPPrinter();
    },[]);
    return (
        <div className='mt-4 text-center'>
            <h1 >Pricing</h1>
            <br />
            <div >Coming soon...</div>

        </div>
    )
}

export default PricingDetail;