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