import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const SuccessPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const session_id = new URLSearchParams(window.location.search).get("session_id");

    if (session_id) {
      // Confirm payment with the backend
      axios
        .get("http://127.0.0.1:5000/handle-success", { params: { session_id } })
        .then((response) => {
          console.log("Payment confirmed:", response.data);
          // Redirect to a success message or dashboard
          navigate("/plan"); // Replace with your desired route
        })
        .catch((error) => {
          console.error("Error confirming payment:", error);
          navigate("/error"); // Redirect to an error page
        });
    } else {
      navigate("/"); // Redirect to home if no session_id is found
    }
  }, [navigate]);

  return (
    <div className="callback-container">
      <div className="loading-spinner"></div>
      <p className="loading-text">Redirecting you to your dashboard...</p>
    </div>
   
  );
};

export default SuccessPage;