"use client";

import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalCloseButton,
  ModalBody,
  FormControl,
  FormLabel,
  Input,
  ModalFooter,
  Button,
  FormErrorMessage,
  Textarea,
} from "@chakra-ui/react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import { useEffect, useState } from "react";
import { createLinkValidationSchema } from "@/utils/validationSchemas";
import { useEditLink } from "@/hooks/useEditLink";
import { SerializedLink } from "@/types/types";
import { onCategoryChanged } from "@/utils/categoryEvents";

interface EditLinkModalProps {
  link: SerializedLink | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function EditLinkModal({
  link,
  isOpen,
  onClose,
  onSuccess,
}: EditLinkModalProps) {
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const { updateLink, isUpdating } = useEditLink({
    onSuccess: () => {
      onClose();
      onSuccess?.();
    },
  });

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch("/api/category");
        if (response.ok) {
          const data = await response.json();
          setCategories(data);
        }
      } catch {
        // ignore
      }
    };
    fetchCategories();
    return onCategoryChanged(fetchCategories);
  }, []);

  if (!link) return null;

  const initialValues = {
    title: link.title ?? "",
    url: link.url,
    description: link.description ?? "",
    categoryId: link.category?.id ?? "",
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <ModalOverlay />
      <ModalContent>
        <Formik
          initialValues={initialValues}
          enableReinitialize
          validationSchema={createLinkValidationSchema}
          onSubmit={async (values) => {
            await updateLink(link.id, {
              title: values.title || undefined,
              url: values.url,
              description: values.description || undefined,
              categoryId: values.categoryId || null,
            });
          }}
        >
          {({ errors, touched }) => (
            <Form>
              <ModalHeader>Edit Link</ModalHeader>
              <ModalCloseButton />
              <ModalBody pb={6}>
                <FormControl isInvalid={!!errors.title && touched.title}>
                  <FormLabel>Site Name</FormLabel>
                  <Field type="text" name="title" as={Input} placeholder="Google" />
                  <ErrorMessage name="title" component={FormErrorMessage} />
                </FormControl>

                <FormControl mt={4} isInvalid={!!errors.url && touched.url}>
                  <FormLabel>URL</FormLabel>
                  <Field
                    type="url"
                    name="url"
                    as={Input}
                    placeholder="https://google.com"
                  />
                  <ErrorMessage name="url" component={FormErrorMessage} />
                </FormControl>

                <FormControl
                  mt={4}
                  isInvalid={!!errors.description && touched.description}
                >
                  <FormLabel>Description</FormLabel>
                  <Field
                    name="description"
                    as={Textarea}
                    placeholder="Description"
                  />
                  <ErrorMessage
                    name="description"
                    component={FormErrorMessage}
                  />
                </FormControl>

                <FormControl
                  mt={4}
                  isInvalid={!!errors.categoryId && touched.categoryId}
                >
                  <FormLabel>Tag</FormLabel>
                  <Field name="categoryId" as="select">
                    <option value="">Select a tag</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </Field>
                  <ErrorMessage
                    name="categoryId"
                    component={FormErrorMessage}
                  />
                </FormControl>
              </ModalBody>

              <ModalFooter>
                <Button
                  colorScheme="blue"
                  mr={3}
                  type="submit"
                  isLoading={isUpdating}
                  loadingText="Saving..."
                  isDisabled={isUpdating}
                >
                  Save
                </Button>
                <Button onClick={onClose} type="button">
                  Cancel
                </Button>
              </ModalFooter>
            </Form>
          )}
        </Formik>
      </ModalContent>
    </Modal>
  );
}
