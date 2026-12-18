import React from 'react';
import { ChatPanel } from '../../components/chat/ChatPanel';

export const UserMessages = () => (
  <ChatPanel
    title="Messages"
    emptyHint="Book a session with a therapist to start messaging."
  />
);
