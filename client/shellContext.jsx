import React from 'react';

// Provides shell data (user, brandName, csrf, etc.) to any component.
import { createContext, useContext } from 'react';

const ShellContext = createContext({});
export const ShellProvider = ShellContext.Provider;
export const useShell = () => useContext(ShellContext);
