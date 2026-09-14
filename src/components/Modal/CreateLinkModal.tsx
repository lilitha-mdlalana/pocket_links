"use client";
import {
  useDisclosure,
  Button,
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
  IconButton,
  FormErrorMessage,
  Textarea,
  useToast,
  Text,
  Box,
  Select,
} from "@chakra-ui/react";
import { ImPlus } from "react-icons/im";
import { Formik, Form, Field, ErrorMessage } from "formik";
import { createLinkValidationSchema } from "@/utils/validationSchemas";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { T } from "@/styles/tokens";
import { onCategoryChanged } from "@/utils/categoryEvents";

const fieldStyles = {
  bg: T.bg,
  border: "1px solid",
  borderColor: T.border,
  color: T.text,
  fontSize: "sm",
  borderRadius: "6px",
  _placeholder: { color: T.muted },
  _hover: { borderColor: "#2a2a2a" },
  _focus: { borderColor: T.green, boxShadow: "none" },
};

interface CreateLinkModalProps {
  isOpen?: boolean;
  onClose?: () => void;
}

const CreateLinkModal = ({ isOpen: externalIsOpen, onClose: externalOnClose }: CreateLinkModalProps = {}) => {
  const internal = useDisclosure();
  const isControlled = externalIsOpen !== undefined;
  const isOpen = isControlled ? externalIsOpen! : internal.isOpen;
  const onClose = isControlled ? externalOnClose! : internal.onClose;
  const onOpen = internal.onOpen;
  const toast = useToast();
  const router = useRouter();
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch("/api/category");
        if (!response.ok) throw new Error("Failed to fetch categories");
        const data = await response.json();
        setCategories(data);
      } catch (error) {
        toast({
          title: "Error",
          description: `Error fetching categories: ${error instanceof Error ? error.message : "Unknown error"}`,
          status: "error",
          duration: 5000,
          isClosable: true,
        });
      }
    };
    fetchCategories();
    return onCategoryChanged(fetchCategories);
  }, [toast]);

  const initialValues = { title: "", url: "", description: "", categoryId: "" };

  const onSubmit = async (values: typeof initialValues) => {
    try {
      setLoading(true);
      await fetch("/api/link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      toast({
        title: "Link saved",
        position: "top-right",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
      onClose();
      setLoading(false);
      router.reload();
    } catch (error) {
      setLoading(false);
      toast({
        title: "Error",
        description: `Error creating link: ${error instanceof Error ? error.message : "Unknown error"}`,
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    }
  };

  return (
    <>
      {!isControlled && (
        <IconButton
          aria-label="Create Link"
          icon={<ImPlus />}
          onClick={onOpen}
          size="sm"
        />
      )}
      <Modal isOpen={isOpen} onClose={onClose} isCentered>
        <ModalOverlay bg="blackAlpha.700" backdropFilter="blur(4px)" />
        <ModalContent bg={T.surface} border="1px solid" borderColor={T.border} borderRadius="12px" mx={4}>
          <Formik
            initialValues={initialValues}
            onSubmit={onSubmit}
            validationSchema={createLinkValidationSchema}
          >
            {({ errors, touched }) => (
              <Form>
                <ModalHeader
                  fontSize="sm"
                  fontWeight="600"
                  color={T.text}
                  borderBottom="1px solid"
                  borderColor={T.border}
                  py={4}
                >
                  Add link
                </ModalHeader>
                <ModalCloseButton color={T.muted} _hover={{ color: T.text, bg: T.surfaceHover }} top={3} />

                <ModalBody pb={5} pt={4} display="flex" flexDirection="column" gap={4}>
                  <FormControl isInvalid={!!errors.title && touched.title}>
                    <FormLabel fontSize="xs" color={T.muted} mb={1} fontWeight="400">
                      Site name
                    </FormLabel>
                    <Field type="text" name="title" as={Input} placeholder="Google" {...fieldStyles} />
                    <ErrorMessage name="title">
                      {(msg) => <Text fontSize="xs" color="#ef4444" mt={1}>{msg}</Text>}
                    </ErrorMessage>
                  </FormControl>

                  <FormControl isInvalid={!!errors.url && touched.url}>
                    <FormLabel fontSize="xs" color={T.muted} mb={1} fontWeight="400">
                      URL
                    </FormLabel>
                    <Field type="url" name="url" as={Input} placeholder="https://google.com" {...fieldStyles} />
                    <ErrorMessage name="url">
                      {(msg) => <Text fontSize="xs" color="#ef4444" mt={1}>{msg}</Text>}
                    </ErrorMessage>
                  </FormControl>

                  <FormControl isInvalid={!!errors.description && touched.description}>
                    <FormLabel fontSize="xs" color={T.muted} mb={1} fontWeight="400">
                      Description
                    </FormLabel>
                    <Field
                      name="description"
                      as={Textarea}
                      placeholder="What's this link about?"
                      rows={3}
                      resize="none"
                      {...fieldStyles}
                    />
                    <ErrorMessage name="description">
                      {(msg) => <Text fontSize="xs" color="#ef4444" mt={1}>{msg}</Text>}
                    </ErrorMessage>
                  </FormControl>

                  <FormControl isInvalid={!!errors.categoryId && touched.categoryId}>
                    <FormLabel fontSize="xs" color={T.muted} mb={1} fontWeight="400">
                      Tag
                    </FormLabel>
                    <Field name="categoryId">
                      {({ field }: { field: React.InputHTMLAttributes<HTMLSelectElement> }) => (
                        <Box
                          as="select"
                          {...field}
                          bg={T.bg}
                          border="1px solid"
                          borderColor={T.border}
                          color={field.value ? T.text : T.muted}
                          fontSize="sm"
                          borderRadius="6px"
                          px={3}
                          py="8px"
                          w="full"
                          _hover={{ borderColor: "#2a2a2a" }}
                          _focus={{ borderColor: T.green, outline: "none" }}
                          sx={{
                            "& option": { bg: T.surface, color: T.text },
                          }}
                        >
                          <option value="" style={{ color: T.muted }}>Select a tag</option>
                          {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                          ))}
                        </Box>
                      )}
                    </Field>
                    <ErrorMessage name="categoryId">
                      {(msg) => <Text fontSize="xs" color="#ef4444" mt={1}>{msg}</Text>}
                    </ErrorMessage>
                  </FormControl>
                </ModalBody>

                <ModalFooter borderTop="1px solid" borderColor={T.border} py={3} gap={2}>
                  <Button
                    onClick={onClose}
                    type="button"
                    variant="ghost"
                    size="sm"
                    color={T.muted}
                    border="1px solid"
                    borderColor={T.border}
                    borderRadius="6px"
                    _hover={{ color: T.text, bg: T.surfaceHover }}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    bg={T.green}
                    color="#0b0b0b"
                    fontWeight="700"
                    size="sm"
                    borderRadius="6px"
                    isLoading={loading}
                    loadingText="Saving…"
                    isDisabled={loading}
                    _hover={{ bg: "#a3e635" }}
                    transition="background 0.15s"
                  >
                    Save link
                  </Button>
                </ModalFooter>
              </Form>
            )}
          </Formik>
        </ModalContent>
      </Modal>
    </>
  );
};

export default CreateLinkModal;
