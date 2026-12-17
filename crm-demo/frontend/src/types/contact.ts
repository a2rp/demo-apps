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
