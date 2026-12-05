import { IconButton } from "@chakra-ui/react";
import { MdGridView, MdViewList } from "react-icons/md";
import { T } from "@/styles/tokens";
import { coarseTarget, focusRing } from "@/styles/interaction";
import type { ViewMode } from "@/hooks/useViewMode";

export default function ViewToggle({ mode, onChange }: { mode: ViewMode; onChange: (m: ViewMode) => void }) {
  const button = (value: ViewMode, label: string, icon: React.ReactElement) => (
    <IconButton
      aria-label={label}
      aria-pressed={mode === value}
      icon={icon}
      size="xs"
      variant="ghost"
      color={mode === value ? T.text : T.muted}
      bg={mode === value ? T.surfaceHover : "transparent"}
      borderRadius="5px"
      _hover={{ color: T.text, bg: T.surfaceHover }}
      _focusVisible={focusRing}
      sx={coarseTarget}
      onClick={() => onChange(value)}
    />
  );
  return (
    <>
      {button("list", "List view", <MdViewList />)}
      {button("grid", "Grid view", <MdGridView />)}
    </>
  );
}
