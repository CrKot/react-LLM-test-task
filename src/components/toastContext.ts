import { createContext } from "react";
import type { AlertColor } from "@mui/material";

export interface ToastOptions {
  message: string;
  severity?: AlertColor;
}

export interface ToastContextType {
  showToast: (options: ToastOptions) => void;
}

export const ToastContext = createContext<ToastContextType | null>(null);

