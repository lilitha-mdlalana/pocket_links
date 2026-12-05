import { Box } from "@chakra-ui/react";
import { keyframes } from "@emotion/react";
import { T } from "@/styles/tokens";

/**
 * The highlighter. A solid yellow stroke behind a word, with uneven ends like a
 * real marker. Used for where you are (the active nav item, a page you are
 * filtering) and for what you pinned. Never for decoration.
 */
// The text starts in the page's text colour, so it reads on either ground
// before the stroke reaches it, and settles into ink on the yellow.
const draw = keyframes`
  from { background-size: 0% 100%; color: ${T.text}; }
  60% { color: ${T.text}; }
  to { background-size: 100% 100%; color: ${T.onMark}; }
`;

/**
 * `draw` sweeps the stroke in once, left to right, like a marker pass. The text
 * is visible throughout; with reduced motion the stroke is simply there.
 */
export default function Mark({ children, draw: drawIn = false, ...rest }: React.ComponentProps<typeof Box> & { draw?: boolean }) {
  return (
    <Box
      as="mark"
      bgColor={drawIn ? "transparent" : T.mark}
      bgImage={drawIn ? `linear-gradient(${T.mark}, ${T.mark})` : undefined}
      bgRepeat="no-repeat"
      bgSize="100% 100%"
      animation={drawIn ? `${draw} 0.9s cubic-bezier(0.16, 1, 0.3, 1) 0.25s both` : undefined}
      color={T.onMark}
      px="0.32em"
      mx="-0.32em"
      borderRadius="3px 8px 4px 9px"
      sx={{
        boxDecorationBreak: "clone",
        WebkitBoxDecorationBreak: "clone",
        "@media (prefers-reduced-motion: reduce)": { animation: "none" },
      }}
      {...rest}
    >
      {children}
    </Box>
  );
}
