import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { ViewBranchReportByDate } from '@/components/actions';
import moment from 'moment';
import { useReactToPrint } from 'react-to-print';
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

const BranchReportDetails = () => {
    const router = useRouter();
    const { id } = router.query;
    const [reportData, setReportData] = useState([]);
    const [loading, setLoading] = useState(true);
    const contentRef = useRef(null);

    const loadBranchReport = (date) => {
        setLoading(true);
        const payload = {   
            date: date
        };
        
        ViewBranchReportByDate(payload, (response, error) => {
            if (response && response.data) {
                setReportData(response.data);
            } else {
                console.error('Error loading branch report:', error);
                setReportData([]);
            }
            setLoading(false);
        });
    };

    useEffect(() => {
        if (id) {
            loadBranchReport(id);
        }
    }, [id]);

    const printContent = useReactToPrint({
        contentRef: contentRef,
        documentTitle: 'Branch Report Details',
        onBeforeGetContent: () => {
            // Add print-specific styles before printing
            const style = document.createElement('style');
            style.innerHTML = `
                @media print {
                    .print-table {
                        width: 100% !important;
                        border-collapse: collapse !important;
                    }
                    .print-table th,
                    .print-table td {
                        border: 1px solid #000 !important;
                        padding: 8px !important;
                        text-align: left !important;
                        font-size: 12px !important;
                    }
                    .print-table th {
                        background-color: #f8f9fa !important;
                        -webkit-print-color-adjust: exact !important;
                    }
                    .print-header {
                        margin-bottom: 20px !important;
                    }
                    .print-header h2 {
                        font-size: 18px !important;
                        margin: 0 !important;
                    }
                    .no-print {
                        display: none !important;
                    }
                }
            `;
            document.head.appendChild(style);
        },
        onAfterPrint: () => {
            // Remove print-specific styles after printing
            const style = document.querySelector('style');
            if (style) {
                style.remove();
            }
        }
    });

    const handleDownloadPDF = async () => {
        const content = contentRef.current;
        const canvas = await html2canvas(content, { 
            scale: 2,
            useCORS: true,
            logging: false
        });
        const imgData = canvas.toDataURL("image/png");

        const pdf = new jsPDF("l", "mm", "a4");
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

        pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
        pdf.save(`${id}_Branch_Report.pdf`);
    };

    return (
        <div className="mx-3 mt-4">
            <div className='d-flex flex-row justify-content-between no-print'>
                <div className="d-flex align-items-center mb-4">
                    <button
                        className="btn btn-danger me-2"
                        onClick={() => router.back()}>
                        <i className="bi bi-arrow-left mx-1"></i>Back
                    </button>
                    
                </div>
                <div>
                    <button className='btn btn-danger me-2' disabled={loading} onClick={() => printContent()}>
                        <i className="bi bi-printer mx-1"></i>Print
                    </button>
                    <button className='btn btn-danger me-2' disabled={loading} onClick={handleDownloadPDF}>
                        <i className="bi bi-download mx-1"></i>Download
                    </button>
                </div>
            </div>
            <div className='container py-3' ref={contentRef}>
                {loading ? (
                    <div className="text-center">
                        <div className="spinner-border text-primary" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div>
                    </div>
                ) : reportData.length > 0 ? (
                    <div>
                        <div className="print-header">
                            <h2>Branch Report Details</h2>
                            <p>Date: {moment(reportData[0].date).format('DD-MM-YYYY')}</p>
                        </div>
                        <div className="table-responsive">
                            <table className="table table-bordered print-table">
                                <thead>
                                    <tr>
                                        <th style={{ width: '20%' }}>Branch Name</th>
                                        <th style={{ width: '20%' }}>Sign In</th>
                                        <th style={{ width: '20%' }}>Sign Out</th>
                                        <th style={{ width: '40%' }}>Total Working Time</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {reportData.map((report, index) => (
                                        <tr key={index}>
                                            <td>{report.branch_name}</td>
                                            <td>{report.first_signin}</td>
                                            <td>{report.last_signout}</td>
                                            <td>{report.total_working_time}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ) : (
                    <div className="text-center">
                        <p className="text-danger">No data available for this date</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default BranchReportDetails;