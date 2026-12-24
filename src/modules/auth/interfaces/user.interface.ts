import type { Roles } from "../../../types/index.js";

export type TUser = {
    id: number;
    name: string;
    email: string;
    password: string;
    role: Roles;
    created_at: Date;
    updated_at: Date;
};

export type TCreateUser = {
    name: string;
    email: string;
    password: string;
    role?: Roles;
};

export type TLoginUser = {
    email: string;
    password: string;
};