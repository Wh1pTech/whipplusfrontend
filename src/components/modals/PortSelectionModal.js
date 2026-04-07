import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { listECRPorts, selectECRPort } from '@/components/actions/ECRActions';

const PortSelectionModal = ({ show, onClose, onPortSelected }) => {
    const [ports, setPorts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedPort, setSelectedPort] = useState(null);
    const [testing, setTesting] = useState(false);
    const [err, setErr] = useState(null);

    // Fetch available ports when modal opens
    useEffect(() => {
        if (show) {
            fetchAvailablePorts();
        } else {
            // Reset state when modal closes
            setPorts([]);
            setSelectedPort(null);
            setTesting(false);
            setErr(null);
        }
    }, [show]);

    const fetchAvailablePorts = () => {
        setLoading(true);
        setErr(null);
        listECRPorts((response, error) => {
            if (response && response.status === 'success' && response.ports) {
                setPorts(response.ports);
                if (response.ports.length === 0) {
                    toast.warning('No terminal ports available');
                }
            } else {
                setErr(error?.message || 'Failed to fetch available ports');
                // toast.error(error?.message || 'Failed to fetch available ports');
            }
            setLoading(false);
        });
    };

    const handleSelectPort = () => {
        if (!selectedPort) {
            toast.warning('Please select a port');
            return;
        }
        setErr(null);

        setTesting(true);
        selectECRPort({ port: selectedPort }, (response, error) => {
            if (response && response.status === 'success') {
                toast.success(`Port ${selectedPort} selected and tested successfully`);
                if (onPortSelected) {
                    onPortSelected(selectedPort);
                }
                onClose();
            } else {
                setErr(error?.message || 'Failed to select port');
                // toast.error(error?.message || 'Failed to select port');
            }
            setTesting(false);
        });
    };

    if (!show) return null;

    return (
        <>
            {/* Modal Backdrop */}
            <div
                className="modal-backdrop fade show"
                style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100vw',
                    height: '100vh',
                    zIndex: 10000000
                }}
            ></div>

            {/* Modal */}
            <div
                className="modal fade show"
                style={{
                    display: 'block',
                    zIndex: 10000001
                }}
                tabIndex="-1"
                onClick={(e) => {
                    if (e.target === e.currentTarget) {
                        onClose();
                    }
                }}
            >
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h5 className="modal-title">Select Terminal Port</h5>
                            <button
                                type="button"
                                className="btn-close"
                                onClick={onClose}
                                aria-label="Close"
                                disabled={testing}
                            ></button>
                        </div>
                        <div className="modal-body">
                            {err && <div className="alert alert-danger">{err}</div>}
                            {loading ? (
                                <div className="text-center p-4">
                                    <div className="spinner-border text-primary" role="status">
                                        <span className="visually-hidden">Loading ports...</span>
                                    </div>
                                    <p className="mt-3 text-muted">Loading available ports...</p>
                                </div>
                            ) : ports.length === 0 ? (
                                <div className="text-center p-4">
                                    <p className="text-muted">No terminal ports available.</p>
                                    <button
                                        className="btn btn-sm btn-outline-primary mt-2"
                                        onClick={fetchAvailablePorts}
                                    >
                                        Refresh
                                    </button>
                                </div>
                            ) : (
                                <div className="p-3">
                                    <p className="mb-3">Please select a terminal port:</p>
                                    <div className="list-group">
                                        {ports.map((port, index) => (
                                            <button
                                                key={index}
                                                type="button"
                                                className={`list-group-item list-group-item-action ${selectedPort === port.device ? 'active' : ''
                                                    }`}
                                                onClick={() => setSelectedPort(port.device)}
                                                disabled={testing}
                                            >
                                                <div>
                                                    <strong>{port.device}</strong>
                                                    {port.description && (
                                                        <div className="small text-muted">
                                                            {port.description}
                                                        </div>
                                                    )}
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                        <div className="modal-footer">
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={onClose}
                                disabled={testing}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                className="btn btn-primary"
                                onClick={handleSelectPort}
                                disabled={!selectedPort || testing || loading}
                            >
                                {testing ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                        Testing...
                                    </>
                                ) : (
                                    'Select & Test'
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default PortSelectionModal;
