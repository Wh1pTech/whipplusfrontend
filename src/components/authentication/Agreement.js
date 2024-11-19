import axios from "axios";




function Agreement({
    setStepState
}) {
    return (
        <div className="mt-5  d-flex justify-content-center align-items-center flex-column">
            <h1>Agreement</h1>
            <div className=" container-sm mt-4  col-sm-12 col-md-12 col-lg-6">
                <div className=" d-flex justify-content-between flex-wrap">
                    <span>Terms & Conditions</span>
                    <div className="d-flex gap-3 flex-wrap">
                        <a href="#" className="text-danger">View</a>
                        <a href="#" className="text-danger">Download</a>
                    </div>
                </div>
                <div className="mt-3  d-flex justify-content-between flex-wrap">
                    <span>Privacy Policy</span>
                    <div className="d-flex gap-3 flex-wrap">
                        <a href="#" className="text-danger">View</a>
                        <a href="#" className="text-danger">Download</a>
                    </div>
                </div>
                <div className="mt-3  d-flex justify-content-between flex-wrap">
                    <span>Personal Data Protection</span>
                    <div className="d-flex gap-3 flex-wrap">
                        <a href="#" className="text-danger">View</a>
                        <a href="#" className="text-danger">Download</a>
                    </div>
                </div>
                <div className="w-100 d-flex justify-content-end mt-5">
                    <button onClick={() => {

                        axios.post("/admin/stepsUpdate",{ steps: "6" }).then(() => {
                            setStepState(6)
                        }
                        );

                    }} type="submit" className="btn btn-danger p-2 px-5" >Next</button>
                </div>
            </div>


        </div>
    );
}
export default Agreement;   