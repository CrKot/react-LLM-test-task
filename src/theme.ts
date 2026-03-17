import { createTheme } from "@mui/material";

export const theme = createTheme({
  shape: {
    borderRadius: 12,
  },
  palette: {
    mode: "light",
    primary: {
      main: "#2F41F2",
      dark: "#2333CC",
      light: "#5A6BFF",
      contrastText: "#FFFFFF",
    },
    error: { main: "#E53935" },
    success: { main: "#2E7D32" },
    text: {
      primary: "#111827",
      secondary: "#6B7280",
    },
    background: {
      default: "#F3F4F6",
      paper: "#FFFFFF",
    },
    divider: "#E5E7EB",
  },
  typography: {
    fontFamily: '"Inter", system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif',
    h3: { fontWeight: 700, fontSize: "24px", lineHeight: 1.2 },
    h4: { fontWeight: 700, fontSize: "20px", lineHeight: 1.25 },
    body1: { fontSize: "14px", lineHeight: 1.5 },
    body2: { fontSize: "13px", lineHeight: 1.45 },
    button: { textTransform: "none", fontWeight: 600 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: "#F3F4F6",
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 16,
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          paddingInline: 16,
          height: 40,
          boxShadow: "none",
        },
        contained: {
          boxShadow: "none",
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          backgroundColor: "#FFFFFF",
        },
        input: {
          paddingTop: 10,
          paddingBottom: 10,
        },
        notchedOutline: {
          borderColor: "#E5E7EB",
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        size: "small",
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          color: "#6B7280",
          fontWeight: 600,
          fontSize: "12px",
          paddingTop: 12,
          paddingBottom: 12,
          borderBottom: "1px solid #E5E7EB",
        },
        body: {
          fontSize: "13px",
          paddingTop: 12,
          paddingBottom: 12,
          borderBottom: "1px solid #EEF2F7",
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          "&:last-child td": { borderBottom: 0 },
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          fontSize: "12px",
        },
      },
    },
  },
});
