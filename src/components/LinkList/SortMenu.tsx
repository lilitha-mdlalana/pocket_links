import { Button, Menu, MenuButton, MenuItemOption, MenuList, MenuOptionGroup } from "@chakra-ui/react";
import { FiChevronDown } from "react-icons/fi";
import { useRouter } from "next/router";
import { T } from "@/styles/tokens";
import { focusRing } from "@/styles/interaction";
import { SORTS, parseSort, type SortKey } from "@/utils/linkSort";

export default function SortMenu({ options = Object.keys(SORTS) as SortKey[] }: { options?: SortKey[] }) {
  const router = useRouter();
  const current = parseSort(router.query.sort);

  const choose = (value: string | string[]) => {
    const sort = value as SortKey;
    // A new order starts again from page 1; "newest" is the default, so keep the URL clean.
    const query = { ...router.query };
    delete query.page;
    if (sort === "newest") delete query.sort;
    else query.sort = sort;
    router.push({ pathname: router.pathname, query });
  };

  return (
    <Menu placement="bottom-end">
      <MenuButton
        as={Button}
        size="xs"
        variant="ghost"
        color={T.muted}
        fontWeight="500"
        rightIcon={<FiChevronDown />}
        _hover={{ color: T.text, bg: T.surfaceHover }}
        _active={{ color: T.text, bg: T.surfaceHover }}
        _focusVisible={focusRing}
        mr={1}
        sx={{ "@media (pointer: coarse)": { minHeight: "44px" } }}
      >
        {SORTS[current].label}
      </MenuButton>
      <MenuList bg={T.surface} borderColor={T.border} minW="170px" py={1} fontSize="sm">
        <MenuOptionGroup type="radio" value={current} onChange={choose}>
          {options.map((key) => (
            <MenuItemOption key={key} value={key} bg="transparent" color={T.text} _hover={{ bg: T.surfaceHover }}>
              {SORTS[key].label}
            </MenuItemOption>
          ))}
        </MenuOptionGroup>
      </MenuList>
    </Menu>
  );
}
