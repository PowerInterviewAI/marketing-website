'use client';

import React, { createContext, useContext } from 'react';

import type { Messages } from '@/i18n/messages';

type UserMessages = Messages['user'];

const UserMessagesContext = createContext<UserMessages | null>(null);

/**
 * The user-area copy, mounted only by the sign-in and /account layouts. It is kept out of
 * `LocaleProvider` so the marketing pages do not ship the forms' strings with every request.
 */
export const UserMessagesProvider: React.FC<{
  messages: UserMessages;
  children: React.ReactNode;
}> = ({ messages, children }) => (
  <UserMessagesContext.Provider value={messages}>{children}</UserMessagesContext.Provider>
);

export function useUserMessages(): UserMessages {
  const ctx = useContext(UserMessagesContext);
  if (!ctx) throw new Error('useUserMessages must be used inside <UserMessagesProvider>');
  return ctx;
}
