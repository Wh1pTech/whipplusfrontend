import dynamic from "next/dynamic";

const AttendancePage = dynamic(() => import("../../components/views/attendance/index"), { ssr: false });

function Attendance() {
  return (
    <div className="container px-4">
      <AttendancePage />
    </div>
  );
}

export default Attendance;

