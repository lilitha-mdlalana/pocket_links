import { Box, Flex, IconButton, Menu, MenuButton, MenuList, MenuItem, Text } from "@chakra-ui/react";
import { FiMoreVertical } from "react-icons/fi";
import { MdEdit, MdPushPin, MdOpenInNew, MdDelete } from "react-icons/md";
import { useState } from "react";
import { T, type Tint } from "@/styles/tokens";
import Mark from "@/components/Brand/Mark";
import { coarseTarget, focusRing, revealStyles } from "@/styles/interaction";
import { getInitials, getAvatarColor, getDomain, formatDate, getReadableTextColor } from "@/utils/linkHelpers";
import NextLink from "next/link";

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
  /** Where the category chip links to. Leave out to hide the chip (e.g. on that category's own page). */
  categoryHref?: string;
  /** Disables the pin button while a pin request is running. */
  isPinBusy?: boolean;
  /** The category's tint, for its tag. */
  tint?: Tint;
}

function TitleLink({
  linkUrl,
  title,
  domain,
  meta,
  titleLines = 1,
  hint,
  marked = false,
  ...rest
}: {
  linkUrl: string;
  title: string;
  domain: string;
  /** Extra details shown after the domain only where the row hides their columns. */
  meta?: React.ReactNode;
  /** Lines the title may wrap to: one in rows, two on grid covers. */
  titleLines?: number;
  /** Shown on hover. Rows have no description column, so it lives here. */
  hint?: string;
  /** Pinned links wear the highlighter on their title. */
  marked?: boolean;
} & React.ComponentProps<typeof Flex>) {
  return (
    <Flex
      as="a"
      href={linkUrl}
      target="_blank"
      rel="noopener noreferrer"
      align="center"
      gap={3}
      minW={0}
      borderRadius="6px"
      _focusVisible={focusRing}
      sx={{ "&:hover .link-title": { textDecoration: "underline", textUnderlineOffset: "3px" } }}
      {...rest}
    >
      <FaviconAvatar linkUrl={linkUrl} title={title} />
      <Box minW={0} overflow="hidden">
        <Text className="link-title" fontSize="sm" fontWeight="600" color={T.text} noOfLines={titleLines} title={hint || title}>
          {marked ? <Mark>{title}</Mark> : title}
        </Text>
        <Text fontSize="xs" color={T.muted} noOfLines={1}>
          {domain}
          {meta}
        </Text>
      </Box>
    </Flex>
  );
}

function FaviconAvatar({ linkUrl, title }: { linkUrl: string; title: string }) {
  const [imgError, setImgError] = useState(false);
  const initials = getInitials(title || "?");
  const avatarColor = getAvatarColor(title || "?");
  const domain = getDomain(linkUrl);

  return (
    <Flex
      w="32px"
      h="32px"
      borderRadius="6px"
      bg={imgError ? avatarColor : T.surfaceHover}
      border="1px solid"
      borderColor={T.border}
      align="center"
      justify="center"
      flexShrink={0}
      overflow="hidden"
    >
      {!imgError ? (
        <img
          src={`https://www.google.com/s2/favicons?sz=64&domain=${encodeURIComponent(domain)}`}
          alt=""
          width="18"
          height="18"
          onError={() => setImgError(true)}
          style={{ borderRadius: "2px" }}
        />
      ) : (
        <Text fontSize="11px" fontWeight="700" color={getReadableTextColor(avatarColor)} lineHeight={1}>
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
  isPinBusy,
}: Pick<LinkCardProps, "linkUrl" | "isPinned" | "onPin" | "onEdit" | "onDelete" | "isPinBusy">) {
  return (
    <Flex align="center" gap={0.5}>
      <IconButton
        aria-label={isPinned ? "Unpin link" : "Pin link"}
        aria-pressed={isPinned}
        title={isPinned ? "Pinned. Click to unpin" : "Pin"}
        icon={<MdPushPin />}
        size="xs"
        variant="ghost"
        color={isPinned ? T.text : T.muted}
        _hover={{ color: T.text, bg: T.surfaceHover }}
        onClick={onPin}
        isDisabled={isPinBusy}
        _disabled={{ opacity: 0.5, cursor: "progress" }}
        _focusVisible={focusRing}
        sx={{ ...revealStyles(isPinned), ...coarseTarget }}
      />
      <Menu>
        <MenuButton
          as={IconButton}
          aria-label="More actions"
          icon={<FiMoreVertical />}
          size="xs"
          variant="ghost"
          color={T.muted}
          _hover={{ color: T.text, bg: T.surfaceHover }}
          _focusVisible={focusRing}
          sx={coarseTarget}
        />
        <MenuList bg={T.surface} borderColor={T.border} minW="150px" py={1}>
          <MenuItem
            icon={<MdOpenInNew />}
            onClick={() => window.open(linkUrl, "_blank", "noopener,noreferrer")}
            bg="transparent"
            color={T.text}
            fontSize="sm"
            _hover={{ bg: T.surfaceHover }}
          >
            Open
          </MenuItem>
          <MenuItem
            icon={<MdEdit />}
            onClick={onEdit}
            bg="transparent"
            color={T.text}
            fontSize="sm"
            _hover={{ bg: T.surfaceHover }}
          >
            Edit
          </MenuItem>
          <MenuItem
            icon={<MdDelete />}
            onClick={() => onDelete?.()}
            bg="transparent"
            color={T.danger}
            fontSize="sm"
            _hover={{ bg: T.surfaceHover }}
          >
            Delete
          </MenuItem>
        </MenuList>
      </Menu>
    </Flex>
  );
}

// The category as a pastel tag, linking to its page.
function CategoryTag({ name, href, tint }: { name: string; href: string; tint?: Tint }) {
  return (
    <Text
      as={NextLink}
      href={href}
      display="inline-block"
      maxW="full"
      overflow="hidden"
      textOverflow="ellipsis"
      whiteSpace="nowrap"
      verticalAlign="middle"
      fontSize="12px"
      fontWeight="500"
      lineHeight="18px"
      px="8px"
      bg={tint?.fill ?? T.accentSoft}
      color={tint?.text ?? T.text}
      borderRadius="3px 7px 3px 7px"
      _hover={{ textDecoration: "underline" }}
      _focusVisible={focusRing}
      sx={{ "@media (pointer: coarse)": { lineHeight: "28px" } }}
    >
      {name}
    </Text>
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
  categoryHref,
  isPinBusy = false,
  tint,
}: LinkCardProps) => {
  const domain = getDomain(linkUrl);
  const date = createdAt ? formatDate(createdAt) : "";

  if (variant === "grid") {
    return (
      <Flex
        direction="column"
        bg={T.surface}
        border="1px solid"
        borderColor={T.border}
        borderRadius="7px"
        p={4}
        _hover={{ borderColor: T.borderHover }}
        transition="border-color 0.15s"
        role="group"
        h="full"
      >
        <Flex gap={2.5} align="flex-start" mb={3} justify="space-between">
          <Box flex={1} minW={0}>
            <TitleLink linkUrl={linkUrl} title={title} domain={domain} titleLines={2} marked={isPinned} />
          </Box>
          <Box flexShrink={0}>
            <ActionsMenu
              linkUrl={linkUrl}
              isPinned={isPinned}
              onPin={onPin}
              onEdit={onEdit}
              onDelete={onDelete}
              isPinBusy={isPinBusy}
            />
          </Box>
        </Flex>

        <Text fontSize="sm" color={T.muted} noOfLines={3} flex={1} mb={4}>
          {description}
        </Text>

        <Flex align="center" justify="space-between" gap={3}>
          <Box minW={0}>{category && categoryHref && <CategoryTag name={category} href={categoryHref} tint={tint} />}</Box>
          <Text fontSize="xs" color={T.muted} fontFamily="mono" flexShrink={0}>
            {date}
          </Text>
        </Flex>
      </Flex>
    );
  }

  return (
    <Flex
      align="center"
      gap={3}
      px={{ base: 4, md: 6 }}
      py="10px"
      borderBottom="1px solid"
      borderColor={T.border}
      bg={T.bg}
      _hover={{ bg: T.rowHover }}
      transition="background 0.1s"
      role="group"
    >
      <TitleLink
        linkUrl={linkUrl}
        title={title}
        domain={domain}
        hint={description ? `${title}\n${description}` : title}
        marked={isPinned}
        flex={1}
        minW={0}
        meta={
          <>
            {category && categoryHref && (
              <Box as="span" display={{ base: "inline", sm: "none" }}>
                {" "}
                <Box
                  as="span"
                  ml="4px"
                  px="6px"
                  fontSize="11px"
                  fontWeight="500"
                  bg={tint?.fill ?? T.accentSoft}
                  color={tint?.text ?? T.text}
                  borderRadius="3px 7px 3px 7px"
                  whiteSpace="nowrap"
                >
                  {category}
                </Box>
              </Box>
            )}
            {date && (
              <Box as="span" display={{ base: "inline", lg: "none" }}>
                {" · "}
                {date}
              </Box>
            )}
          </>
        }
      />

      {categoryHref && (
        <Box w="132px" flexShrink={0} display={{ base: "none", sm: "block" }}>
          {category && <CategoryTag name={category} href={categoryHref} tint={tint} />}
        </Box>
      )}

      <Text
        fontSize="xs"
        color={T.muted}
        fontFamily="mono"
        flexShrink={0}
        minW="64px"
        whiteSpace="nowrap"
        textAlign="right"
        display={{ base: "none", lg: "block" }}
      >
        {date}
      </Text>

      <Box flexShrink={0}>
        <ActionsMenu
          linkUrl={linkUrl}
          isPinned={isPinned}
          onPin={onPin}
          onEdit={onEdit}
          onDelete={onDelete}
          isPinBusy={isPinBusy}
        />
      </Box>
    </Flex>
  );
};
