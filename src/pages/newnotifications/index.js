import { useEffect } from "react";
import { useRouter } from "next/router";

export default function NewnotificationsPage() {
    const router = useRouter();
    useEffect(() => {
        if (router.isReady) router.replace("/newnotifications/groups");
    }, [router.isReady]);
    return null;
}
