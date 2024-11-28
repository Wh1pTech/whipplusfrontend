import dynamic from "next/dynamic";

const SenderDetailPage = dynamic(() => import('@/components/views/logistics/sender-details/index'), { ssr: false });

function SenderDetail() {
    return (
        <div className=" py-3">
            <SenderDetailPage />
        </div>
    );
}

export default SenderDetail;    