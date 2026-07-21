import { create } from "zustand"
import type { GeoJsonGeometry } from "@/types/GeoJSON"

interface ZoneFormState {
  name: Record<string, string>
  displayColor: string

  geom: GeoJsonGeometry | null

  updateName: (lang: string, value: string) => void
  setDisplayColor: (color: string) => void
  setGeom: (geom: GeoJsonGeometry | null) => void
  resetForm: () => void
}

const initialState = {
  name: { mk: "", en: "" },
  displayColor: "#3b82f6",
  geom: null,
}

export const useZoneFormStore = create<ZoneFormState>((set) => ({
  ...initialState,

  updateName: (lang, value) =>
    set((state) => ({
      name: { ...state.name, [lang]: value },
    })),

  setDisplayColor: (color) => set({ displayColor: color }),

  setGeom: (geom) => set({ geom }),

  resetForm: () => set(initialState),
}))
