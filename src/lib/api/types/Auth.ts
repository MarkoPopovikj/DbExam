import type { Tokens } from './Token';

export type Role = 'admin' | 'user';

export interface User {
    id: number
    username: string
    email: string
    first_name: string
    last_name: string
    is_active: boolean
    role: Role
    avatar_url: string
    created_on: Date
  }

export type ResponseBody = {
    user: User;
    tokens: Tokens;
};