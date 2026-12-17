import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import "./styles.module.css";
import { createContact, getContacts } from "../../services/contacts";
import type { Contact, CreateContactInput } from "../../types/contact";

const emptyForm: CreateContactInput = {
    name: "",
    email: "",
    phone: "",
};

const Home = () => {
    const [contacts, setContacts] = useState<Contact[]>([]);
    const [form, setForm] = useState<CreateContactInput>(emptyForm);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    useEffect(() => {
        let isMounted = true;

        const loadContacts = async () => {
            try {
                const result = await getContacts();
                if (isMounted) {
                    setContacts(result);
                }
            } catch (requestError) {
                if (isMounted) {
                    setError(
                        requestError instanceof Error
                            ? requestError.message
                            : "Could not load contacts.",
                    );
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false);
                }
            }
        };

        void loadContacts();

        return () => {
            isMounted = false;
        };
    }, []);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError("");
        setNotice("");
        setIsSaving(true);

        try {
            const contact = await createContact({
                name: form.name.trim(),
                email: form.email.trim(),
                phone: form.phone?.trim() || undefined,
            });

            setContacts((currentContacts) => [contact, ...currentContacts]);
            setForm(emptyForm);
            setNotice(`${contact.name} was added to your contacts.`);
        } catch (requestError) {
            setError(
                requestError instanceof Error
                    ? requestError.message
                    : "Could not create the contact.",
            );
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="contacts-page">
            <section className="contacts-intro" aria-labelledby="page-title">
                <p className="eyebrow">CRM demo</p>
                <h1 id="page-title">Contacts</h1>
                <p>Keep a simple list of people and their contact details.</p>
            </section>

            <section className="contact-form-card" aria-labelledby="form-title">
                <div>
                    <h2 id="form-title">Add a contact</h2>
                    <p>Name and email are required.</p>
                </div>

                <form className="contact-form" onSubmit={handleSubmit}>
                    <label>
                        Name
                        <input
                            autoComplete="name"
                            name="name"
                            onChange={(event) =>
                                setForm((currentForm) => ({
                                    ...currentForm,
                                    name: event.target.value,
                                }))
                            }
                            required
                            value={form.name}
                        />
                    </label>

                    <label>
                        Email
                        <input
                            autoComplete="email"
                            name="email"
                            onChange={(event) =>
                                setForm((currentForm) => ({
                                    ...currentForm,
                                    email: event.target.value,
                                }))
                            }
                            required
                            type="email"
                            value={form.email}
                        />
                    </label>

                    <label>
                        Phone <span>(optional)</span>
                        <input
                            autoComplete="tel"
                            name="phone"
                            onChange={(event) =>
                                setForm((currentForm) => ({
                                    ...currentForm,
                                    phone: event.target.value,
                                }))
                            }
                            type="tel"
                            value={form.phone ?? ""}
                        />
                    </label>

                    <button disabled={isSaving} type="submit">
                        {isSaving ? "Saving..." : "Add contact"}
                    </button>
                </form>

                {error && <p className="form-message form-error" role="alert">{error}</p>}
                {notice && (
                    <p className="form-message form-success" role="status">
                        {notice}
                    </p>
                )}
            </section>

            <section className="contacts-list-section" aria-labelledby="contacts-title">
                <div className="section-heading">
                    <div>
                        <h2 id="contacts-title">Your contacts</h2>
                        <p>{contacts.length} total</p>
                    </div>
                </div>

                {isLoading ? (
                    <p className="list-state" role="status">Loading contacts...</p>
                ) : error && contacts.length === 0 ? (
                    <p className="list-state">Contacts could not be loaded.</p>
                ) : contacts.length === 0 ? (
                    <p className="list-state">No contacts yet. Add one above to get started.</p>
                ) : (
                    <ul className="contact-list">
                        {contacts.map((contact) => (
                            <li className="contact-card" key={contact.id}>
                                <div className="contact-avatar" aria-hidden="true">
                                    {contact.name.charAt(0).toUpperCase()}
                                </div>
                                <div className="contact-details">
                                    <h3>{contact.name}</h3>
                                    <a href={`mailto:${contact.email}`}>{contact.email}</a>
                                    {contact.phone && <p>{contact.phone}</p>}
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </div>
    );
};

export default Home;
