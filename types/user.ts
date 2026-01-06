export interface User {
  id: string;
  username: string;
  email: string;
  password?: string; // فقط برای backend
  createdAt: Date;
}

export interface AuthResponse {
  user: Omit<User, "password">;
  token: string;
}

