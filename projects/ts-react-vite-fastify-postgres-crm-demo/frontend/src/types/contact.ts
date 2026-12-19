export interface Contact {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    created_at: string;
}

export interface CreateContactInput {
    name: string;
    email: string;
    phone?: string;
}

export type UpdateContactInput = CreateContactInput;

export interface ContactPagination {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
}

export interface ContactListResponse {
    data: Contact[];
    pagination: ContactPagination;
}
