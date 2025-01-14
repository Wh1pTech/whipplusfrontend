import React, { useRef } from 'react';
import { useReactToPrint } from 'react-to-print';

const PrintPreview = ({ data }) => {
    const printRef = useRef();

    const handlePrint = useReactToPrint({
        content: () => printRef.current,
    });

    return (
        <div>
            <div ref={printRef} style={{ padding: '20px', background: '#fff', border: '1px solid #ddd' }}>
                <h3>Print Preview</h3>
                <p>{data}</p>
            </div>
            <button onClick={handlePrint}>Print Preview</button>
        </div>
    );
};

export default PrintPreview;