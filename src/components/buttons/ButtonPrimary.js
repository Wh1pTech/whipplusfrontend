

function ButtonPrimary({ type,text ,className}) {
    return <button type={type} className={"btn btn-danger " +className}>{text}</button>;
}

export default ButtonPrimary;