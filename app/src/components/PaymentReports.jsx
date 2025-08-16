import React, { useEffect, useState } from "react";
import "../styles/PaymentReports.css";

const PaymentReports = () => {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    fetch("http://localhost:5000/payment-reports")
      .then((res) => res.json())
      .then((data) => {
        if (data.reports) {
          // Transform the reports into the shape used by the UI
          const transformed = data.reports.map((report) => ({
            name: report.yourName || "N/A",
            email: report.email,
            plans: [
              {
                type: `${report.planPosts} Posts`,
                timesActivated: report.timesActivated,
                totalPayment: report.totalPayment,
              },
            ],
          }));
          setUsers(transformed);
        }
      })
      .catch((err) => console.error("Error fetching payment reports:", err));
  }, []);

  const handleClick = (user) => {
    setSelectedUser(user);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  return (
    <div className="payment-reports-container">
      <div className="header-container">
        <h1>Payment Reports</h1>
        <p className="section-description">View and analyze user payment history</p>
      </div>

      <div className="reports-content">
        <div className="users-table-container">
          <div className="table-scroll">
            <table className="users-table">
              <thead>
                <tr>
                  <th className="user-col">User</th>
                  <th className="plans-col">Plans Activated</th>
                  <th className="payment-col">Total Payment</th>
                  <th className="actions-col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user, index) => (
                  <tr key={index} className={selectedUser?.email === user.email ? "active" : ""}>
                    <td>
                      <div className="user-info">
                        <div className="avatar">{user.name.charAt(0)}</div>
                        <div className="user-details">
                          <div className="user-name">{user.name}</div>
                          <div className="user-email">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="plans-list">
                        {user.plans.map((plan, index) => (
                          <div key={index} className="plan-item">
                            <span className="plan-type">{plan.type}</span>
                            <span className="plan-count">({plan.timesActivated})</span>
                          </div>
                        ))}
                      </div>
                    </td>
                    <td>
                      <div className="total-payment">
                        {formatCurrency(user.plans.reduce((total, plan) => total + plan.totalPayment, 0))}
                      </div>
                    </td>
                    <td>
                      <button className="viewdetail" onClick={() => handleClick(user)}>
                        View Details
                        <svg className="chevron-icon" viewBox="0 0 24 24">
                          <path d="M9.29 15.88L13.17 12 9.29 8.12c-.39-.39-.39-1.02 0-1.41.39-.39 1.02-.39 1.41 0l4.59 4.59c.39.39.39 1.02 0 1.41L10.7 17.3c-.39.39-1.02.39-1.41 0-.38-.39-.39-1.03 0-1.42z" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {selectedUser && (
          <div className="plan-details-section">
            <div className="section-header">
              <h2>{selectedUser.name}'s Payment Details</h2>
              <div className="total-summary">
                <span className="summary-label">Total Paid:</span>
                <span className="summary-amount">
                  {formatCurrency(selectedUser.plans.reduce((total, plan) => total + plan.totalPayment, 0))}
                </span>
              </div>
            </div>
            <div className="details-table-container">
              <table className="plans-table">
                <thead>
                  <tr>
                    <th>Plan Type</th>
                    <th>Times Activated</th>
                    <th>Total Payment</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedUser.plans.map((plan, index) => (
                    <tr key={index}>
                      <td>
                        <div className={`plan-badge plan-${plan.type.toLowerCase().replace(/\s/g, "")}`}>
                          {plan.type}
                        </div>
                      </td>
                      <td>{plan.timesActivated}</td>
                      <td>{formatCurrency(plan.totalPayment)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentReports;
