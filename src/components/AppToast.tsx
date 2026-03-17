import { useState, useCallback } from "react";
import { Snackbar, Alert } from "@mui/material";
import { ToastContext } from "@/components/toastContext";
import type { ToastOptions } from "@/components/toastContext";

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [toastOptions, setToastOptions] = useState<ToastOptions>({
    message: "",
    severity: "success",
  });

  const showToast = useCallback((options: ToastOptions) => {
    setToastOptions(options);
    setOpen(true);
  }, []);

  const handleClose = () => {
    setOpen(false);
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <Snackbar
        open={open}
        autoHideDuration={4000}
        onClose={handleClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={handleClose}
          severity={toastOptions.severity}
          variant="filled"
          sx={{ width: "100%" }}
        >
          {toastOptions.message}
        </Alert>
      </Snackbar>
    </ToastContext.Provider>
  );
}
