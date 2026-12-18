import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { makeId } from '../utils/helpers';
import { seedUsers } from '../utils/seedData';
import {
  STORAGE_KEYS,
  clearSession,
  getSessionUserId,
  loadCollection,
  saveSessionUserId,
  writeStorage,
} from '../utils/storage';

const AuthContext = createContext(null);

// NOTE: This is a course demo. Accounts and passwords live only in this
// browser's LocalStorage. A real product would use a secure server and hashing.
export function AuthProvider({ children }) {
  const [users, setUsers] = useState(() => loadCollection(STORAGE_KEYS.USERS, seedUsers));
  const [currentUser, setCurrentUser] = useState(() => {
    const sessionId = getSessionUserId();
    if (!sessionId) return null;
    return users.find((user) => user.id === sessionId) || null;
  });

  const persistUsers = useCallback((nextUsers) => {
    const result = writeStorage(STORAGE_KEYS.USERS, nextUsers);
    if (result.ok) setUsers(nextUsers);
    return result.ok;
  }, []);

  const login = useCallback(
    (email, password, remember = false) => {
      const cleanEmail = String(email).trim().toLowerCase();
      const user = users.find((item) => item.email.toLowerCase() === cleanEmail);
      if (!user || user.password !== password) {
        return {
          ok: false,
          error: 'Incorrect email or password. Check your details or use one of the demo accounts below.',
        };
      }
      saveSessionUserId(user.id, Boolean(remember));
      setCurrentUser(user);
      return { ok: true, user };
    },
    [users],
  );

  const register = useCallback(
    ({ fullName, email, regNo, password }) => {
      const cleanEmail = String(email).trim().toLowerCase();
      const cleanRegNo = String(regNo).trim().toUpperCase();

      if (users.some((user) => user.email.toLowerCase() === cleanEmail)) {
        return { ok: false, error: 'An account already exists with this university email. Try logging in instead.' };
      }
      if (users.some((user) => user.regNo.toUpperCase() === cleanRegNo)) {
        return { ok: false, error: 'This student registration number is already registered.' };
      }

      const newUser = {
        id: makeId('u'),
        role: 'student',
        fullName: String(fullName).trim(),
        email: cleanEmail,
        regNo: String(regNo).trim(),
        password,
        createdAt: new Date().toISOString(),
      };

      if (!persistUsers([...users, newUser])) {
        return { ok: false, error: 'Your account could not be saved because browser storage is unavailable.' };
      }

      saveSessionUserId(newUser.id, true);
      setCurrentUser(newUser);
      return { ok: true, user: newUser };
    },
    [persistUsers, users],
  );

  const logout = useCallback(() => {
    clearSession();
    setCurrentUser(null);
  }, []);

  const updateProfile = useCallback(
    ({ fullName, email, regNo }) => {
      if (!currentUser) {
        return { ok: false, error: 'Please log in to update your profile.' };
      }

      const cleanEmail = String(email).trim().toLowerCase();
      const cleanRegNo = String(regNo).trim();

      if (users.some((user) => user.id !== currentUser.id && user.email.toLowerCase() === cleanEmail)) {
        return { ok: false, error: 'Another account is already using this email address.' };
      }
      if (
        users.some(
          (user) => user.id !== currentUser.id && user.regNo.toUpperCase() === cleanRegNo.toUpperCase(),
        )
      ) {
        return { ok: false, error: 'Another account is already using this registration number.' };
      }

      const updatedUser = {
        ...currentUser,
        fullName: String(fullName).trim(),
        email: cleanEmail,
        regNo: cleanRegNo,
      };
      const nextUsers = users.map((user) => (user.id === currentUser.id ? updatedUser : user));

      if (!persistUsers(nextUsers)) {
        return { ok: false, error: 'Your profile could not be saved. Please try again.' };
      }
      setCurrentUser(updatedUser);
      return { ok: true, user: updatedUser };
    },
    [currentUser, persistUsers, users],
  );

  const resetPassword = useCallback(
    (email, newPassword) => {
      const cleanEmail = String(email).trim().toLowerCase();
      const user = users.find((item) => item.email.toLowerCase() === cleanEmail);
      if (!user) {
        return { ok: false, error: 'No CampusFind account was found with that university email.' };
      }
      const nextUsers = users.map((item) =>
        item.id === user.id ? { ...item, password: newPassword } : item,
      );
      if (!persistUsers(nextUsers)) {
        return { ok: false, error: 'The password could not be updated. Please try again.' };
      }
      return { ok: true, user };
    },
    [persistUsers, users],
  );

  const value = useMemo(
    () => ({
      users,
      currentUser,
      isAuthenticated: Boolean(currentUser),
      login,
      register,
      logout,
      updateProfile,
      resetPassword,
    }),
    [users, currentUser, login, register, logout, updateProfile, resetPassword],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return context;
}
