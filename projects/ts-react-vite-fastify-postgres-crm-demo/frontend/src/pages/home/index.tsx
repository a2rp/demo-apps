import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { toast } from "sonner";
import styles from "./styles.module.css";
import {
  createContact,
  deleteContact,
  getContactsPage,
  updateContact,
} from "../../services/contacts";
import type { Contact, CreateContactInput } from "../../types/contact";

const PAGE_SIZE = 10;
const PAGE_SIZE_OPTIONS = [1, 5, 10, 20];

const technologyGroups = [
  {
    title: "Frontend",
    description: "The interface you use",
    mark: "UI",
    technologies: [
      {
        name: "React",
        description: "Builds the interface from reusable UI components.",
      },
      {
        name: "TypeScript",
        description: "Adds types that help catch mistakes before runtime.",
      },
      {
        name: "Vite",
        description:
          "Runs the fast development server and bundles production files.",
      },
      {
        name: "React Router",
        description: "Connects URLs to the right screens in the app.",
      },
      {
        name: "CSS Modules",
        description: "Keeps component styles scoped to avoid name clashes.",
      },
    ],
  },
  {
    title: "Backend",
    description: "API and application logic",
    mark: "API",
    technologies: [
      { name: "Node.js", description: "Runs JavaScript code on the server." },
      {
        name: "Fastify",
        description:
          "Handles HTTP requests with a lightweight Node.js framework.",
      },
      {
        name: "REST API",
        description:
          "Lets the frontend exchange data with the backend over HTTP.",
      },
    ],
  },
  {
    title: "Database",
    description: "Persistent contact data",
    mark: "DB",
    technologies: [
      {
        name: "PostgreSQL",
        description: "Stores contact data in a reliable relational database.",
      },
      {
        name: "Raw SQL",
        description: "Uses direct SQL queries to read and change records.",
      },
      {
        name: "SQL Migrations",
        description: "Tracks database structure changes in versioned files.",
      },
      {
        name: "node-postgres",
        description: "Connects the Node.js backend to PostgreSQL.",
      },
    ],
  },
  {
    title: "Quality",
    description: "Checks that keep it reliable",
    mark: "QA",
    technologies: [
      { name: "Vitest", description: "Runs fast tests for application code." },
      {
        name: "ESLint",
        description: "Finds common errors and inconsistent code patterns.",
      },
      {
        name: "Prettier",
        description: "Formats files consistently across the project.",
      },
    ],
  },
  {
    title: "Project setup",
    description: "One repo, two workspaces",
    mark: "DEV",
    technologies: [
      {
        name: "npm Workspaces",
        description: "Keeps frontend and backend packages in one repository.",
      },
      {
        name: "Sonner",
        description: "Shows toast notifications for actions and errors.",
      },
    ],
  },
];

const emptyForm: CreateContactInput = {
  name: "",
  email: "",
  phone: "",
};

const getPageItems = (
  currentPage: number,
  totalPages: number,
): Array<number | "ellipsis"> => {
  const pages = Array.from(
    { length: totalPages },
    (_, index) => index + 1,
  ).filter(
    (page) =>
      page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1,
  );

  return pages.reduce<Array<number | "ellipsis">>((items, page, index) => {
    const previousPage = pages[index - 1];
    if (previousPage && page - previousPage > 1) {
      items.push("ellipsis");
    }
    items.push(page);
    return items;
  }, []);
};

const Home = () => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(PAGE_SIZE);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");
  const [modalMode, setModalMode] = useState<"create" | "edit" | null>(null);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [viewingContact, setViewingContact] = useState<Contact | null>(null);
  const [contactToDelete, setContactToDelete] = useState<Contact | null>(null);
  const [form, setForm] = useState<CreateContactInput>(emptyForm);

  useEffect(() => {
    let isCurrentRequest = true;

    const loadContacts = async () => {
      try {
        const result = await getContactsPage(page, pageSize);
        if (isCurrentRequest) {
          setError("");
          setContacts(result.data);
          setTotal(result.pagination.total);
          setTotalPages(result.pagination.totalPages);
        }
      } catch (requestError) {
        if (isCurrentRequest) {
          const message =
            requestError instanceof Error
              ? requestError.message
              : "Could not load contacts.";
          setError(message);
          toast.error(message);
        }
      } finally {
        if (isCurrentRequest) {
          setIsLoading(false);
        }
      }
    };

    void loadContacts();
    return () => {
      isCurrentRequest = false;
    };
  }, [page, pageSize, refreshKey]);

  useEffect(() => {
    if (!modalMode && !contactToDelete && !viewingContact) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSaving && !isDeleting) {
        setModalMode(null);
        setEditingContact(null);
        setContactToDelete(null);
        setViewingContact(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [contactToDelete, isDeleting, isSaving, modalMode, viewingContact]);

  const openCreateModal = () => {
    setForm(emptyForm);
    setEditingContact(null);
    setModalMode("create");
  };

  const openEditModal = (contact: Contact) => {
    setForm({
      name: contact.name,
      email: contact.email,
      phone: contact.phone ?? "",
    });
    setEditingContact(contact);
    setModalMode("edit");
  };

  const closeFormModal = () => {
    if (isSaving) {
      return;
    }
    setModalMode(null);
    setEditingContact(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);

    const input = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone?.trim() || undefined,
    };

    try {
      if (modalMode === "edit" && editingContact) {
        const contact = await updateContact(editingContact.id, input);
        toast.success(`${contact.name} was updated.`);
      } else {
        const contact = await createContact(input);
        toast.success(`${contact.name} was added to your contacts.`);
        setPage(1);
      }

      setModalMode(null);
      setEditingContact(null);
      setForm(emptyForm);
      setIsLoading(true);
      setRefreshKey((currentKey) => currentKey + 1);
    } catch (requestError) {
      toast.error(
        requestError instanceof Error
          ? requestError.message
          : "Could not save the contact.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!contactToDelete) {
      return;
    }

    setIsDeleting(true);

    try {
      await deleteContact(contactToDelete.id);
      toast.success(`${contactToDelete.name} was deleted.`);
      setContactToDelete(null);
      setIsLoading(true);

      if (contacts.length === 1 && page > 1) {
        setPage((currentPage) => currentPage - 1);
      } else {
        setRefreshKey((currentKey) => currentKey + 1);
      }
    } catch (requestError) {
      toast.error(
        requestError instanceof Error
          ? requestError.message
          : "Could not delete contact.",
      );
      setContactToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const goToPage = (nextPage: number) => {
    setIsLoading(true);
    setPage(nextPage);
  };

  const pageItems = getPageItems(page, totalPages);
  const firstItem = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastItem = Math.min(page * pageSize, total);

  return (
    <div className={styles.contactsPage}>
      <section className={styles.contactsIntro} aria-labelledby="page-title">
        <p className={styles.eyebrow}>CRM demo</p>
        <h1 id="page-title">Contacts</h1>
        <p className={styles.description}>
          Keep a simple list of people and their contact details.
        </p>
      </section>

      <section
        className={styles.contactsListSection}
        aria-labelledby="contacts-title"
      >
        <div className={styles.sectionHeading}>
          <div>
            <h2 id="contacts-title">Your contacts</h2>
            <p>
              {total} {total === 1 ? "contact" : "contacts"}
            </p>
          </div>
          <button
            className={styles.addContactButton}
            onClick={openCreateModal}
            type="button"
          >
            <span aria-hidden="true">+</span>
            Add contact
          </button>
        </div>

        {isLoading ? (
          <p className={styles.listState} role="status">
            Loading contacts...
          </p>
        ) : error && contacts.length === 0 ? (
          <p className={styles.listState}>{error}</p>
        ) : contacts.length === 0 ? (
          <p className={styles.listState}>
            No contacts yet. Add one to get started.
          </p>
        ) : (
          <>
            <div className={styles.tableWrap}>
              <table className={styles.contactsTable}>
                <thead>
                  <tr>
                    <th scope="col">Name</th>
                    <th scope="col">Email</th>
                    <th scope="col">Phone</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {contacts.map((contact) => (
                    <tr key={contact.id}>
                      <td>
                        <div className={styles.contactName}>
                          <span
                            className={styles.contactAvatar}
                            aria-hidden="true"
                          >
                            {contact.name.charAt(0).toUpperCase()}
                          </span>
                          <span>{contact.name}</span>
                        </div>
                      </td>
                      <td>
                        <a href={`mailto:${contact.email}`}>{contact.email}</a>
                      </td>
                      <td>
                        {contact.phone || (
                          <span className={styles.muted}>Not provided</span>
                        )}
                      </td>
                      <td>
                        <div className={styles.rowActions}>
                          <button
                            aria-label={`View ${contact.name}`}
                            className={styles.iconButton}
                            onClick={() => setViewingContact(contact)}
                            title="View contact details"
                            type="button"
                          >
                            <svg aria-hidden="true" viewBox="0 0 24 24">
                              <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                          </button>
                          <button
                            aria-label={`Edit ${contact.name}`}
                            className={styles.iconButton}
                            onClick={() => openEditModal(contact)}
                            title="Edit contact"
                            type="button"
                          >
                            <svg aria-hidden="true" viewBox="0 0 24 24">
                              <path d="M12 20h9" />
                              <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
                            </svg>
                          </button>
                          <button
                            aria-label={`Delete ${contact.name}`}
                            className={`${styles.iconButton} ${styles.deleteButton}`}
                            onClick={() => setContactToDelete(contact)}
                            title="Delete contact"
                            type="button"
                          >
                            <svg aria-hidden="true" viewBox="0 0 24 24">
                              <path d="M3 6h18" />
                              <path d="M8 6V4h8v2" />
                              <path d="m19 6-1 14H6L5 6" />
                              <path d="M10 11v5M14 11v5" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <nav className={styles.pagination} aria-label="Contacts pages">
              <p className={styles.paginationSummary} aria-live="polite">
                Showing{" "}
                <strong>
                  {firstItem}-{lastItem}
                </strong>{" "}
                of <strong>{total}</strong> contacts
              </p>
              <div className={styles.paginationControls}>
                <label className={styles.pageSizeControl}>
                  Rows per page
                  <select
                    onChange={(event) => {
                      setIsLoading(true);
                      setPage(1);
                      setPageSize(Number(event.target.value));
                    }}
                    value={pageSize}
                  >
                    {PAGE_SIZE_OPTIONS.map((size) => (
                      <option key={size} value={size}>
                        {size}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  className={styles.pageButton}
                  disabled={page <= 1 || isLoading}
                  onClick={() => goToPage(page - 1)}
                  aria-label="Previous page"
                  type="button"
                >
                  Previous
                </button>
                <div className={styles.pageNumbers}>
                  {pageItems.map((item, index) =>
                    item === "ellipsis" ? (
                      <span
                        className={styles.pageEllipsis}
                        key={`ellipsis-${index}`}
                        aria-hidden="true"
                      >
                        ...
                      </span>
                    ) : (
                      <button
                        aria-current={item === page ? "page" : undefined}
                        aria-label={`Page ${item}`}
                        className={`${styles.pageButton} ${item === page ? styles.activePage : ""}`}
                        key={item}
                        onClick={() => goToPage(item)}
                        type="button"
                      >
                        {item}
                      </button>
                    ),
                  )}
                </div>
                <button
                  className={styles.pageButton}
                  disabled={page >= totalPages || isLoading}
                  onClick={() => goToPage(page + 1)}
                  aria-label="Next page"
                  type="button"
                >
                  Next
                </button>
              </div>
            </nav>
          </>
        )}

        <section
          className={styles.techStack}
          aria-labelledby="tech-stack-title"
        >
          <div className={styles.techStackHeader}>
            <div>
              <p className={styles.techStackEyebrow}>Under the hood</p>
              <h2 id="tech-stack-title">Built with a modern stack</h2>
              <p className={styles.techStackDescription}>
                A simple contacts app, connected from interface to database.
              </p>
            </div>
            <span className={styles.stackCount}>
              FULL STACK <span>05</span>
            </span>
          </div>

          <div className={styles.techGrid}>
            {technologyGroups.map((group) => (
              <article className={styles.techCard} key={group.title}>
                <div className={styles.techCardHeader}>
                  <span className={styles.techCardMark} aria-hidden="true">
                    {group.mark}
                  </span>
                  <div>
                    <h3>{group.title}</h3>
                    <p>{group.description}</p>
                  </div>
                </div>
                <ul className={styles.techList}>
                  {group.technologies.map((technology, technologyIndex) => (
                    <li
                      aria-label={`${technology.name}: ${technology.description}`}
                      className={styles.techBadge}
                      data-description={technology.description}
                      key={technology.name}
                    >
                      <span className={styles.techBadgeDot} aria-hidden="true">
                        {technologyIndex === 0 ? "✦" : "+"}
                      </span>
                      {technology.name}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>
      </section>

      {modalMode && (
        <div
          className={styles.modalOverlay}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeFormModal();
          }}
        >
          <section
            aria-labelledby="contact-modal-title"
            aria-modal="true"
            className={styles.contactModal}
            role="dialog"
          >
            <div className={styles.modalHeader}>
              <div>
                <p className={styles.eyebrow}>Contact details</p>
                <h2 id="contact-modal-title">
                  {modalMode === "edit" ? "Edit contact" : "Add a contact"}
                </h2>
              </div>
              <button
                aria-label="Close dialog"
                className={styles.closeButton}
                disabled={isSaving}
                onClick={closeFormModal}
                type="button"
              >
                <span aria-hidden="true">×</span>
              </button>
            </div>

            <p className={styles.modalHint}>Name and email are required.</p>
            <form className={styles.contactForm} onSubmit={handleSubmit}>
              <label>
                Name
                <input
                  autoComplete="name"
                  autoFocus
                  name="name"
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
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
                    setForm((current) => ({
                      ...current,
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
                    setForm((current) => ({
                      ...current,
                      phone: event.target.value,
                    }))
                  }
                  type="tel"
                  value={form.phone ?? ""}
                />
              </label>
              <div className={styles.modalActions}>
                <button
                  className={styles.secondaryButton}
                  disabled={isSaving}
                  onClick={closeFormModal}
                  type="button"
                >
                  Cancel
                </button>
                <button
                  className={styles.addContactButton}
                  disabled={isSaving}
                  type="submit"
                >
                  {isSaving
                    ? "Saving..."
                    : modalMode === "edit"
                      ? "Save changes"
                      : "Add contact"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {viewingContact && (
        <div
          className={styles.modalOverlay}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setViewingContact(null);
          }}
        >
          <section
            aria-labelledby="view-contact-title"
            aria-modal="true"
            className={styles.contactModal}
            role="dialog"
          >
            <div className={styles.modalHeader}>
              <div>
                <p className={styles.eyebrow}>Contact details</p>
                <h2 id="view-contact-title">{viewingContact.name}</h2>
              </div>
              <button
                aria-label="Close contact details"
                className={styles.closeButton}
                onClick={() => setViewingContact(null)}
                type="button"
              >
                <span aria-hidden="true">×</span>
              </button>
            </div>
            <dl className={styles.contactInfo}>
              <div>
                <dt>Email</dt>
                <dd>
                  <a href={`mailto:${viewingContact.email}`}>
                    {viewingContact.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd>
                  {viewingContact.phone ? (
                    <a href={`tel:${viewingContact.phone}`}>
                      {viewingContact.phone}
                    </a>
                  ) : (
                    <span className={styles.muted}>Not provided</span>
                  )}
                </dd>
              </div>
              <div>
                <dt>Added</dt>
                <dd>{new Date(viewingContact.created_at).toLocaleString()}</dd>
              </div>
            </dl>
            <div className={styles.modalActions}>
              <button
                className={styles.secondaryButton}
                onClick={() => setViewingContact(null)}
                type="button"
              >
                Close
              </button>
              <button
                className={styles.addContactButton}
                onClick={() => {
                  setViewingContact(null);
                  openEditModal(viewingContact);
                }}
                type="button"
              >
                Edit contact
              </button>
            </div>
          </section>
        </div>
      )}

      {contactToDelete && (
        <div
          className={styles.modalOverlay}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isDeleting)
              setContactToDelete(null);
          }}
        >
          <section
            aria-labelledby="delete-modal-title"
            aria-modal="true"
            className={styles.confirmDialog}
            role="alertdialog"
          >
            <div className={styles.confirmIcon} aria-hidden="true">
              !
            </div>
            <h2 id="delete-modal-title">Delete this contact?</h2>
            <p>
              <strong>{contactToDelete.name}</strong> will be permanently
              removed from your contacts.
            </p>
            <div className={styles.modalActions}>
              <button
                className={styles.secondaryButton}
                disabled={isDeleting}
                onClick={() => setContactToDelete(null)}
                type="button"
              >
                Cancel
              </button>
              <button
                className={styles.dangerAction}
                disabled={isDeleting}
                onClick={() => void handleDelete()}
                type="button"
              >
                {isDeleting ? "Deleting..." : "Delete contact"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

export default Home;
