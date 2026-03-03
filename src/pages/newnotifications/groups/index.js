import dynamic from "next/dynamic";

const GroupsView = dynamic(
    () => import("../../../components/views/newnotifications/GroupsView"),
    { ssr: false }
);

export default function NewnotificationsGroupsPage() {
    return (
        <div className="container px-4">
            <GroupsView />
        </div>
    );
}
