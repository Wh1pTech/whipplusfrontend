import { useState, useCallback } from 'react';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const EXPORT_TIMEOUT = 300000; // 5 minutes
const POLLING_INTERVAL = 5000; // 5 seconds

export const useExportStatus = (exportTransactionsAction) => {
    const [isPolling, setIsPolling] = useState(false);

    const pollExportStatus = useCallback(async (exportId, onSuccess) => {
        if (!exportId) {
            console.error('Export ID is missing');
            toast.error('Export ID is missing. Please try again.');
            return;
        }

        setIsPolling(true);
        let timeoutId;

        try {
            const timeoutPromise = new Promise((_, reject) => {
                timeoutId = setTimeout(() => {
                    reject(new Error('Export timeout after 5 minutes'));
                }, EXPORT_TIMEOUT);
            });

            const checkStatus = async () => {
                await new Promise(resolve => setTimeout(resolve, POLLING_INTERVAL));
                
                return new Promise((resolve) => {
                    exportTransactionsAction(exportId, (responseTransaction, err) => {
                        console.log('Export status check response:', responseTransaction);
                        console.log('Export status check error:', err);

                        if (err) {
                            console.error('Error in export status check:', err);
                            clearTimeout(timeoutId);
                            toast.error('Error checking export status. Please try again.');
                            resolve(true);
                            return;
                        }

                        if (!responseTransaction) {
                            console.error('No response from export status check');
                            clearTimeout(timeoutId);
                            toast.error('No response from server. Please try again.');
                            resolve(true);
                            return;
                        }

                        if (responseTransaction?.data) {
                            if (responseTransaction.data.status === "completed") {
                                clearTimeout(timeoutId);
                                onSuccess(responseTransaction.data);
                                resolve(true);
                            } else if (responseTransaction.data.status === "failed") {
                                clearTimeout(timeoutId);
                                const errorMessage = responseTransaction.data.error_message || 'Failed to process your export. Please try again.';
                                console.error('Export failed:', errorMessage);
                                toast.error(errorMessage);
                                resolve(true);
                            } else {
                                console.log('Export status:', responseTransaction.data.status);
                                resolve(false);
                            }
                        } else {
                            console.error('Invalid response format:', responseTransaction);
                            clearTimeout(timeoutId);
                            toast.error('Invalid response from server. Please try again.');
                            resolve(true);
                        }
                    });
                });
            };

            while (true) {
                const shouldStop = await Promise.race([
                    checkStatus(),
                    timeoutPromise
                ]);
                
                if (shouldStop) {
                    break;
                }
            }

        } catch (error) {
            clearTimeout(timeoutId);
            console.error('Error in export polling:', error);
            toast.error(error.message === 'Export timeout after 5 minutes' 
                ? 'Export timed out after 5 minutes. Please try again.'
                : 'An error occurred while checking export status. Please try again.');
        } finally {
            setIsPolling(false);
        }
    }, [exportTransactionsAction]);

    return {
        pollExportStatus,
        isPolling
    };
}; 