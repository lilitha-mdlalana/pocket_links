import { useState, useEffect, useCallback } from "react";
import { useToast } from "@chakra-ui/react";
import { emitCategoryChanged, onCategoryChanged } from "@/utils/categoryEvents";

export interface Category {
  id: string;
  name: string;
  _count?: {
    links: number;
  };
}

interface UseCategoriesReturn {
  categories: Category[];
  isLoading: boolean;
  /** True when the list couldn't be loaded; show it inline with a retry. */
  loadFailed: boolean;
  createCategory: (name: string) => Promise<boolean>;
  renameCategory: (id: string, name: string) => Promise<boolean>;
  deleteCategory: (id: string) => Promise<boolean>;
  refreshCategories: () => Promise<void>;
}

const OFFLINE = "Check your connection and try again.";

async function messageFrom(res: Response) {
  const data = await res.json().catch(() => ({}));
  return typeof data?.message === "string" && res.status < 500 ? data.message : OFFLINE;
}

export function useCategories(): UseCategoriesReturn {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const toast = useToast();

  const fetchCategories = useCallback(async () => {
    setIsLoading(true);
    setLoadFailed(false);
    try {
      const response = await fetch("/api/category");
      if (!response.ok) throw new Error();
      setCategories(await response.json());
    } catch {
      setLoadFailed(true);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fail = (title: string, description: string) =>
    toast({ title, description, status: "error", duration: 4000, isClosable: true });

  const createCategory = async (name: string): Promise<boolean> => {
    try {
      const response = await fetch("/api/category", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() }),
      });
      if (!response.ok) {
        fail("Couldn't create that category", await messageFrom(response));
        return false;
      }
      const data = await response.json();
      setCategories((prev) => [...prev, data].sort((a, b) => a.name.localeCompare(b.name)));
      emitCategoryChanged();
      toast({ title: `Created “${data.name}”`, status: "success", duration: 2000 });
      return true;
    } catch {
      fail("Couldn't create that category", OFFLINE);
      return false;
    }
  };

  const renameCategory = async (id: string, name: string): Promise<boolean> => {
    try {
      const response = await fetch(`/api/category?id=${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() }),
      });
      if (!response.ok) {
        fail("Couldn't rename that category", await messageFrom(response));
        return false;
      }
      const data: Category = await response.json();
      setCategories((prev) =>
        prev.map((c) => (c.id === id ? { ...c, name: data.name } : c)).sort((a, b) => a.name.localeCompare(b.name)),
      );
      emitCategoryChanged();
      return true;
    } catch {
      fail("Couldn't rename that category", OFFLINE);
      return false;
    }
  };

  const deleteCategory = async (id: string): Promise<boolean> => {
    try {
      const response = await fetch(`/api/category?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!response.ok) {
        fail("Couldn't delete that category", await messageFrom(response));
        return false;
      }
      setCategories((prev) => prev.filter((cat) => cat.id !== id));
      emitCategoryChanged();
      toast({ title: "Category deleted", status: "success", duration: 2000 });
      return true;
    } catch {
      fail("Couldn't delete that category", OFFLINE);
      return false;
    }
  };

  useEffect(() => {
    fetchCategories();
    return onCategoryChanged(fetchCategories);
  }, [fetchCategories]);

  return {
    categories,
    isLoading,
    loadFailed,
    createCategory,
    renameCategory,
    deleteCategory,
    refreshCategories: fetchCategories,
  };
}
