"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { AppShell } from "@/components/layout/AppShell";
import { PropertyCard } from "@/components/properties/PropertyCard";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import {
  deleteProperty,
  getMyProperties,
  type Property,
} from "@/services/properties";
import { toast } from "@/store/notificationStore";

import styles from "./my-properties.module.css";

function MyPropertiesContent() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [propertyToDelete, setPropertyToDelete] =
    useState<Property | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadProperties() {
      try {
        const data = await getMyProperties();

        if (active) {
          setProperties(data);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "We could not load your properties.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadProperties();

    return () => {
      active = false;
    };
  }, []);

  async function handleDelete() {
    if (!propertyToDelete) {
      return;
    }

    setDeleting(true);

    try {
      await deleteProperty(propertyToDelete.id);

      setProperties((current) =>
        current.filter(
          (property) =>
            property.id !== propertyToDelete.id,
        ),
      );

      toast.success(
        "Property deleted",
        `${propertyToDelete.name} was deleted successfully.`,
      );

      setPropertyToDelete(null);
    } catch (err) {
      toast.error(
        "Could not delete property",
        err instanceof Error
          ? err.message
          : "Please try again.",
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <AppShell
      eyebrow="Landlord"
      title="My"
      accent="properties"
      description="Manage the properties you have published on UHome."
      activeHref="/my-properties"
    >
      <div className={styles.actions}>
        <Link
          href="/properties/new"
          className={styles.addButton}
        >
          Add property
        </Link>
      </div>

      {loading ? (
        <p className={styles.message}>
          Loading your properties...
        </p>
      ) : null}

      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}

      {!loading && !error && properties.length === 0 ? (
        <div className={styles.empty}>
          <h2>No properties yet</h2>
          <p>
            Create your first property to start showing it to students.
          </p>
        </div>
      ) : null}

      {!loading && !error && properties.length > 0 ? (
        <ul className={styles.grid}>
          {properties.map((property) => (
            <li
              key={property.id}
              className={styles.propertyItem}
            >
              <PropertyCard property={property} />

              <div className={styles.propertyActions}>
                <Link
                  href={`/properties/${property.id}/edit`}
                  className={styles.editButton}
                >
                  Edit
                </Link>

                <button
                  type="button"
                  className={styles.deleteButton}
                  onClick={() =>
                    setPropertyToDelete(property)
                  }
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      <ConfirmModal
        open={Boolean(propertyToDelete)}
        title="Delete property?"
        description={
          propertyToDelete
            ? `Are you sure you want to delete ${propertyToDelete.name}? This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete property"
        cancelLabel="Cancel"
        loading={deleting}
        onConfirm={() => void handleDelete()}
        onCancel={() => {
          if (!deleting) {
            setPropertyToDelete(null);
          }
        }}
      />
    </AppShell>
  );
}

export default function MyPropertiesPage() {
  return (
    <ProtectedRoute allowedRoles={["landlord", "admin"]}>
      <MyPropertiesContent />
    </ProtectedRoute>
  );
}