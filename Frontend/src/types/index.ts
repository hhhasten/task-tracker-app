export type IssueResponse = {
    id: number;
    title: string;
    description: string;
    status: string;
    order: number;
};

export type BoardResponse = {
    id: number;
    title: string;
    description: string;
    username: string;
    userId: number;
    issues: IssueResponse[];
};

export type Column = {
    id: string;
    title: string;
};

export interface User {
    id: string;
    email: string;
    username: string;
}

export interface AuthContextType {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    login: (token: string, user: User) => void;
    logout: () => void;
}