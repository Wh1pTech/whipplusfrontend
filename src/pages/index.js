import dynamic from "next/dynamic";


export default function Home() {

  const Homepage = dynamic(() => import("../components/dashboard/index"), { ssr: false });

  return (
    <div >
      <Homepage />
    </div>
  );
}
