import React,{ useState } from "react";

const ViewDocuments=({
    documentUrl
}) => {

    const renderDocument=() => {
        if (documentUrl) {
            const fileExtension=documentUrl.split(".").pop().toLowerCase();

            if (["pdf"].includes(fileExtension)) {
                return <iframe src={documentUrl} width="100%" height="500px" />;
            } else if (["jpg","jpeg","png"].includes(fileExtension)) {
                return <img src={documentUrl} alt="Document" width="100%" />;
            } else if (["doc","docx"].includes(fileExtension)) {
                return (
                    <a href={documentUrl} target="_blank" rel="noopener noreferrer">
                        Click to open Word Document
                    </a>
                );
            } else if (["pptx"].includes(fileExtension)) {
                return (
                    <a href={documentUrl} target="_blank" rel="noopener noreferrer">
                        Click to open PowerPoint Document
                    </a>
                );
            } else {
                return <p>Unsupported file type.</p>;
            }
        }
        return null;
    };

    return (
        <div>
            {renderDocument()}
        </div>
    );
};

export default ViewDocuments;
