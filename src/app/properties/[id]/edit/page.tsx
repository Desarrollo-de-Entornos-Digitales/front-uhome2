"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { AppShell } from "@/components/layout/AppShell";
import {
  PropertyForm,
  type PropertyFormValues,
} from "@/components/properties/PropertyForm";
import {
  getPropertyById,
  updateProperty,
  type Property,
} from "@/services/properties";
import { toast } from "@/store/notificationStore";

import styles from "./edit-property.module.css";

function getInitialValues(
  property: Property,
): PropertyFormValues {
  return {
    name: property.name,
    description: property.description,
    address: property.address,
    latitude:
      property.latitude !== null
        ? String(property.latitude)
        : "",
    longitude:
      property.longitude !== null
        ? String(property.longitude)
        : "",
    price: String(property.price),
    propertyTypeId: String(property.propertyTypeId),
    distanceToCampus: String(property.distanceToCampus),
    available: property.available,
    characteristics:
      property.characteristics?.join(", ") ?? "",
    contractConditions:
      property.contractConditions ?? "",
  };
}

export default function EditPropertyPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const [property, setProperty] =
    useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProperty() {
      try {
        const data = await getPropertyById(params.id);

        if (active) {
          setProperty(data);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "We could not load this property.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadProperty();

    return () => {
      active = false;
    };
  }, [params.id]);

  return (
    <ProtectedRoute allowedRoles={["landlord", "admin"]}>
      <AppShell
        eyebrow="Landlord"
        title="Edit"
        accent="property"
        description="Update the information for this property."
        activeHref="/my-properties"
      >
        <div className={styles.container}>
          {loading ? (
            <p className={styles.message}>
              Loading property...
            </p>
          ) : null}

          {error ? (
            <p className={styles.error} role="alert">
              {error}
            </p>
          ) : null}

          {!loading && property ? (
            <PropertyForm
              initialValues={getInitialValues(property)}
              submitLabel="Save changes"
              loading={saving}
              onSubmit={async (data) => {
                setError("");
                setSaving(true);

                try {
                  const updated = await updateProperty(
                    property.id,
                    data,
                  );

                  toast.success(
                    "Property updated",
                    `${updated.name} was updated successfully.`,
                  );

                  router.push("/my-properties");
                } catch (err) {
                  const message =
                    err instanceof Error
                      ? err.message
                      : "We could not update the property.";

                  setError(message);

                  toast.error(
                    "Could not update property",
                    message,
                  );
                } finally {
                  setSaving(false);
                }
              }}
            />
          ) : null}
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}