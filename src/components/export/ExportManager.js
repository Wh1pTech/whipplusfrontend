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
            return Promise.resolve({
                status: 'error',
                message: 'Export parameters are missing',
                data: null
            });
        }

        return new Promise((resolve, reject) => {
            try {
                console.log('Starting export with params:', apiParams);
                
                ViewTransactionsAction(apiParams, (response, error) => {
                    try {
                        console.log('Initial export response:', response);
                        console.log('Initial export error:', error);

                        if (error) {
                            console.error('Error in initial export request:', error);
                            toast.error('Failed to process your export. Please try again.');
                            resolve({
                                status: 'error',
                                message: 'Failed to process export request',
                                data: error
                            });
                            return;
                        }

                        if (!response) {
                            console.error('No response from initial export request');
                            toast.error('No response from server. Please try again.');
                            resolve({
                                status: 'error',
                                message: 'No response from server',
                                data: null
                            });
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
                                try {
                                    console.log('Export completed, data:', exportData);
                                    
                                    if (!exportData) {
                                        console.error('No export data received');
                                        toast.update(toastId, {
                                            render: 'Export completed but no data received. Please try again.',
                                            type: "error",
                                            autoClose: 3000,
                                            closeButton: true,
                                            position: "top-right",
                                            hideProgressBar: false,
                                            progress: undefined,
                                            theme: "colored"
                                        });
                                        resolve({
                                            status: 'error',
                                            message: 'No export data received',
                                            data: null
                                        });
                                        return;
                                    }

                                    // Check for alternative download URL locations in the response
                                    const downloadUrl = exportData.download_url || 
                                                      exportData.url || 
                                                      exportData.file_url ||
                                                      exportData.export_url;

                                    if (!downloadUrl) {
                                        console.error('Download URL is missing from export data. Response data:', exportData);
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
                                        resolve({
                                            status: 'warning',
                                            message: 'Export data is not ready for download',
                                            data: exportData
                                        });
                                        return;
                                    }

                                    const fileName = exportData.file_name || 
                                                   exportData.filename || 
                                                   'export.csv';

                                    if (downloadFile(downloadUrl, fileName)) {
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
                                        resolve({
                                            status: 'success',
                                            message: 'Export downloaded successfully',
                                            data: exportData
                                        });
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
                                        resolve({
                                            status: 'error',
                                            message: 'Download failed',
                                            data: exportData
                                        });
                                    }
                                } catch (pollError) {
                                    console.error('Error during export polling:', pollError);
                                    toast.update(toastId, {
                                        render: 'An error occurred while processing your export. Please try again.',
                                        type: "error",
                                        autoClose: 3000,
                                        closeButton: true,
                                        position: "top-right",
                                        hideProgressBar: false,
                                        progress: undefined,
                                        theme: "colored"
                                    });
                                    resolve({
                                        status: 'error',
                                        message: 'Error during export polling',
                                        data: pollError
                                    });
                                }
                            });
                        } else if (response.export_status === "completed") {
                            console.log('Export is already completed, fetching data...');
                            exportTransactionsAction(response.export_id, (responseTransaction, err) => {
                                try {
                                    console.log('Completed export response:', responseTransaction);
                                    console.log('Completed export error:', err);
                                    console.log('Response data structure:', JSON.stringify(responseTransaction?.data, null, 2));

                                    if (err) {
                                        console.error('Error fetching completed export:', err);
                                        toast.error('Failed to get export data. Please try again.');
                                        resolve({
                                            status: 'error',
                                            message: 'Failed to get export data',
                                            data: err
                                        });
                                        return;
                                    }

                                    if (!responseTransaction) {
                                        console.error('No response received for completed export');
                                        toast.error('No response received. Please try again.');
                                        resolve({
                                            status: 'error',
                                            message: 'No response received',
                                            data: null
                                        });
                                        return;
                                    }

                                    if (!responseTransaction.data) {
                                        console.error('Invalid response format for completed export');
                                        toast.error('Invalid response from server. Please try again.');
                                        resolve({
                                            status: 'error',
                                            message: 'Invalid response format',
                                            data: responseTransaction
                                        });
                                        return;
                                    }

                                    // Check for alternative download URL locations in the response
                                    const downloadUrl = responseTransaction.data.download_url || 
                                                      responseTransaction.data.url || 
                                                      responseTransaction.data.file_url ||
                                                      responseTransaction.data.export_url;

                                    if (!downloadUrl) {
                                        console.error('Download URL is missing from completed export. Response data:', responseTransaction.data);
                                        toast.error('Export data is not ready for download. Please try again in a few moments.');
                                        resolve({
                                            status: 'warning',
                                            message: 'Export data is not ready for download',
                                            data: responseTransaction.data
                                        });
                                        return;
                                    }

                                    const fileName = responseTransaction.data.file_name || 
                                                   responseTransaction.data.filename || 
                                                   'export.csv';

                                    if (downloadFile(downloadUrl, fileName)) {
                                        toast.success('Export downloaded successfully!');
                                        resolve({
                                            status: 'success',
                                            message: 'Export downloaded successfully',
                                            data: responseTransaction.data
                                        });
                                    } else {
                                        toast.error('Failed to download export. Please try again.');
                                        resolve({
                                            status: 'error',
                                            message: 'Download failed',
                                            data: responseTransaction.data
                                        });
                                    }
                                } catch (exportError) {
                                    console.error('Error processing completed export:', exportError);
                                    toast.error('An error occurred while processing your export. Please try again.');
                                    resolve({
                                        status: 'error',
                                        message: 'Error processing completed export',
                                        data: exportError
                                    });
                                }
                            });
                        } else {
                            console.error('Unexpected export status:', response.export_status);
                            toast.error('Failed to process your export. Please try again.');
                            resolve({
                                status: 'error',
                                message: 'Unexpected export status',
                                data: response
                            });
                        }
                    } catch (callbackError) {
                        console.error('Error in ViewTransactionsAction callback:', callbackError);
                        toast.error('An unexpected error occurred. Please try again.');
                        resolve({
                            status: 'error',
                            message: 'Error in export callback',
                            data: callbackError
                        });
                    }
                });
            } catch (error) {
                console.error('Error in handleExport:', error);
                toast.error('An unexpected error occurred. Please try again.');
                resolve({
                    status: 'error',
                    message: 'Error in handleExport',
                    data: error
                });
            }
        });
    }, [ViewTransactionsAction, exportTransactionsAction, pollExportStatus]);

    return {
        handleExport,
        isPolling
    };
}; 