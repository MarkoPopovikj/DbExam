import { create } from "zustand"

export type EntityMapFlowStep = "pick_zone" | "place_point"

export interface EntityFormData {
  unique_number: string
  entity_category_id: number
  zone_id: number
  location: { lat: number; lng: number } | null
  values: Record<number, any>
}

const INITIAL_DATA: EntityFormData = {
  unique_number: "",
  entity_category_id: 0,
  zone_id: 0,
  location: null,
  values: {},
}

interface EntityFormStore {
  formData: EntityFormData
  updateFormData: (data: Partial<EntityFormData>) => void
  resetForm: () => void
  currentStep: number
  setStep: (step: number) => void
  mapFlowStep: EntityMapFlowStep
  setMapFlowStep: (step: EntityMapFlowStep) => void
}

export const useEntityFormStore = create<EntityFormStore>((set) => ({
  formData: INITIAL_DATA,
  currentStep: 1,
  mapFlowStep: "pick_zone",
  updateFormData: (data) =>
    set((state) => ({
      formData: { ...state.formData, ...data },
    })),
  setMapFlowStep: (mapFlowStep) => set({ mapFlowStep }),
  setStep: (step) => set({ currentStep: step }),
  resetForm: () =>
    set({
      formData: INITIAL_DATA,
      currentStep: 1,
      mapFlowStep: "pick_zone",
    }),
}))
