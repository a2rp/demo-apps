import type { Contact, CreateContactInput } from "../types/contact";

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

const readData = async <T>(response: Response): Promise<T> => {
    const body = (await response.json().catch(() => null)) as
        | (ApiResponse<T> & ApiErrorResponse)
        | null;

    if (!response.ok) {
        const message =
            body?.error?.message ??
            body?.message ??
            `Request failed with status ${response.status}.`;
        throw new Error(message);
    }

    if (!body || !("data" in body)) {
        throw new Error("The server returned an unexpected response.");
    }

    return body.data;
};

export const getContacts = async (): Promise<Contact[]> => {
    const response = await fetch(CONTACTS_URL);
    return readData<Contact[]>(response);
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
