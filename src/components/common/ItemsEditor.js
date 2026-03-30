'use client';

import React from 'react';

/**
 * Items Display Component (Read-only)
 * Displays items in a table format
 * @param {Object} props
 * @param {string|Array} props.items - Items as JSON string or array
 */
function formatItemValueDisplay(raw, asCurrency) {
    if (!asCurrency) return raw ?? 0;
    if (raw === null || raw === undefined || raw === '') return 'RM 0.00';
    const n = parseFloat(raw);
    if (Number.isNaN(n)) return String(raw);
    return `RM ${n.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export const ItemsDisplay = ({ items, valueAsCurrency }) => {
    let itemsArray = [];
    
    if (items) {
        try {
            itemsArray = typeof items === 'string' ? JSON.parse(items) : items;
            if (!Array.isArray(itemsArray)) {
                itemsArray = [];
            }
        } catch (e) {
            console.error('Error parsing items:', e);
            itemsArray = [];
        }
    }
    
    if (itemsArray.length === 0) {
        return <p className="text-muted">No items available</p>;
    }
    
    return (
        <div className="table-responsive">
            <table className="table table-bordered table-sm">
                <thead className="table-light">
                    <tr>
                        <th>Item Name</th>
                        <th>Quantity</th>
                        <th>Value</th>
                    </tr>
                </thead>
                <tbody>
                    {itemsArray.map((item, index) => (
                        <tr key={index}>
                            <td>{item.item_name || 'N/A'}</td>
                            <td>{item.quantity || 0}</td>
                            <td>{formatItemValueDisplay(item.value, valueAsCurrency)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

/**
 * Items Editor Component (Editable)
 * Allows adding, editing, and deleting items
 * @param {Object} props
 * @param {Object} props.formik - Formik form instance
 */
export const ItemsEditor = ({ formik }) => {
    const items = formik.values.items || [];
    
    const addItem = () => {
        const newItems = [...items, { item_name: '', quantity: 1, value: 0 }];
        formik.setFieldValue('items', newItems);
    };
    
    const removeItem = (index) => {
        const newItems = items.filter((_, i) => i !== index);
        formik.setFieldValue('items', newItems);
    };
    
    const updateItem = (index, field, value) => {
        const newItems = [...items];
        newItems[index] = {
            ...newItems[index],
            [field]: field === 'quantity' || field === 'value' ? parseFloat(value) || 0 : value
        };
        formik.setFieldValue('items', newItems);
    };
    
    return (
        <div>
            <div className="table-responsive">
                <table className="table table-bordered table-sm">
                    <thead className="table-light">
                        <tr>
                            <th>Item Name</th>
                            <th>Quantity</th>
                            <th>Value</th>
                            <th style={{ width: '80px' }}>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.length === 0 ? (
                            <tr>
                                <td colSpan="4" className="text-center text-muted">
                                    No items. Click "Add Item" to add one.
                                </td>
                            </tr>
                        ) : (
                            items.map((item, index) => (
                                <tr key={index}>
                                    <td>
                                        <input
                                            type="text"
                                            className="form-control form-control-sm"
                                            value={item.item_name || ''}
                                            onChange={(e) => updateItem(index, 'item_name', e.target.value)}
                                            placeholder="Item name"
                                        />
                                    </td>
                                    <td>
                                        <input
                                            type="number"
                                            className="form-control form-control-sm"
                                            value={item.quantity || ''}
                                            onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                                            placeholder="Quantity"
                                            min="1"
                                        />
                                    </td>
                                    <td>
                                        <input
                                            type="number"
                                            className="form-control form-control-sm"
                                            value={item.value || ''}
                                            onChange={(e) => updateItem(index, 'value', e.target.value)}
                                            placeholder="Value"
                                            min="0"
                                            step="0.01"
                                        />
                                    </td>
                                    <td>
                                        <button
                                            type="button"
                                            className="btn btn-sm btn-danger"
                                            onClick={() => removeItem(index)}
                                        >
                                            <i className="bi bi-trash"></i>
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
            <button
                type="button"
                className="btn btn-sm btn-primary mt-2"
                onClick={addItem}
            >
                <i className="bi bi-plus-circle"></i> Add Item
            </button>
        </div>
    );
};

export default ItemsEditor;
