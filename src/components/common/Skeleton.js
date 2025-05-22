import React from 'react';

const Skeleton = ({ type, width, height, className }) => {
    const getSkeletonClass = () => {
        switch (type) {
            case 'text':
                return 'skeleton-text';
            case 'circle':
                return 'skeleton-circle';
            case 'image':
                return 'skeleton-image';
            default:
                return 'skeleton-text';
        }
    };

    return (
        <div 
            className={`${getSkeletonClass()} ${className || ''}`}
            style={{ 
                width: width || '100%', 
                height: height || '20px',
                borderRadius: type === 'circle' ? '50%' : '4px'
            }}
        />
    );
};

export const FormSkeleton = () => {
    return (
        <div style={{ 
            height: 'calc(100vh - 100px)', 
            overflow: 'hidden',
            position: 'relative'
        }}>
            <div className='row p-4' style={{ height: '100%' }}>
                <div className='col-sm-6'>
                    <Skeleton type="text" width="200px" height="24px" className="mb-4" />
                    
                    {/* Receiver's Details Skeleton */}
                    {[1, 2, 3].map((item) => (
                        <div key={item} className="mb-3 row">
                            <div className="col-sm-3">
                                <Skeleton type="text" height="20px" />
                            </div>
                            <div className="col-sm-9">
                                <Skeleton type="text" height="42px" />
                            </div>
                        </div>
                    ))}

                    {/* Address Section Skeleton */}
                    <Skeleton type="text" width="150px" height="24px" className="mb-3" />
                    {[1, 2].map((item) => (
                        <div key={item} className="mb-3 row">
                            <div className="col-sm-3">
                                <Skeleton type="text" height="20px" />
                            </div>
                            <div className="col-sm-9">
                                <Skeleton type="text" height="42px" />
                            </div>
                        </div>
                    ))}
                </div>

                <div className='col-sm-5 ms-auto'>
                    <Skeleton type="text" width="200px" height="24px" className="mb-4" />
                    
                    {/* Parcel Details Skeleton */}
                    {[1, 2, 3].map((item) => (
                        <div key={item} className="mb-3 row gap-0 column-gap-2">
                            <div className="col-sm-4">
                                <Skeleton type="text" height="20px" />
                            </div>
                            <div className="col-sm-7">
                                <Skeleton type="text" height="42px" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export const SkeletonStyles = `
    .skeleton-text, .skeleton-circle, .skeleton-image {
        background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
        background-size: 200% 100%;
        animation: loading 1.5s infinite;
    }

    @keyframes loading {
        0% {
            background-position: 200% 0;
        }
        100% {
            background-position: -200% 0;
        }
    }
`;

export default Skeleton; 