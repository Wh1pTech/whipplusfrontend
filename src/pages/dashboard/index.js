import React, { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import PortSelectionModal from '@/components/modals/PortSelectionModal'
import { getSelectedPort, selectECRPort } from '@/components/actions/ECRActions'

const Dashboard = () => {
    const [showPortModal, setShowPortModal] = useState(false)
    const [checkingPort, setCheckingPort] = useState(true)
    const [selectedPort, setSelectedPort] = useState(null)

    useEffect(() => {
        checkSelectedPort()
    }, [])

    const checkSelectedPort = () => {
        setCheckingPort(true)
        getSelectedPort((response, error) => {
            if (error) {
                // API error - show toast and allow user to select port manually
                toast.error(error.message || 'Failed to connect to ECR API. Please select a port manually.')
                setShowPortModal(true)
                setCheckingPort(false)
                return
            }
            
            if (response && response.selected_port && response.is_configured) {
                // Port is already selected, test it
                testPort(response.selected_port)
            } else {
                // No port selected, show modal to select one
                setShowPortModal(true)
                setCheckingPort(false)
            }
        })
    }

    const testPort = (port) => {
        selectECRPort({ port: port }, (response, error) => {
            if (response && response.status === 'success') {
                setSelectedPort(port)
                toast.success(`Port ${port} is configured and working`)
            } else {
                // Port test failed, show modal to select a new one
                toast.error(error?.message || 'Port test failed. Please select a new port.')
                setShowPortModal(true)
            }
            setCheckingPort(false)
        })
    }

    const handlePortSelected = (port) => {
        setSelectedPort(port)
        setShowPortModal(false)
    }

    return (
        <div className=''>
            <h1>Dashboard</h1>
            <br />
            {checkingPort ? (
                <div className="d-flex align-items-center gap-2">
                    <div className="spinner-border spinner-border-sm text-primary" role="status">
                        <span className="visually-hidden">Checking port...</span>
                    </div>
                    <span>Checking terminal port configuration...</span>
                </div>
            ) : (
                <div>
                    {selectedPort ? (
                        <div className="alert alert-success">
                            <strong>Terminal Port Configured:</strong> {selectedPort}
                        </div>
                    ) : (
                        <div className="alert alert-warning">
                            <strong>No Terminal Port Selected</strong>
                            <br />
                            <button
                                className="btn btn-sm btn-primary mt-2"
                                onClick={() => setShowPortModal(true)}
                            >
                                Select Port
                            </button>
                        </div>
                    )}
                </div>
            )}

            <PortSelectionModal
                show={showPortModal}
                onClose={() => setShowPortModal(false)}
                onPortSelected={handlePortSelected}
            />
        </div>
    )
}

export default Dashboard