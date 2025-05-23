import { useCallback } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useExportStatus } from '../hooks/useExportStatus';
import { downloadFile } from '../../utils/fileDownload';

export const useExportManager = (ViewTransactionsAction, exportTransactionsAction) => {
    const { pollExportStatus, isPolling } = useExportStatus(exportTransactionsAction);

    const handleExport = useCallback(async (apiParams) => {
        if (!apiParams) {
            console.error('API parameters are missing');
            toast.error('Export parameters are missing. Please try again.');
            return Promise.reject(new Error('Missing parameters'));
        }

        return new Promise((resolve, reject) => {
            console.log('Starting export with params:', apiParams);
            
            ViewTransactionsAction(apiParams, (response, error) => {
                console.log('Initial export response:', response);
                console.log('Initial export error:', error);

                if (error) {
                    console.error('Error in initial export request:', error);
                    toast.error('Failed to process your export. Please try again.');
                    reject(error);
                    return;
                }

                if (!response) {
                    console.error('No response from initial export request');
                    toast.error('No response from server. Please try again.');
                    reject(new Error('No response from server'));
                    return;
                }

                if (response.export_status === "pending") {
                    console.log('Export is pending, starting polling...');
                    const toastId = toast.info('Your export is being processed. Please wait...', {
                        autoClose: false,
                        closeOnClick: false,
                        closeButton: true,
                        position: "top-right",
                        hideProgressBar: false,
                        progress: undefined,
                        theme: "colored"
                    });

                    pollExportStatus(response.export_id, (exportData) => {
                        console.log('Export completed, data:', exportData);
                        
                        if (!exportData?.download_url) {
                            console.error('Download URL is missing from export data');
                            toast.update(toastId, {
                                render: 'Export completed but download URL is missing. Please try again.',
                                type: "error",
                                autoClose: 3000,
                                closeButton: true,
                                position: "top-right",
                                hideProgressBar: false,
                                progress: undefined,
                                theme: "colored"
                            });
                            reject(new Error('Download URL missing'));
                            return;
                        }

                        if (downloadFile(exportData.download_url, exportData.file_name)) {
                            toast.update(toastId, {
                                render: 'Export completed and downloaded successfully!',
                                type: "success",
                                autoClose: 3000,
                                closeButton: true,
                                position: "top-right",
                                hideProgressBar: false,
                                progress: undefined,
                                theme: "colored"
                            });
                            resolve(exportData);
                        } else {
                            toast.update(toastId, {
                                render: 'Export completed but download failed. Please try downloading again.',
                                type: "warning",
                                autoClose: 3000,
                                closeButton: true,
                                position: "top-right",
                                hideProgressBar: false,
                                progress: undefined,
                                theme: "colored"
                            });
                            reject(new Error('Download failed'));
                        }
                    });
                } else if (response.export_status === "completed") {
                    console.log('Export is already completed, fetching data...');
                    exportTransactionsAction(response.export_id, (responseTransaction, err) => {
                        console.log('Completed export response:', responseTransaction);
                        console.log('Completed export error:', err);

                        if (err) {
                            console.error('Error fetching completed export:', err);
                            toast.error('Failed to get export data. Please try again.');
                            reject(err);
                            return;
                        }

                        if (!responseTransaction?.data) {
                            console.error('Invalid response format for completed export');
                            toast.error('Invalid response from server. Please try again.');
                            reject(new Error('Invalid response format'));
                            return;
                        }

                        if (!responseTransaction.data.download_url) {
                            console.error('Download URL is missing from completed export');
                            toast.error('Download URL is missing. Please try again.');
                            reject(new Error('Download URL missing'));
                            return;
                        }

                        if (downloadFile(responseTransaction.data.download_url, responseTransaction.data.file_name)) {
                            toast.success('Export downloaded successfully!');
                            resolve(responseTransaction.data);
                        } else {
                            toast.error('Failed to download export. Please try again.');
                            reject(new Error('Download failed'));
                        }
                    });
                } else {
                    console.error('Unexpected export status:', response.export_status);
                    toast.error('Failed to process your export. Please try again.');
                    reject(new Error('Unexpected export status'));
                }
            });
        });
    }, [ViewTransactionsAction, exportTransactionsAction, pollExportStatus]);

    return {
        handleExport,
        isPolling
    };
}; 