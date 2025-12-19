'use client';

import { useMemo } from 'react';
import DateRangePicker from 'rsuite/DateRangePicker';
import Select from 'react-select';
import FilterItem from './FilterItem';

/**
 * SalesReportHeader Component
 * Reusable header component for sales reports with time, date, and partner type filters
 * Used in Reports and other views that need sales summary filtering
 */
export default function SalesReportHeader({ 
    user, 
    tableState, 
    setTableState, 
    loadTransactions, 
    setTimeFilter, 
    setDateFilter, 
    partnerTypeOptions, 
    selectedPartnerType, 
    handlePartnerTypeChange 
}) {

    // --- 1. Defaults (Stable values) ---
    const defaultTimeRange = useMemo(() => [
        new Date(new Date().setHours(7, 0, 0, 0)),
        new Date(new Date().setHours(22, 0, 0, 0))
    ], []);

    const defaultDateRange = useMemo(() => [
        new Date(new Date().setHours(0, 0, 0, 0)),
        new Date(new Date().setHours(23, 59, 59, 999))
    ], []);

    // --- 2. Logic Extraction (Handlers) ---

    const handleTimeChange = (value) => {
        if (!value) {
            setTimeFilter(null);
            const newState = { ...tableState };
            delete newState?.start_time;
            delete newState?.end_time;
            
            setTableState(newState);
            loadTransactions(newState);
            return;
        }

        // Helper to format HH:mm:ss
        const format = (d) => d.toTimeString().split(' ')[0]; // Native JS way to get HH:mm:ss

        setTimeFilter([format(value[0]), format(value[1])]);
    };

    const handleDateChange = (value) => {
        if (!value) {
            setDateFilter(null);
            const newState = { ...tableState };
            delete newState?.start_date;
            delete newState?.end_date;
            
            setTableState(newState);
            loadTransactions(newState);
            return;
        }

        setDateFilter([new Date(value[0]), new Date(value[1])]);
    };

    // --- 3. Compute Partner Options ---
    const isRestrictedUser = user?.parent_branch_id && user?.branch_id !== user?.parent_branch_id;
    
    const availablePartnerOptions = isRestrictedUser
        ? partnerTypeOptions.filter(item => item.value === user?.branch?.partner_type)
        : partnerTypeOptions;

    // --- 4. The Clean UI ---
    return (
        <div className="d-flex flex-wrap justify-content-between align-items-center my-3 gap-3">
            
            {/* Title Section */}
            <div className="d-flex gap-3 align-items-center">
                <h2 className="fs-22 fw-bold mb-0">Report</h2>
                <div className="vr" style={{ height: '20px' }}></div> {/* Vertical Divider */}
                <span className="fs-16 fw-semibold text-secondary">Sales: Summary</span>
            </div>

            {/* Filters Section */}
            <div className="d-flex flex-wrap gap-3 align-items-center">
                
                <FilterItem label="Time:">
                    <DateRangePicker
                        ranges={["Today"]}
                        id="time-filter"
                        format="HH:mm:ss"
                        showMeridian
                        defaultValue={defaultTimeRange}
                        onChange={handleTimeChange}
                    />
                </FilterItem>

                <FilterItem label="Date:">
                    <DateRangePicker
                        placement="autoVerticalEnd"
                        defaultValue={defaultDateRange}
                        onChange={handleDateChange}
                    />
                </FilterItem>

                <FilterItem label="Partner Type:">
                    <Select
                        options={availablePartnerOptions}
                        value={availablePartnerOptions.find(item => item.value === selectedPartnerType)}
                        onChange={handlePartnerTypeChange}
                        styles={{ container: (base) => ({ ...base, minWidth: '200px' }) }}
                    />
                </FilterItem>

            </div>
        </div>
    );
}
