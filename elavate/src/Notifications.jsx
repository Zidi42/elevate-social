import React from "react";
import "./Notifications.css";
import { Bell, CalendarCheck, CreditCard, AlertCircle } from "lucide-react";

const notifications = [
  {
    id: 1,
    type: "expiration",
    title: "Plan Expiration",
    message: "Your marketing plan will expire in 3 days. Please renew it to avoid service interruption.",
    icon: <AlertCircle color="#f87171" />,
    time: "2 hours ago",
  },
  {
    id: 2,
    type: "payment",
    title: "Payment Received",
    message: "Your payment has been received. Your marketing plan is now activated.",
    icon: <CreditCard color="#34d399" />,
    time: "1 day ago",
  },
  {
    id: 3,
    type: "scheduled",
    title: "Scheduled Post Reminder",
    message: "Your scheduled post 'Summer Sale Promo' will go live tomorrow at 10:00 AM.",
    icon: <CalendarCheck color="#60a5fa" />,
    time: "5 minutes ago",
  },
];

export default function Notifications() {
  return (
    <div className="notifications-container">
      <div className="notifications-header">
        <Bell />
        <h1>Notifications</h1>
      </div>

      {notifications.map((note) => (
        <div
          className={`notification-card`}
          id={`notification-${note.type}`} // Unique ID
          key={note.id}
        >
          <div className="notification-icon">{note.icon}</div>
          <div className="notification-content">
            <h2>{note.title}</h2>
            <p id="p">{note.message}</p>
            <div className="notification-time">{note.time}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
