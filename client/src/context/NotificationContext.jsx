import React, { createContext, useState, useMemo } from 'react';

export const NotificationContext = createContext(null);

/**
 * Notification Context Provider placeholder for Phase 6 alert list and unread badge counts.
 */
export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // TODO: Phase 6 - Implement notification list sync and markAsRead handler
  const value = useMemo(() => ({
    notifications,
    unreadCount,
    setNotifications,
    setUnreadCount,
  }), [notifications, unreadCount]);

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export default NotificationContext;
