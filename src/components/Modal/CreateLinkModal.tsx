import { useRouter } from "next/router";
import LinkFormModal from "./LinkFormModal";

interface CreateLinkModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CreateLinkModal({ isOpen, onClose }: CreateLinkModalProps) {
  const router = useRouter();
  return (
    <LinkFormModal
      isOpen={isOpen}
      onClose={onClose}
      onSaved={() => router.replace(router.asPath)}
    />
  );
}
