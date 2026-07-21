import { create } from "zustand"

interface ZonesOverlayState {
  rightInset: number
  setRightInset: (value: number) => void
}

export const useZonesOverlayStore = create<ZonesOverlayState>()((set) => ({
  rightInset: 272,
  setRightInset: (value) => set({ rightInset: value }),
}))
