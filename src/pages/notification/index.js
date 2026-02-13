import dynamic from "next/dynamic";

const NotificationListView = dynamic(
    () => import("../../components/views/notification/NotificationListView"),
    { ssr: false }
);

export default function NotificationPage() {
    return (
        <div className="container px-4">
            <NotificationListView />
        </div>
    );
}    