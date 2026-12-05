import { SerializedLink } from "@/types/types";
import LinkFormModal from "./LinkFormModal";

interface EditLinkModalProps {
  link: SerializedLink | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function EditLinkModal({ link, isOpen, onClose, onSuccess }: EditLinkModalProps) {
  if (!link) return null;
  return <LinkFormModal link={link} isOpen={isOpen} onClose={onClose} onSaved={onSuccess} />;
}
