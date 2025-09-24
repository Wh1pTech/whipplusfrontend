import React from 'react';

const StatsCard = ({ title, amount }) => {
    // Function to format number with commas and decimal places
    const formatAmount = (value) => {
        const num = parseFloat(value) || 0;
        return num.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    };

    return (
        <div className="card border-0 bg-body-secondary shadow-sm h-100">
            <div className="card-body p-4">
                <div className="d-flex align-items-center">
                    <div className='rounded-circle d-flex justify-content-center align-items-center  me-3 bg-white'
                        style={{ width: "45px", height: '45px' }}>
                        <svg fill="#E1516B" width={20} height={20} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" enable-background="new 0 0 24 24" stroke="#E1516B"><g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"><path d="M6,13H2c-0.6,0-1,0.4-1,1c0,0,0,0,0,0v8c0,0.6,0.4,1,1,1c0,0,0,0,0,0h4c0.6,0,1-0.4,1-1c0,0,0,0,0,0v-8C7,13.4,6.6,13,6,13C6,13,6,13,6,13z M22,9h-4c-0.6,0-1,0.4-1,1c0,0,0,0,0,0v12c0,0.6,0.4,1,1,1c0,0,0,0,0,0h4c0.6,0,1-0.4,1-1c0,0,0,0,0,0V10C23,9.4,22.6,9,22,9C22,9,22,9,22,9z M14,1h-4C9.4,1,9,1.4,9,2c0,0,0,0,0,0v20c0,0.6,0.4,1,1,1c0,0,0,0,0,0h4c0.6,0,1-0.4,1-1c0,0,0,0,0,0V2C15,1.4,14.6,1,14,1C14,1,14,1,14,1z"></path></g></svg>
                    </div>
                    <div>
                        <p className="text-secondary mb-0">{title}</p>
                        <p className="mb-0 fw-bold">RM {formatAmount(amount)}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default StatsCard