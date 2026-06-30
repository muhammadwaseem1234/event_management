'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '@/lib/types';

interface UserContextType {
  currentUser: User | null;
  users: User[];
  setCurrentUserById: (id: string) => void;
  refreshUsers: () => Promise<void>;
  loading: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [users, setUsers] = useState<User[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string>('user_1');
  const [loading, setLoading] = useState(true);

  async function loadUsers() {
    try {
      const res = await fetch('/api/users');
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch (e) {
      console.error('Failed to fetch users', e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // Load active user ID from localStorage
    const saved = localStorage.getItem('active_user_id');
    if (saved) {
      setCurrentUserId(saved);
    }
    loadUsers();
  }, []);

  const currentUser = users.find((u) => u.id === currentUserId) || users[0] || null;

  const setCurrentUserById = (id: string) => {
    setCurrentUserId(id);
    localStorage.setItem('active_user_id', id);
  };

  return (
    <UserContext.Provider
      value={{
        currentUser,
        users,
        setCurrentUserById,
        refreshUsers: loadUsers,
        loading,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
