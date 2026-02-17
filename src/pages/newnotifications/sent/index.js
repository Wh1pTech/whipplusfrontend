import dynamic from "next/dynamic";

const SentNotificationsView = dynamic(
    () => import("../../../components/views/newnotifications/SentNotificationsView"),
    { ssr: false }
);

export default function SentNotificationsPage() {
    return (
        <div className="container px-4">
            <SentNotificationsView />
        </div>
    );
}
