import dynamic from "next/dynamic";

const AttendanceListPage = dynamic(() => import("../../components/views/attendance/list"), { ssr: false });

function AttendanceList() {
  return (
    <div className="container px-4">
      <AttendanceListPage />
    </div>
  );
}

export default AttendanceList;
