import dynamic from "next/dynamic";

const SendView = dynamic(
    () => import("../../../components/views/newnotifications/SendView"),
    { ssr: false }
);

export default function NewnotificationsSendPage() {
    return (
        <div className="container px-4">
            <SendView />
        </div>
    );
}
