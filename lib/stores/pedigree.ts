import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import type { Dog, PedigreeNode } from "@/lib/schemas/dog";

/**
 * Pedigree Store
 *
 * The slot-based pedigree chart renders every node unconditionally, so we
 * don't need an `expandedNodes` Set. Keeping the store to Sets/Maps would
 * require enableMapSet() from Immer; restricting to plain data keeps the
 * middleware config minimal.
 */
interface PedigreeState {
  selectedDog: Dog | null;
  pedigreeData: PedigreeNode[];
  generations: number;
}

interface PedigreeActions {
  setDog: (dog: Dog | null) => void;
  setPedigree: (pedigreeData: PedigreeNode[]) => void;
  setGenerations: (generations: number) => void;
  reset: () => void;
}

export type PedigreeStore = PedigreeState & PedigreeActions;

const initialState: PedigreeState = {
  selectedDog: null,
  pedigreeData: [],
  generations: 5,
};

export const usePedigreeStore = create<PedigreeStore>()(
  devtools(
    immer((set) => ({
      ...initialState,

      setDog: (dog) => {
        set((state) => {
          state.selectedDog = dog;
          if (dog === null) state.pedigreeData = [];
        });
      },

      setPedigree: (pedigreeData) => {
        set((state) => {
          state.pedigreeData = pedigreeData;
        });
      },

      setGenerations: (generations) => {
        set((state) => {
          state.generations = Math.max(1, Math.min(5, generations));
        });
      },

      reset: () => {
        set((state) => {
          state.selectedDog = null;
          state.pedigreeData = [];
          state.generations = 5;
        });
      },
    })),
    { name: "PedigreeStore" },
  ),
);
