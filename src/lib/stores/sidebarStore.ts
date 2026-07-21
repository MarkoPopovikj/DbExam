import { create } from "zustand"
import { persist } from "zustand/middleware"

interface SidebarStore {
  expandedGroups: Record<string, boolean>
  setGroupExpanded: (groupId: string, expanded: boolean) => void
  toggleGroupExpansion: (groupId: string) => void
  resetGroupsToDefault: () => void
}

const defaultExpandedGroups: Record<string, boolean> = {}

export const useSidebarStore = create<SidebarStore>()(
  persist(
    (set) => ({
      expandedGroups: defaultExpandedGroups,

      setGroupExpanded: (groupId: string, expanded: boolean) => {
        set((state) => ({
          expandedGroups: {
            ...state.expandedGroups,
            [groupId]: expanded,
          },
        }))
      },

      toggleGroupExpansion: (groupId: string) => {
        set((state) => ({
          expandedGroups: {
            ...state.expandedGroups,
            [groupId]: !state.expandedGroups[groupId],
          },
        }))
      },

      resetGroupsToDefault: () => {
        set({ expandedGroups: defaultExpandedGroups })
      },
    }),
    {
      name: "sidebar-state",
      partialize: (state) => ({
        expandedGroups: state.expandedGroups,
      }),
    },
  ),
)