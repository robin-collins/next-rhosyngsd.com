import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import type { Dog, PedigreeNode } from "@/lib/schemas/dog";

/**
 * Pedigree Store State
 */
interface PedigreeState {
  selectedDog: Dog | null;
  pedigreeData: PedigreeNode[];
  generations: number;
  expandedNodes: Set<string>;
}

/**
 * Pedigree Store Actions
 */
interface PedigreeActions {
  setDog: (dog: Dog | null) => void;
  setPedigree: (pedigreeData: PedigreeNode[]) => void;
  setGenerations: (generations: number) => void;
  toggleNode: (nodeId: string) => void;
  expandNode: (nodeId: string) => void;
  collapseNode: (nodeId: string) => void;
  expandAll: () => void;
  collapseAll: () => void;
  reset: () => void;
}

/**
 * Pedigree Store Type
 */
export type PedigreeStore = PedigreeState & PedigreeActions;

/**
 * Initial State
 */
const initialState: PedigreeState = {
  selectedDog: null,
  pedigreeData: [],
  generations: 5,
  expandedNodes: new Set<string>(),
};

/**
 * Pedigree Store
 * Manages pedigree viewer state including selected dog, pedigree tree data,
 * generation depth, and node expansion state.
 */
export const usePedigreeStore = create<PedigreeStore>()(
  devtools(
    immer((set) => ({
      ...initialState,

      /**
       * Set the selected dog
       */
      setDog: (dog: Dog | null) => {
        set((state) => {
          state.selectedDog = dog;
          // Reset pedigree data when changing dogs
          if (dog === null) {
            state.pedigreeData = [];
            state.expandedNodes.clear();
          }
        });
      },

      /**
       * Set the pedigree tree data
       */
      setPedigree: (pedigreeData: PedigreeNode[]) => {
        set((state) => {
          state.pedigreeData = pedigreeData;
          // Auto-expand first generation by default
          state.expandedNodes.clear();
          pedigreeData.forEach((node: PedigreeNode) => {
            if (node.gen === 1) {
              state.expandedNodes.add(node.id.toString());
            }
          });
        });
      },

      /**
       * Set the number of generations to display
       */
      setGenerations: (generations: number) => {
        set((state) => {
          state.generations = Math.max(1, Math.min(5, generations));
        });
      },

      /**
       * Toggle a node's expanded state
       */
      toggleNode: (nodeId: string) => {
        set((state) => {
          if (state.expandedNodes.has(nodeId)) {
            state.expandedNodes.delete(nodeId);
          } else {
            state.expandedNodes.add(nodeId);
          }
        });
      },

      /**
       * Expand a specific node
       */
      expandNode: (nodeId: string) => {
        set((state) => {
          state.expandedNodes.add(nodeId);
        });
      },

      /**
       * Collapse a specific node
       */
      collapseNode: (nodeId: string) => {
        set((state) => {
          state.expandedNodes.delete(nodeId);
        });
      },

      /**
       * Expand all nodes in the pedigree tree
       */
      expandAll: () => {
        set((state) => {
          state.pedigreeData.forEach((node: PedigreeNode) => {
            state.expandedNodes.add(node.id.toString());
          });
        });
      },

      /**
       * Collapse all nodes in the pedigree tree
       */
      collapseAll: () => {
        set((state) => {
          state.expandedNodes.clear();
        });
      },

      /**
       * Reset the pedigree store to initial state
       */
      reset: () => {
        set((state) => {
          state.selectedDog = null;
          state.pedigreeData = [];
          state.generations = 5;
          state.expandedNodes.clear();
        });
      },
    })),
    { name: "PedigreeStore" },
  ),
);
