import dynamic from "next/dynamic";

const ReceicersDetailPage = dynamic(() => import('@/components/views/logistics/receiver-details/index'), { ssr: false });

function ReceicerDetail() {
    return (
        <div className=" py-3">
            <ReceicersDetailPage />
        </div>
    );
}

export default ReceicerDetail;    