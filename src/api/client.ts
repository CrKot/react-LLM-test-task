import type {
  AuthResponse,
  LoginCredentials,
  ProductsResponse,
} from "@/types/api";

const BASE_URL = "https://dummyjson.com";

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const token =
    localStorage.getItem("auth_token") || sessionStorage.getItem("auth_token");

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options?.headers,
  };

  const response = await fetch(`${BASE_URL}${url}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new ApiError(
      response.status,
      errorData.message || `HTTP error ${response.status}`,
    );
  }

  return response.json();
}

export const authApi = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    return request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
  },
};

export const productsApi = {
  getAll: async (): Promise<ProductsResponse> => {
    return request<ProductsResponse>("/products?limit=0");
  },

  search: async (query: string): Promise<ProductsResponse> => {
    return request<ProductsResponse>(
      `/products/search?q=${encodeURIComponent(query)}&limit=0`,
    );
  },
};
