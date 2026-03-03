/**
 * FilterItem Component
 * Micro component for consistent filter layout (label + input)
 */
export default function FilterItem({ label, children }) {
    return (
        <div className="d-flex gap-2 justify-content-center align-items-center">
            <span className="fw-bold text-secondary">{label}</span>
            {children}
        </div>
    );
}
