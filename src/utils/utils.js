import {toast}  from "react-toastify";

export const handelSuccess = (message) => {
  toast.success(message, {
    position: "top-right",
    autoClose: 5000,
    hideProgressBar: false,
    closeOnClick: true, 
    pauseOnHover: true,
    draggable: true,
    progress: undefined,
    theme: "light",
    });
};

export const handelError = (message) => {      
  toast.error(message, {
    position: "top-right",
    autoClose: 5000,
    hideProgressBar: false,
    closeOnClick: true, 
    pauseOnHover: true,
    draggable: true,
    progress: undefined,
    theme: "light",
    });
};