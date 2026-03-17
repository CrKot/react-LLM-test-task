import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  TextField,
  Button,
  Checkbox,
  FormControlLabel,
  Typography,
  Paper,
  CircularProgress,
  IconButton,
  InputAdornment,
  Link,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { authApi } from "@/api/client";
import { setToken } from "@/api/authStorage";
import { useToast } from "@/components/useToast";

export function LoginPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ username?: string; password?: string }>(
    {},
  );

  const validate = (): boolean => {
    const newErrors: { username?: string; password?: string } = {};

    if (!username.trim()) {
      newErrors.username = "Логин обязателен";
    }
    if (!password.trim()) {
      newErrors.password = "Пароль обязателен";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    setLoading(true);
    try {
      const response = await authApi.login({ username, password });
      setToken(response.accessToken, remember);
      showToast({ message: "Успешный вход", severity: "success" });
      navigate("/products");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Ошибка входа";
      showToast({ message, severity: "error" });
    } finally {
      setLoading(false);
    }
  }

  const canSubmit = useMemo(() => {
    return Boolean(username.trim()) && Boolean(password.trim()) && !loading;
  }, [username, password, loading]);

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "background.default",
        p: 2,
      }}
    >
      <Paper
        elevation={0}
        sx={{
          width: "100%",
          maxWidth: 420,
          p: 4,
          border: "1px solid",
          borderColor: "divider",
          boxShadow: "0 12px 40px rgba(17, 24, 39, 0.08)",
        }}
      >
        <Typography variant="h3" component="h1" textAlign="center">
          Добро пожаловать!
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          textAlign="center"
          sx={{ mt: 0.75 }}
        >
          Пожалуйста, авторизуйтесь
        </Typography>

        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="Логин"
            placeholder="Введите логин"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            error={!!errors.username}
            helperText={errors.username}
            disabled={loading}
            sx={{ mt: 3 }}
          />

          <TextField
            fullWidth
            label="Пароль"
            placeholder="Введите пароль"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={!!errors.password}
            helperText={errors.password}
            disabled={loading}
            sx={{ mt: 2 }}
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label={
                        showPassword ? "Скрыть пароль" : "Показать пароль"
                      }
                      onClick={() => setShowPassword((v) => !v)}
                      edge="end"
                      disabled={loading}
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              mt: 1.25,
              gap: 2,
              flexWrap: "wrap",
            }}
          >
            <FormControlLabel
              control={
                <Checkbox
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  disabled={loading}
                />
              }
              label={
                <Typography variant="body2" color="text.secondary">
                  Запомнить меня
                </Typography>
              }
              sx={{ m: 0 }}
            />
            <Link
              component="button"
              type="button"
              underline="none"
              sx={{ fontSize: 13, fontWeight: 600 }}
              onClick={() =>
                showToast({
                  message: "Регистрация не реализована в тестовом задании",
                  severity: "info",
                })
              }
            >
              Нет аккаунта? Регистрация
            </Link>
          </Box>

          <Button
            fullWidth
            type="submit"
            variant="contained"
            disabled={!canSubmit}
            sx={{ mt: 2.5, height: 44, borderRadius: 2.5 }}
          >
            {loading ? <CircularProgress size={22} color="inherit" /> : "Войти"}
          </Button>
        </form>
      </Paper>
    </Box>
  );
}
