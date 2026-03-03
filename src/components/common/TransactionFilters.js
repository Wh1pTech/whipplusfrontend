import DateRangePicker from 'rsuite/DateRangePicker';
import Select from 'react-select';
import FilterItem from './FilterItem';
import { formatTime } from './filterUtils';

/**
 * TransactionFilters Component
 * Reusable component for date, time, and partner type filters
 * Used in Transactions and Reports views
 */
export default function TransactionFilters({ 
    user, 
    tableState, 
    setTableState, 
    loadTransactions, 
    dateFilter, 
    setDateFilter, 
    setTimeFilter,
    partnerTypeOptions, 
    selectedPartnerType, 
    handlePartnerTypeChange,
    customStyles
}) {
    // --- 1. Extract Handlers to keep JSX clean ---

    const handleTimeChange = (dates) => {
        if (dates === null) {
            setTimeFilter(null);
            
            // Clean up table state
            const newState = { ...tableState };
            delete newState.start_time;
            delete newState.end_time;
            
            setTableState(newState);
            loadTransactions(newState);
            return;
        }

        const start = formatTime(dates[0]);
        const end = formatTime(dates[1]);
        setTimeFilter([start, end]);
    };

    const handleDateChange = (dates) => {
        if (dates === null) {
            setDateFilter(null);

            const newState = { ...tableState };
            delete newState.start_date;
            delete newState.end_date;
            
            setTableState(newState);
            loadTransactions(newState);
            return;
        }

        // Create new Date objects to ensure immutability
        setDateFilter([new Date(dates[0]), new Date(dates[1])]);
    };

    // --- 2. Compute Options Logic ---
    
    // Check if user is a sub-branch/restricted user
    const isRestrictedBranch = user?.parent_branch_id && user?.branch_id !== user?.parent_branch_id;
    
    const availablePartnerOptions = isRestrictedBranch 
        ? partnerTypeOptions.filter(item => item.value === user?.branch?.partner_type) 
        : partnerTypeOptions;

    // --- 3. Clean JSX ---
    return (
        <div className="mb-4 d-flex gap-3 align-items-center flex-wrap">
            
            {/* Time Filter */}
            <FilterItem label="Time:">
                <DateRangePicker
                    ranges={["Today"]}
                    format="HH:mm:ss"
                    onChange={handleTimeChange}
                />
            </FilterItem>

            {/* Date Filter */}
            <FilterItem label="Date:">
                <DateRangePicker
                    value={dateFilter}
                    onChange={handleDateChange}
                />
            </FilterItem>

            {/* Partner Type Filter */}
            <FilterItem label="Partner Type:">
                <Select
                    styles={customStyles}
                    options={availablePartnerOptions}
                    value={availablePartnerOptions.find(item => item.value === selectedPartnerType)}
                    onChange={handlePartnerTypeChange}
                />
            </FilterItem>
        </div>
    );
}
