import { Form, Formik, useFormikContext } from "formik";
import { useEffect, useMemo, useRef } from "react";

import FormField from "../components/FormField.jsx";
import InlineTopbarLoader from "../components/InlineTopbarLoader.jsx";
import Section from "../components/Section.jsx";
import Sidebar from "../components/Sidebar.jsx";
import { useCumulativeSectionObserver } from "../hooks/useCumulativeSectionObserver.js";
import { useFormCompleteTrigger } from "../hooks/useFormCompleteTrigger.js";

const validators = {
  required: (value) => {
    if (typeof value !== "string" || value.trim().length === 0)
      return "Required";
    return null;
  },
  website: (value) => {
    if (typeof value !== "string" || value.trim().length === 0)
      return "Required";
    const v = value.trim();
    // Simple website/domain validation:
    // Accepts: google.com, www.google.com, https://google.com, abc.in, etc.
    // Rejects: single letters like "w".
    const ok =
      /^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(\/.*)?$/i.test(v) ||
      /^(www\.)?([a-z0-9-]+\.)+[a-z]{2,}(\/.*)?$/i.test(v);
    return ok ? null : "Enter a valid website like google.com";
  },
  email: (value) => {
    if (typeof value !== "string" || value.trim().length === 0)
      return "Required";
    // Intentionally simple regex for this assignment.
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
    return ok ? null : "Enter a valid email address";
  },
  phone: (value) => {
    if (typeof value !== "string" || value.trim().length === 0)
      return "Required";
    const digits = value.replace(/[^\d]/g, "");
    const ok = digits.length >= 10 && digits.length <= 15;
    return ok ? null : "Enter a valid phone number";
  },
};

function InnerForm({
  scrollRootRef,
  sectionRefs,
  sectionIds,
  navItems,
  visitedSections,
  fieldConfig,
  loading,
  requiredFieldNames,
}) {
  const formik = useFormikContext();
  const { submitCount, values, validateForm } = formik;

  // Validation UX requirement:
  // - no errors while typing/focus
  // - errors only after user clicks Submit
  // - after first submit, errors update live as user corrects them
  //
  // We disable Formik's validateOnChange and then explicitly validate after submit
  // to keep validation fully user-triggered.
  useEffect(() => {
    if (submitCount === 0) return;
    // Validate only after the user has clicked Submit once.
    // After that, re-validate when values change so errors update live.
    validateForm();
  }, [submitCount, validateForm, values]);

  // Auto-trigger requirement:
  // once all fields are filled + valid, trigger completion automatically.
  // It re-triggers on every valid change as long as the form remains valid.
  const auto = useFormCompleteTrigger({
    values,
    errors: formik.errors,
    requiredFieldNames,
    enabled: true,
    onFormComplete: () => {},
  });
  const effectiveLoading = loading || auto.loading;

  const scrollToSection = (idx) => {
    const el = sectionRefs[idx]?.current;
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // After Submit, if validation fails, scroll the right panel to the first field
  // with an error (form order). Only runs when submitCount increments, not on
  // every keystroke while fixing errors.
  useEffect(() => {
    if (submitCount === 0) return;

    const errs = formik.errors ?? {};
    const firstErrorField = requiredFieldNames.find((name) => errs[name]);
    if (!firstErrorField) return;

    const id = requestAnimationFrame(() => {
      const input = document.getElementById(firstErrorField);
      input?.scrollIntoView({ behavior: "smooth", block: "center" });
      input?.focus({ preventScroll: true });
    });

    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional: scroll only on new submit, not when errors update while typing
  }, [submitCount]);

  return (
    <div className="page">
      <Sidebar
        items={navItems}
        visitedSections={visitedSections}
        onNavigate={scrollToSection}
      />

      <div className="content" ref={scrollRootRef}>
        <InlineTopbarLoader visible={effectiveLoading} />
        <div className="contentInner">
          <h1 style={{ margin: "0 0 12px", fontSize: 24 }}>
            Multi-section form
          </h1>
          <p style={{ margin: "0 0 18px", color: "rgba(255,255,255,.7)" }}>
            Submit once to reveal validation errors. When everything is valid +
            filled, the app auto-triggers completion.
          </p>

          <Form noValidate>
            <Section
              id={sectionIds[0]}
              title="Section A"
              innerRef={sectionRefs[0]}
            >
              <div className="fieldGrid">
                {fieldConfig[0].fields.map((f) => (
                  <FormField
                    key={f.name}
                    {...f}
                    value={formik.values[f.name]}
                  />
                ))}
              </div>
            </Section>

            <Section
              id={sectionIds[1]}
              title="Section B"
              innerRef={sectionRefs[1]}
            >
              <div className="fieldGrid">
                {fieldConfig[1].fields.map((f) => (
                  <FormField
                    key={f.name}
                    {...f}
                    value={formik.values[f.name]}
                  />
                ))}
              </div>
            </Section>

            <Section
              id={sectionIds[2]}
              title="Section C"
              innerRef={sectionRefs[2]}
            >
              <div className="fieldGrid">
                {fieldConfig[2].fields.map((f) => (
                  <FormField
                    key={f.name}
                    {...f}
                    value={formik.values[f.name]}
                  />
                ))}
              </div>
            </Section>

            <Section
              id={sectionIds[3]}
              title="Section D"
              innerRef={sectionRefs[3]}
            >
              <div className="fieldGrid">
                {fieldConfig[3].fields.map((f) => (
                  <FormField
                    key={f.name}
                    {...f}
                    value={formik.values[f.name]}
                  />
                ))}
              </div>
            </Section>

            <div className="actions">
              <button className="button buttonPrimary" type="submit">
                Submit
              </button>
              <button
                className="button"
                type="button"
                onClick={() => formik.resetForm()}
              >
                Reset
              </button>
            </div>
          </Form>
        </div>
      </div>

    </div>
  );
}

export default function MultiSectionFormPage() {
  const scrollRootRef = useRef(null);
  const sectionRefs = [useRef(null), useRef(null), useRef(null), useRef(null)];

  const sectionIds = useMemo(() => ["A", "B", "C", "D"], []);
  const navItems = useMemo(() => {
    return [
      { id: "A", label: "Section A" },
      { id: "B", label: "Section B" },
      { id: "C", label: "Section C" },
      { id: "D", label: "Section D" },
    ];
  }, []);

  const fieldConfig = useMemo(() => {
    return [
      {
        sectionIndex: 0,
        fields: [
          {
            name: "fullName",
            placeholder: "Full name",
            validator: "required",
            errorMessage: "Please enter your name",
          },
          {
            name: "email",
            placeholder: "Email",
            validator: "email",
          },
        ],
      },
      {
        sectionIndex: 1,
        fields: [
          {
            name: "phone",
            placeholder: "Phone number",
            validator: "phone",
          },
          {
            name: "company",
            placeholder: "Company",
            validator: "required",
          },
        ],
      },
      {
        sectionIndex: 2,
        fields: [
          {
            name: "address",
            placeholder: "Address",
            validator: "required",
          },
          {
            name: "city",
            placeholder: "City",
            validator: "required",
          },
          {
            name: "postalCode",
            placeholder: "Postal code",
            validator: "required",
            errorMessage: "Please enter a postal code",
          },
        ],
      },
      {
        sectionIndex: 3,
        fields: [
          {
            name: "role",
            placeholder: "Role",
            validator: "required",
          },
          {
            name: "website",
            placeholder: "Website",
            validator: "website",
            errorMessage: "Enter a valid website like google.com",
          },
        ],
      },
    ];
  }, []);

  const requiredFieldNames = useMemo(() => {
    return fieldConfig.flatMap((s) => s.fields.map((f) => f.name));
  }, [fieldConfig]);

  const initialValues = useMemo(() => {
    return requiredFieldNames.reduce((acc, name) => {
      acc[name] = "";
      return acc;
    }, {});
  }, [requiredFieldNames]);

  const visitedSections = useCumulativeSectionObserver({
    scrollRootRef,
    sectionRefs,
    sectionIds,
    threshold: 0.5,
  });

  return (
    <Formik
      initialValues={initialValues}
      validateOnChange={false}
      validateOnBlur={false}
      validate={(values) => {
        // Validation logic lives in one place so:
        // - errors exist immediately for auto-trigger checks
        // - BUT the UI only shows them after submit (see FormField).
        const errors = {};
        for (const section of fieldConfig) {
          for (const field of section.fields) {
            const fn = validators[field.validator] ?? validators.required;
            const msg = fn(values[field.name]);
            if (msg) errors[field.name] = msg;
          }
        }
        return errors;
      }}
      onSubmit={() => {
        // Submit only affects submitCount (error visibility).
      }}
    >
      <InnerForm
        scrollRootRef={scrollRootRef}
        sectionRefs={sectionRefs}
        sectionIds={sectionIds}
        navItems={navItems}
        visitedSections={visitedSections}
        fieldConfig={fieldConfig}
        loading={false}
        requiredFieldNames={requiredFieldNames}
      />
    </Formik>
  );
}
