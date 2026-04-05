import {
  Avatar,
  Box,
  Flex,
  Tag,
  Text,
  Heading,
  IconButton,
  TagLabel,
  Divider,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
} from "@chakra-ui/react";
import { FiMoreVertical } from "react-icons/fi";
import { MdEdit, MdPushPin, MdArchive, MdOpenInNew, MdCalendarToday, MdDelete } from "react-icons/md";

interface LinkCardProps {
  title: string;
  description: string;
  linkUrl: string;
  category: string;
  isPinned?: boolean;
  createdAt?: string;
  onEdit: () => void;
  onPin: () => void;
  onDelete?: () => void;
  onArchive?: () => void;
}

function formatDate(isoDate: string): string {
  try {
    const d = new Date(isoDate);
    return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  } catch {
    return "";
  }
}

export const LinkCard = ({
  title,
  description,
  category,
  linkUrl,
  isPinned = false,
  createdAt,
  onEdit,
  onPin,
  onDelete,
  onArchive,
}: LinkCardProps) => {
  return (
    <Box
      w="100%"
      maxW="345px"
      p={8}
      borderWidth="1px"
      borderRadius="md"
      boxShadow="md"
      bg="white"
      _hover={{ transform: "translateY(-2px)", boxShadow: "lg" }}
      transition="all 0.2s"
    >
      <Flex direction="column" gap={2}>
        <Flex align="start" gap={2} justify="space-between">
          <Avatar
            size="sm"
            name="Site Icon"
            src={`https://www.google.com/s2/favicons?sz=64&domain_url=${linkUrl}`}
            borderRadius="md"
            flexShrink={0}
          />
          <Flex direction="column" gap={2}>
            <Heading
              size="md"
              mb={2}
              noOfLines={2}
              flex={1}
            >
              {title}
              <Text fontSize="8px" color="gray.500" noOfLines={1} wordBreak="break-all">{linkUrl}</Text>
            </Heading>
          </Flex>
          <Menu>
            <MenuButton
              as={IconButton}
              aria-label="Link options"
              icon={<FiMoreVertical />}
              size="sm"
              variant="ghost"
              flexShrink={0}
            />
            <MenuList>
              <MenuItem
                icon={<MdOpenInNew />}
                onClick={() => window.open(linkUrl, "_blank", "noopener,noreferrer")}
              >
                Open in new tab
              </MenuItem>
              <MenuItem icon={<MdDelete />} onClick={() => onDelete?.()} color="red.500">
                Delete
              </MenuItem>
              <MenuItem icon={<MdArchive />} onClick={() => onArchive?.()}>
                Archive
              </MenuItem>
              <MenuItem icon={<MdEdit />} onClick={onEdit}>
                Edit
              </MenuItem>
            </MenuList>
          </Menu>
        </Flex>
        <Divider />
        <Text noOfLines={3} color="gray.600" fontSize="sm">
          {description}
        </Text>
      </Flex>

      <Flex direction="column" mt={4} gap={2}>
        <Tag size={"md"} variant="solid" colorScheme="purple" borderRadius="sm" w="fit-content">
          <TagLabel>{category}</TagLabel>
        </Tag>
        <Divider />
        <Flex align="center" gap={3}>
          {createdAt && (
            <Flex align="center" gap={1.5} color="gray.500" fontSize="sm">
              <Box as={MdCalendarToday} boxSize={3.5} />
              <Text>{formatDate(createdAt)}</Text>
            </Flex>
          )}
          <IconButton
            aria-label={isPinned ? "Unpin" : "Pin"}
            icon={<MdPushPin />}
            size="sm"
            variant="ghost"
            colorScheme={isPinned ? "purple" : "gray"}
            onClick={onPin}
          />
        </Flex>
      </Flex>
    </Box>
  );
};
