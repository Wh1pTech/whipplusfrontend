import DateRangePicker from 'rsuite/DateRangePicker';
import Select from 'react-select';
import { formatTime } from '@/components/common/filterUtils';
import {
    partnerTypeOptions as defaultPartnerTypeOptions,
    paymentTypeOptions,
    shippingTypeOptions,
} from '@/components/constants/AppConstant';

const SEARCH_TYPE_OPTIONS = [
    { label: 'Order', value: 'order' },
    { label: 'Tracking', value: 'tracking' },
    { label: 'Customer', value: 'customer' },
];
const SEARCH_PLACEHOLDERS = {
    order: 'Enter order number',
    tracking: 'Enter tracking number',
    customer: 'Enter customer name',
};

const SHOW_OPTIONS = [10, 20, 50, 100];

const paymentToolbarOptions = [
    { label: 'Select Payment', value: '' },
    ...paymentTypeOptions.filter((item) => item.value !== 'cod'),
];

/**
 * Report filters — matches POS reference: row1 Time/Date/Partner/Payment/Reset,
 * row2 Search + Order scope / Delivery / Show (no duplicate status — tabs are above).
 */
export default function LogisticsReportToolbar({
    user,
    dateFilter,
    setDateFilter,
    setTimeFilter,
    partnerTypeOptions: partnerTypeOptionsProp,
    selectedPartnerType,
    handlePartnerTypeChange,
    customStyles,
    searchQuery,
    setSearchQuery,
    searchFieldType,
    setSearchFieldType,
    toolbarPaymentMethod,
    setToolbarPaymentMethod,
    deliveryType,
    setDeliveryType,
    perPage,
    setPerPage,
    onReset,
}) {
    const isRestrictedBranch =
        user?.parent_branch_id && user?.branch_id !== user?.parent_branch_id;

    const partnerOpts = partnerTypeOptionsProp || defaultPartnerTypeOptions;
    const availablePartnerOptions = isRestrictedBranch
        ? partnerOpts.filter(
              (item) => String(item.value) === String(user?.branch?.partner_type)
          )
        : partnerOpts;

    const handleTimeChange = (dates) => {
        if (dates === null) {
            setTimeFilter(null);
            return;
        }
        const start = formatTime(dates[0]);
        const end = formatTime(dates[1]);
        setTimeFilter([start, end]);
    };

    const handleDateChange = (dates) => {
        if (dates === null) {
            setDateFilter(null);
            return;
        }
        setDateFilter([new Date(dates[0]), new Date(dates[1])]);
    };

    const partnerValue = availablePartnerOptions.find(
        (item) => String(item.value) === String(selectedPartnerType)
    );
    const searchPlaceholder = SEARCH_PLACEHOLDERS[searchFieldType] || SEARCH_PLACEHOLDERS.order;

    return (
        <>
            <div className="ltx-toolbar-row">
                <div className="ltx-field ltx-field--time">
                    <label className="ltx-label" htmlFor="lrx-time-range">
                        Time:
                    </label>
                    <div className="ltx-input-wrap">
                        <i className="bi bi-clock ltx-input-icon" aria-hidden="true" />
                        <DateRangePicker
                            id="lrx-time-range"
                            className="ltx-rs-daterange"
                            ranges={['Today']}
                            format="HH:mm:ss"
                            placeholder="HH:mm:ss ~ HH:mm:ss"
                            cleanable
                            caretAs={null}
                            onChange={handleTimeChange}
                            style={{ width: '100%' }}
                        />
                    </div>
                </div>
                <div className="ltx-field ltx-field--date">
                    <label className="ltx-label" htmlFor="lrx-date-range">
                        Date:
                    </label>
                    <div className="ltx-input-wrap">
                        <i className="bi bi-calendar3 ltx-input-icon" aria-hidden="true" />
                        <DateRangePicker
                            id="lrx-date-range"
                            className="ltx-rs-daterange"
                            value={dateFilter}
                            format="dd/MM/yyyy"
                            placeholder="dd/MM/yyyy ~ dd/MM/yyyy"
                            cleanable
                            caretAs={null}
                            onChange={handleDateChange}
                            style={{ width: '100%' }}
                        />
                    </div>
                </div>
                <div className="ltx-field ltx-field--partner">
                    <span className="ltx-label">Partner Type:</span>
                    <div className="ltx-rs flex-grow-1 min-width-0" style={{ minWidth: 0 }}>
                        <Select
                            classNamePrefix="ltx-partner"
                            styles={customStyles}
                            options={availablePartnerOptions}
                            value={partnerValue}
                            onChange={handlePartnerTypeChange}
                            menuPortalTarget={typeof document !== 'undefined' ? document.body : null}
                        />
                    </div>
                </div>
                <div className="ltx-field ltx-field--payment">
                    <span className="ltx-label">Payment Method:</span>
                    <select
                        className="ltx-select-native"
                        value={toolbarPaymentMethod}
                        onChange={(e) => setToolbarPaymentMethod(e.target.value)}
                    >
                        {paymentToolbarOptions.map((o) => (
                            <option key={o.label + o.value} value={o.value}>
                                {o.label}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="ltx-toolbar-row">
                <div className="ltx-field ltx-field--search">
                    <span className="ltx-label">Search:</span>
                    <div className="ltx-search-combo">
                        <div className="ltx-search-inner flex-grow-1">
                            <i className="bi bi-search ltx-search-icon" aria-hidden="true" />
                            <input
                                type="search"
                                className="ltx-search-input"
                                placeholder={searchPlaceholder}
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                autoComplete="off"
                            />
                        </div>
                        <select
                            className="ltx-search-type"
                            value={searchFieldType}
                            onChange={(e) => setSearchFieldType(e.target.value)}
                            aria-label="Search field"
                        >
                            {SEARCH_TYPE_OPTIONS.map((o) => (
                                <option key={o.value} value={o.value}>
                                    {o.label}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
                <div className="ltx-field ltx-field--delivery">
                    <span className="ltx-label">Type of Delivery:</span>
                    <select
                        className="ltx-select-native"
                        value={deliveryType}
                        onChange={(e) => setDeliveryType(e.target.value)}
                    >
                        <option value="">Select Delivery</option>
                        {shippingTypeOptions.map((o) => (
                            <option key={o.value} value={o.value}>
                                {o.label}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="ltx-field ltx-field--show">
                    <span className="ltx-label">Show:</span>
                    <select
                        className="ltx-show-select"
                        value={perPage}
                        onChange={(e) => setPerPage(Number(e.target.value))}
                    >
                        {SHOW_OPTIONS.map((n) => (
                            <option key={n} value={n}>
                                {n}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="ltx-field ltx-field--reset">
                    <button type="button" className="ltx-reset-btn" onClick={onReset}>
                        <i className="bi bi-x-lg" aria-hidden="true" />
                        Reset filters
                    </button>
                </div>
            </div>
        </>
    );
}
