import React from "react";
import ReactDOM from "react-dom";
import RouterWrapper from "./RouterWrapper"; // Import the RouterWrapper

ReactDOM.render(
  <React.StrictMode>
    <RouterWrapper /> {/* Use the RouterWrapper to wrap the App */}
  </React.StrictMode>,
  document.getElementById("root")
);
