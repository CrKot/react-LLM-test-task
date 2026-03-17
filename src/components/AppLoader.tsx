import { CircularProgress, Box } from "@mui/material";

interface AppLoaderProps {
  fullScreen?: boolean;
  size?: number;
}

export function AppLoader({ fullScreen = false, size = 28 }: AppLoaderProps) {
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: fullScreen ? "100vh" : 160,
      }}
    >
      <CircularProgress size={size} />
    </Box>
  );
}
