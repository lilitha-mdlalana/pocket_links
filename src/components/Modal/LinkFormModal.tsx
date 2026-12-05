import {
  Box,
  Button,
  Flex,
  FormControl,
  FormLabel,
  Input,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Text,
  Textarea,
  useToast,
} from "@chakra-ui/react";
import { ErrorMessage, Field, Form, Formik, type FieldProps, type FormikHelpers } from "formik";
import { useEffect, useRef, useState } from "react";
import { T } from "@/styles/tokens";
import { linkValidationSchema } from "@/utils/validationSchemas";
import { emitCategoryChanged, onCategoryChanged } from "@/utils/categoryEvents";
import { getDomain, normalizeUrl } from "@/utils/linkHelpers";
import { SerializedLink } from "@/types/types";

const NEW_CATEGORY = "__new__";

export const fieldStyles = {
  bg: T.bg,
  border: "1px solid",
  borderColor: T.inputBorder,
  color: T.text,
  fontSize: "sm",
  borderRadius: "6px",
  _placeholder: { color: T.muted },
  _hover: { borderColor: T.inputBorderHover },
  _focusVisible: { borderColor: T.focus, boxShadow: `0 0 0 1px ${T.focus}` },
  _invalid: { borderColor: T.danger, boxShadow: "none" },
};

type Category = { id: string; name: string };

type Values = {
  url: string;
  title: string;
  description: string;
  categoryId: string;
};

interface LinkFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  /** When given, the form edits this link; otherwise it creates one. */
  link?: SerializedLink | null;
  onSaved?: () => void;
}

function FieldLabel({ children, optional }: { children: React.ReactNode; optional?: boolean }) {
  return (
    <FormLabel fontSize="xs" color={T.muted} mb={1} fontWeight="500">
      {children}
      {optional && (
        <Text as="span" fontWeight="400" ml={1.5}>
          optional
        </Text>
      )}
    </FormLabel>
  );
}

function FieldError({ name }: { name: keyof Values }) {
  return (
    <ErrorMessage name={name}>
      {(msg) => (
        <Text fontSize="xs" color={T.danger} mt={1.5} role="alert">
          {msg}
        </Text>
      )}
    </ErrorMessage>
  );
}

async function readMessage(res: Response, fallback: string) {
  const data = await res.json().catch(() => ({}));
  return (data?.message as string) || fallback;
}

export default function LinkFormModal({ isOpen, onClose, link, onSaved }: LinkFormModalProps) {
  const isEdit = !!link;
  const toast = useToast();
  const urlRef = useRef<HTMLInputElement>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesFailed, setCategoriesFailed] = useState(false);
  const [creatingCategory, setCreatingCategory] = useState(false);
  const [newCategory, setNewCategory] = useState("");
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [categoryBusy, setCategoryBusy] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch("/api/category");
        if (!res.ok) throw new Error();
        setCategories(await res.json());
        setCategoriesFailed(false);
      } catch {
        setCategoriesFailed(true);
      }
    };
    fetchCategories();
    return onCategoryChanged(fetchCategories);
  }, []);

  // Reset the inline category editor whenever the modal reopens.
  useEffect(() => {
    if (isOpen) {
      setCreatingCategory(false);
      setNewCategory("");
      setCategoryError(null);
    }
  }, [isOpen]);

  const initialValues: Values = {
    url: link?.url ?? "",
    title: link?.title ?? "",
    description: link?.description ?? "",
    categoryId: link?.category?.id ?? "",
  };

  const createCategory = async (setFieldValue: (field: string, value: string) => void) => {
    const name = newCategory.trim();
    if (!name) return setCategoryError("Name the category first");
    if (name.length > 50) return setCategoryError("Keep it under 50 characters");

    const existing = categories.find((c) => c.name.toLowerCase() === name.toLowerCase());
    if (existing) {
      setFieldValue("categoryId", existing.id);
      setCreatingCategory(false);
      setNewCategory("");
      return;
    }

    setCategoryBusy(true);
    setCategoryError(null);
    try {
      const res = await fetch("/api/category", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      if (!res.ok) {
        setCategoryError(await readMessage(res, "Couldn't create that category. Try again."));
        return;
      }
      const created: Category = await res.json();
      setCategories((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
      setFieldValue("categoryId", created.id);
      setCreatingCategory(false);
      setNewCategory("");
      emitCategoryChanged();
    } catch {
      setCategoryError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setCategoryBusy(false);
    }
  };

  const onSubmit = async (values: Values, helpers: FormikHelpers<Values>) => {
    helpers.setStatus(undefined);
    const url = normalizeUrl(values.url);
    const payload = {
      url,
      title: values.title.trim() || getDomain(url),
      description: values.description.trim(),
      categoryId: values.categoryId || null,
    };

    try {
      const res = await fetch(isEdit ? `/api/link/${link!.id}` : "/api/link", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.status === 409) {
        helpers.setFieldError("url", "You've already saved this link. Search for it to find it.");
        return;
      }
      if (!res.ok) {
        helpers.setStatus(
          await readMessage(res, isEdit ? "Couldn't save your changes." : "Couldn't save this link."),
        );
        return;
      }

      toast({ title: isEdit ? "Changes saved" : "Link saved", status: "success", duration: 2500 });
      emitCategoryChanged();
      onClose();
      onSaved?.();
    } catch {
      helpers.setStatus("Couldn't reach the server. Check your connection and try again.");
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered initialFocusRef={urlRef}>
      <ModalOverlay />
      <ModalContent bg={T.surface} border="1px solid" borderColor={T.border} borderRadius="8px" mx={4}>
        <Formik
          initialValues={initialValues}
          enableReinitialize
          validationSchema={linkValidationSchema}
          onSubmit={onSubmit}
        >
          {({ errors, touched, values, status, isSubmitting, setFieldValue }) => (
            <Form noValidate>
              <ModalHeader
                as="h2"
                fontSize="sm"
                fontWeight="600"
                color={T.text}
                borderBottom="1px solid"
                borderColor={T.border}
                py={4}
              >
                {isEdit ? "Edit link" : "Add link"}
              </ModalHeader>
              <ModalCloseButton color={T.muted} _hover={{ color: T.text, bg: T.surfaceHover }} top={3} />

              <ModalBody pb={5} pt={4} display="flex" flexDirection="column" gap={4}>
                <FormControl isInvalid={!!errors.url && touched.url}>
                  <FieldLabel>URL</FieldLabel>
                  <Field name="url">
                    {({ field, form }: FieldProps<string>) => (
                      <Input
                        {...field}
                        onBlur={(e) => {
                          const fixed = normalizeUrl(e.target.value);
                          if (fixed !== e.target.value) form.setFieldValue("url", fixed, false);
                          field.onBlur(e);
                        }}
                        ref={urlRef}
                        type="url"
                        inputMode="url"
                        autoComplete="off"
                        placeholder="https://"
                        {...fieldStyles}
                      />
                    )}
                  </Field>
                  <FieldError name="url" />
                </FormControl>

                <FormControl isInvalid={!!errors.title && touched.title}>
                  <FieldLabel optional>Title</FieldLabel>
                  <Field
                    name="title"
                    as={Input}
                    autoComplete="off"
                    placeholder={values.url ? getDomain(normalizeUrl(values.url)) : "Uses the site's domain if left blank"}
                    {...fieldStyles}
                  />
                  <FieldError name="title" />
                </FormControl>

                <FormControl isInvalid={!!errors.description && touched.description}>
                  <FieldLabel optional>Description</FieldLabel>
                  <Field
                    name="description"
                    as={Textarea}
                    placeholder="A note so you remember why you saved it"
                    rows={2}
                    resize="none"
                    {...fieldStyles}
                  />
                  <FieldError name="description" />
                </FormControl>

                <FormControl isInvalid={!!categoryError}>
                  <FieldLabel optional>Category</FieldLabel>
                  {creatingCategory ? (
                    <>
                      <Flex gap={2}>
                        <Input
                          autoFocus
                          value={newCategory}
                          maxLength={50}
                          placeholder="New category name"
                          aria-label="New category name"
                          onChange={(e) => {
                            setNewCategory(e.target.value);
                            setCategoryError(null);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              createCategory(setFieldValue);
                            }
                            if (e.key === "Escape") {
                              e.stopPropagation();
                              setCreatingCategory(false);
                            }
                          }}
                          {...fieldStyles}
                        />
                        <Button
                          size="md"
                          fontSize="sm"
                          flexShrink={0}
                          bg={T.surfaceHover}
                          color={T.text}
                          border="1px solid"
                          borderColor={T.inputBorder}
                          borderRadius="6px"
                          _hover={{ borderColor: T.inputBorderHover }}
                          isLoading={categoryBusy}
                          onClick={() => createCategory(setFieldValue)}
                        >
                          Create
                        </Button>
                        <Button
                          size="md"
                          fontSize="sm"
                          variant="ghost"
                          flexShrink={0}
                          color={T.muted}
                          _hover={{ color: T.text, bg: T.surfaceHover }}
                          onClick={() => {
                            setCreatingCategory(false);
                            setCategoryError(null);
                          }}
                        >
                          Cancel
                        </Button>
                      </Flex>
                      {categoryError && (
                        <Text fontSize="xs" color={T.danger} mt={1.5} role="alert">
                          {categoryError}
                        </Text>
                      )}
                    </>
                  ) : (
                    <>
                      <Box
                        as="select"
                        name="categoryId"
                        value={values.categoryId}
                        onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                          if (e.target.value === NEW_CATEGORY) {
                            setCreatingCategory(true);
                            return;
                          }
                          setFieldValue("categoryId", e.target.value);
                        }}
                        bg={T.bg}
                        border="1px solid"
                        borderColor={T.inputBorder}
                        color={values.categoryId ? T.text : T.muted}
                        fontSize="sm"
                        borderRadius="6px"
                        px={3}
                        h="40px"
                        w="full"
                        cursor="pointer"
                        _hover={{ borderColor: T.inputBorderHover }}
                        _focusVisible={{ borderColor: T.focus, boxShadow: `0 0 0 1px ${T.focus}`, outline: "none" }}
                        sx={{ "& option": { bg: T.surface, color: T.text } }}
                      >
                        <option value="">No category</option>
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                        <option value={NEW_CATEGORY}>+ New category…</option>
                      </Box>
                      {categoriesFailed && (
                        <Text fontSize="xs" color={T.muted} mt={1.5}>
                          Couldn&rsquo;t load your categories. You can still save the link without one.
                        </Text>
                      )}
                    </>
                  )}
                </FormControl>

                {status && (
                  <Box
                    role="alert"
                    border="1px solid"
                    borderColor={T.danger}
                    borderRadius="6px"
                    px={3}
                    py={2}
                  >
                    <Text fontSize="sm" color={T.text}>
                      {status}
                    </Text>
                  </Box>
                )}
              </ModalBody>

              <ModalFooter borderTop="1px solid" borderColor={T.border} py={3} gap={2}>
                <Button
                  onClick={onClose}
                  type="button"
                  variant="ghost"
                  size="sm"
                  color={T.text}
                  border="1px solid"
                  borderColor={T.controlBorder}
                  borderRadius="6px"
                  _hover={{ bg: T.surfaceHover }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  bg={T.accent}
                  color={T.onAccent}
                  fontWeight="700"
                  size="sm"
                  borderRadius="6px"
                  isLoading={isSubmitting}
                  loadingText="Saving…"
                  isDisabled={creatingCategory}
                  _hover={{ bg: T.accentHover }}
                  transition="background 0.15s"
                >
                  {isEdit ? "Save changes" : "Save link"}
                </Button>
              </ModalFooter>
            </Form>
          )}
        </Formik>
      </ModalContent>
    </Modal>
  );
}
