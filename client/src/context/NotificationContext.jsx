import { createContext, useContext, useCallback } from 'react';
import { showNotification, requestNotificationPermission } from '../utils/helpers.js';
import { sounds } from '../utils/sounds.js';

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const notify = useCallback((title, body, playSound = true) => {
    showNotification(title, body);
    if (playSound) sounds.notify();
  }, []);

  const requestPermission = useCallback(() => {
    requestNotificationPermission();
  }, []);

  return (
    <NotificationContext.Provider value={{ notify, requestPermission }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  return useContext(NotificationContext) || { notify: () => {}, requestPermission: () => {} };
}
