import type {
    Contact,
    ContactListResponse,
    CreateContactInput,
    UpdateContactInput,
} from "../types/contact";

const CONTACTS_URL = "/api/contacts";

interface ApiResponse<T> {
    data: T;
}

interface ApiErrorResponse {
    error?: {
        message?: string;
    };
    message?: string;
}

const readResponse = async <T>(response: Response): Promise<T> => {
    const body = (await response.json().catch(() => null)) as (T & ApiErrorResponse) | null;

    if (!response.ok) {
        const message =
            body?.error?.message ??
            body?.message ??
            `Request failed with status ${response.status}.`;
        throw new Error(message);
    }

    if (!body) {
        throw new Error("The server returned an unexpected response.");
    }

    return body;
};

const readData = async <T>(response: Response): Promise<T> => {
    const body = await readResponse<ApiResponse<T>>(response);

    if (!("data" in body)) {
        throw new Error("The server returned an unexpected response.");
    }

    return body.data;
};

export const getContacts = async (): Promise<Contact[]> => {
    const response = await fetch(CONTACTS_URL);
    return readData<Contact[]>(response);
};

export const getContactsPage = async (
    page: number,
    pageSize: number,
): Promise<ContactListResponse> => {
    const query = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
    const response = await fetch(`${CONTACTS_URL}?${query.toString()}`);
    return readResponse<ContactListResponse>(response);
};

export const createContact = async (input: CreateContactInput): Promise<Contact> => {
    const response = await fetch(CONTACTS_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(input),
    });

    return readData<Contact>(response);
};

export const updateContact = async (
    id: string,
    input: UpdateContactInput,
): Promise<Contact> => {
    const response = await fetch(`${CONTACTS_URL}/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(input),
    });

    return readData<Contact>(response);
};

export const deleteContact = async (id: string): Promise<void> => {
    const response = await fetch(`${CONTACTS_URL}/${encodeURIComponent(id)}`, {
        method: "DELETE",
    });

    if (!response.ok) {
        await readResponse<ApiErrorResponse>(response);
    }
};
