import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";

/**
 * Modal Configuration
 */
interface ModalConfig {
  type: string;
  data: unknown;
}

/**
 * UI Store State
 */
interface UIState {
  mobileMenuOpen: boolean;
  currentSection: string;
  modalOpen: ModalConfig | null;
  sidebarOpen: boolean;
  theme: "light" | "dark" | "system";
}

/**
 * UI Store Actions
 */
interface UIActions {
  toggleMobileMenu: () => void;
  setMobileMenuOpen: (open: boolean) => void;
  setCurrentSection: (section: string) => void;
  openModal: (type: string, data?: unknown) => void;
  closeModal: () => void;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setTheme: (theme: "light" | "dark" | "system") => void;
}

/**
 * UI Store Type
 */
export type UIStore = UIState & UIActions;

/**
 * Initial State
 */
const initialState: UIState = {
  mobileMenuOpen: false,
  currentSection: "",
  modalOpen: null,
  sidebarOpen: true,
  theme: "system",
};

/**
 * UI Store
 * Manages global UI state including mobile menu, modals, current section,
 * sidebar, and theme preferences.
 */
export const useUIStore = create<UIStore>()(
  devtools(
    immer((set) => ({
      ...initialState,

      /**
       * Toggle mobile menu open/closed
       */
      toggleMobileMenu: () => {
        set((state) => {
          state.mobileMenuOpen = !state.mobileMenuOpen;
        });
      },

      /**
       * Set mobile menu open state
       */
      setMobileMenuOpen: (open: boolean) => {
        set((state) => {
          state.mobileMenuOpen = open;
        });
      },

      /**
       * Set the current active section
       */
      setCurrentSection: (section: string) => {
        set((state) => {
          state.currentSection = section;
        });
      },

      /**
       * Open a modal with specified type and data
       */
      openModal: (type: string, data: unknown = null) => {
        set((state) => {
          state.modalOpen = { type, data };
          // Close mobile menu when opening modal
          state.mobileMenuOpen = false;
        });
      },

      /**
       * Close the currently open modal
       */
      closeModal: () => {
        set((state) => {
          state.modalOpen = null;
        });
      },

      /**
       * Toggle sidebar open/closed
       */
      toggleSidebar: () => {
        set((state) => {
          state.sidebarOpen = !state.sidebarOpen;
        });
      },

      /**
       * Set sidebar open state
       */
      setSidebarOpen: (open: boolean) => {
        set((state) => {
          state.sidebarOpen = open;
        });
      },

      /**
       * Set theme preference
       */
      setTheme: (theme: "light" | "dark" | "system") => {
        set((state) => {
          state.theme = theme;
        });
      },
    })),
    { name: "UIStore" },
  ),
);
