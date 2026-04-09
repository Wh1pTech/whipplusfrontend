import React from 'react';

/**
 * CustomPagination Component
 * Reusable pagination component with first, previous, next, and last page buttons
 * Used in Transactions, Reports, and other table views
 */

// --- Pagination Icons ---
const IconFirst = () => (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M10.5 1.16602L5.83333 6.99935L10.5 12.8327M5.83333 1.16602L1.16667 6.99935L5.83333 12.8327" stroke="#344054" strokeWidth="1.67" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const IconPrev = () => (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12.8332 6.99935H1.1665M1.1665 6.99935L6.99984 12.8327M1.1665 6.99935L6.99984 1.16602" stroke="#344054" strokeWidth="1.67" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const IconNext = () => (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M1.16699 6.99935H12.8337M12.8337 6.99935L7.00033 1.16602M12.8337 6.99935L7.00033 12.8327" stroke="#344054" strokeWidth="1.67" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const IconLast = () => (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M3.5 1.16602L8.16667 6.99935L3.5 12.8327M8.16667 1.16602L12.8333 6.99935L8.16667 12.8327" stroke="#344054" strokeWidth="1.67" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

// --- Custom Pagination Component ---
const CustomPagination = ({ pages, onPageChange, compact = false, variant = 'default' }) => {
    const isLogistics = variant === 'logistics';
    const btnClass = isLogistics ? 'ltx-nav-btn' : 'btn btn-white border d-flex align-items-center gap-2';
    const pageNumClass = isLogistics ? 'ltx-page-num' : 'btn';
    // 1. Filter out navigation strings ('<<', '<', etc.)
    const numericPages = pages.filter(p => typeof p.page !== 'string');
    
    // 2. Get Current State
    const activePageNode = pages.find(p => p.active);
    const currentPage = activePageNode ? activePageNode.page : 1;
    const lastPage = numericPages.length > 0 ? numericPages[numericPages.length - 1].page : 1;

    // 3. Construct Display Array (Immutable Approach)
    let pagesToRender = [...numericPages];

    // Your specific logic: Insert '...' in the middle if > 3 pages
    if (pagesToRender.length > 3) {
        const middleIndex = Math.floor(pagesToRender.length / 2);
        const ellipsis = { page: null, active: false, disabled: true, title: '...' };
        
        // Create new array with ellipsis inserted
        pagesToRender = [
            ...pagesToRender.slice(0, middleIndex),
            ellipsis,
            ...pagesToRender.slice(middleIndex)
        ];
    }

    const firstPage = 1;

    const pageBtnStyle = (p) => {
        if (isLogistics) {
            return undefined;
        }
        return p.active ? { backgroundColor: '#FFD6DF', borderColor: '#FFD6DF' } : {};
    };

    const pageNumCombinedClass = (p) => {
        if (isLogistics) {
            if (p.disabled && p.title === '...') return `${pageNumClass} is-ellipsis`;
            return `${pageNumClass} ${p.active ? 'is-active' : ''}`;
        }
        return `${pageNumClass} ${p.active ? 'text-danger' : 'btn-outline-danger border-0 text-dark'}`;
    };

    return (
        <div
            className={
                isLogistics
                    ? 'ltx-pagination-row p-2 w-100'
                    : 'd-flex justify-content-between align-items-center p-2 w-100'
            }
        >
            <div className={isLogistics ? 'ltx-pagination-nav-left' : 'd-flex align-items-center gap-2'}>
                {!compact && !isLogistics && (
                    <button
                        type="button"
                        className={btnClass}
                        onClick={() => onPageChange(firstPage)}
                        disabled={currentPage === firstPage}
                        title="First Page"
                    >
                        <IconFirst />
                    </button>
                )}

                <button
                    type="button"
                    className={btnClass}
                    onClick={() => onPageChange(currentPage - 1)}
                    disabled={currentPage === firstPage}
                    title="Previous Page"
                >
                    {isLogistics ? (
                        <>← Previous</>
                    ) : (
                        <>
                            <IconPrev /> Previous
                        </>
                    )}
                </button>
            </div>

            <div className={isLogistics ? 'ltx-page-btns d-flex flex-wrap align-items-center' : 'd-flex gap-2'}>
                {pagesToRender.map((p, index) => {
                    if (isLogistics && p.title === '...') {
                        return (
                            <span key={index} className="ltx-page-num is-ellipsis" aria-hidden="true">
                                {p.title}
                            </span>
                        );
                    }
                    return (
                        <button
                            type="button"
                            key={index}
                            onClick={() => p.page && onPageChange(p.page)}
                            disabled={p.disabled}
                            className={pageNumCombinedClass(p)}
                            style={!isLogistics ? pageBtnStyle(p) : undefined}
                        >
                            {p.title}
                        </button>
                    );
                })}
            </div>

            <div className={isLogistics ? 'ltx-pagination-nav-right' : 'd-flex align-items-center gap-2'}>
                <button
                    type="button"
                    className={btnClass}
                    onClick={() => onPageChange(currentPage + 1)}
                    disabled={currentPage === lastPage}
                    title="Next Page"
                >
                    {isLogistics ? (
                        <>Next →</>
                    ) : (
                        <>
                            Next <IconNext />
                        </>
                    )}
                </button>

                {!compact && !isLogistics && (
                    <button
                        type="button"
                        className={btnClass}
                        onClick={() => onPageChange(lastPage)}
                        disabled={currentPage === lastPage}
                        title="Last Page"
                    >
                        <IconLast />
                    </button>
                )}
            </div>
        </div>
    );
};

export default CustomPagination;
