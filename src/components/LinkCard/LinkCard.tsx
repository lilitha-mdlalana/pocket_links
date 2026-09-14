import { Box, Flex, IconButton, Menu, MenuButton, MenuList, MenuItem, Text } from "@chakra-ui/react";
import { FiMoreVertical } from "react-icons/fi";
import { MdEdit, MdPushPin, MdOpenInNew, MdDelete } from "react-icons/md";
import { useState } from "react";
import { T } from "@/styles/tokens";
import { getInitials, getAvatarColor, getDomain, formatDate } from "@/utils/linkHelpers";

interface LinkCardProps {
  title: string;
  description: string;
  linkUrl: string;
  category: string;
  isPinned?: boolean;
  createdAt?: string;
  variant?: "row" | "grid";
  onEdit: () => void;
  onPin: () => void;
  onDelete?: () => void;
  onArchive?: () => void;
  onCategoryClick?: () => void;
}

function FaviconAvatar({ linkUrl, title }: { linkUrl: string; title: string }) {
  const [imgError, setImgError] = useState(false);
  const initials = getInitials(title || "?");
  const avatarColor = getAvatarColor(title || "?");

  return (
    <Flex
      w="32px"
      h="32px"
      borderRadius="6px"
      bg={imgError ? avatarColor : "#1a1a1a"}
      border="1px solid"
      borderColor={T.border}
      align="center"
      justify="center"
      flexShrink={0}
      overflow="hidden"
    >
      {!imgError ? (
        <img
          src={`https://www.google.com/s2/favicons?sz=64&domain_url=${linkUrl}`}
          alt=""
          width="18"
          height="18"
          onError={() => setImgError(true)}
          style={{ borderRadius: "2px" }}
        />
      ) : (
        <Text fontSize="11px" fontWeight="700" color="white" lineHeight={1}>
          {initials}
        </Text>
      )}
    </Flex>
  );
}

function ActionsMenu({
  linkUrl,
  isPinned,
  onPin,
  onEdit,
  onDelete,
}: Pick<LinkCardProps, "linkUrl" | "isPinned" | "onPin" | "onEdit" | "onDelete">) {
  return (
    <Flex align="center" gap={0.5}>
      <IconButton
        aria-label={isPinned ? "Unpin" : "Pin"}
        icon={<MdPushPin />}
        size="xs"
        variant="ghost"
        color={isPinned ? T.green : T.muted}
        _hover={{ color: T.text, bg: T.surface }}
        onClick={onPin}
      />
      <Menu>
        <MenuButton
          as={IconButton}
          aria-label="More options"
          icon={<FiMoreVertical />}
          size="xs"
          variant="ghost"
          color={T.muted}
          _hover={{ color: T.text, bg: T.surface }}
        />
        <MenuList bg={T.surface} borderColor={T.border} minW="150px" py={1}>
          <MenuItem
            icon={<MdOpenInNew />}
            onClick={() => window.open(linkUrl, "_blank", "noopener,noreferrer")}
            bg="transparent"
            color={T.text}
            fontSize="sm"
            _hover={{ bg: "#1f1f1f" }}
          >
            Open
          </MenuItem>
          <MenuItem
            icon={<MdEdit />}
            onClick={onEdit}
            bg="transparent"
            color={T.text}
            fontSize="sm"
            _hover={{ bg: "#1f1f1f" }}
          >
            Edit
          </MenuItem>
          <MenuItem
            icon={<MdDelete />}
            onClick={() => onDelete?.()}
            bg="transparent"
            color="#ef4444"
            fontSize="sm"
            _hover={{ bg: "#1f1f1f" }}
          >
            Delete
          </MenuItem>
        </MenuList>
      </Menu>
    </Flex>
  );
}

export const LinkCard = ({
  title,
  description,
  category,
  linkUrl,
  isPinned = false,
  createdAt,
  variant = "row",
  onEdit,
  onPin,
  onDelete,
  onCategoryClick,
}: LinkCardProps) => {
  const domain = getDomain(linkUrl);
  const date = createdAt ? formatDate(createdAt) : "";

  if (variant === "grid") {
    return (
      <Box
        bg={T.surface}
        border="1px solid"
        borderColor={T.border}
        borderRadius="10px"
        p={4}
        _hover={{ borderColor: "#2a2a2a" }}
        transition="border-color 0.15s"
        role="group"
        h="full"
        display="flex"
        flexDirection="column"
      >
        <Flex gap={2.5} align="center" mb={3} justify="space-between">
          <Flex align="center" gap={2.5} overflow="hidden" flex={1}>
            <FaviconAvatar linkUrl={linkUrl} title={title} />
            <Box overflow="hidden">
              <Text fontSize="sm" fontWeight="600" color={T.text} noOfLines={1}>
                {title}
              </Text>
              <Text fontSize="xs" color={T.muted} noOfLines={1}>
                {domain}
              </Text>
            </Box>
          </Flex>
          <Box
            opacity={0}
            _groupHover={{ opacity: 1 }}
            transition="opacity 0.15s"
            flexShrink={0}
          >
            <ActionsMenu
              linkUrl={linkUrl}
              isPinned={isPinned}
              onPin={onPin}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          </Box>
        </Flex>

        <Text fontSize="sm" color={T.muted} noOfLines={3} flex={1} mb={3}>
          {description || "No description"}
        </Text>

        <Flex align="center" justify="space-between">
          <Box
            px="8px"
            py="2px"
            border="1px solid"
            borderColor={T.border}
            borderRadius="4px"
            cursor={onCategoryClick ? "pointer" : "default"}
            onClick={onCategoryClick}
            _hover={onCategoryClick ? { borderColor: "#84cc16" } : undefined}
            transition="border-color 0.15s"
          >
            <Text fontSize="11px" color={T.muted}>
              {category}
            </Text>
          </Box>
          <Text fontSize="xs" color={T.muted} fontFamily="monospace">
            {date}
          </Text>
        </Flex>
      </Box>
    );
  }

  return (
    <Flex
      align="center"
      px={4}
      py="10px"
      borderBottom="1px solid"
      borderColor={T.border}
      gap={3}
      bg={T.bg}
      _hover={{ bg: T.rowHover }}
      transition="background 0.1s"
      role="group"
    >
      <FaviconAvatar linkUrl={linkUrl} title={title} />

      <Box w={{ base: "120px", md: "160px" }} flexShrink={0} overflow="hidden">
        <Text fontSize="sm" fontWeight="600" color={T.text} noOfLines={1}>
          {title}
        </Text>
        <Text fontSize="xs" color={T.muted} noOfLines={1}>
          {domain}
        </Text>
      </Box>

      <Text
        fontSize="sm"
        color={T.muted}
        flex={1}
        noOfLines={1}
        overflow="hidden"
        display={{ base: "none", md: "block" }}
      >
        {description}
      </Text>

      <Box
        px="8px"
        py="2px"
        border="1px solid"
        borderColor={T.border}
        borderRadius="4px"
        flexShrink={0}
        display={{ base: "none", sm: "block" }}
        cursor={onCategoryClick ? "pointer" : "default"}
        onClick={onCategoryClick}
        _hover={onCategoryClick ? { borderColor: "#84cc16" } : undefined}
        transition="border-color 0.15s"
      >
        <Text fontSize="11px" color={T.muted}>
          {category}
        </Text>
      </Box>

      <Text
        fontSize="xs"
        color={T.muted}
        fontFamily="monospace"
        flexShrink={0}
        w="64px"
        textAlign="right"
        display={{ base: "none", lg: "block" }}
      >
        {date}
      </Text>

      <Box
        flexShrink={0}
        opacity={0}
        _groupHover={{ opacity: 1 }}
        transition="opacity 0.15s"
      >
        <ActionsMenu
          linkUrl={linkUrl}
          isPinned={isPinned}
          onPin={onPin}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      </Box>
    </Flex>
  );
};
