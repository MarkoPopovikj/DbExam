export type AttributeDataType = "STRING" | "NUMERIC" | "BOOLEAN" | "LOOKUP" | "FILE"

/**
 * Attribute metadata - defines how each type should be displayed and behave
 */
export interface AttributeTypeMetadata {
  label: string
  description: string
  icon: string
  color: string
  requiresDictionary: boolean
}

/**
 * Type definitions for each attribute type
 * Extensible pattern for adding new types in the future
 */
export const ATTRIBUTE_DATA_TYPES: Record<
  AttributeDataType,
  AttributeTypeMetadata
> = {
  STRING: {
    label: "Text",
    description: "Short text input (max 255 chars)",
    icon: "🔤",
    color: "bg-gray-100 text-gray-900 border-gray-300",
    requiresDictionary: false,
  },
  NUMERIC: {
    label: "Number",
    description: "Integer or decimal number",
    icon: "🔢",
    color: "bg-green-100 text-green-900 border-green-300",
    requiresDictionary: false,
  },
  BOOLEAN: {
    label: "Yes/No",
    description: "True or false toggle",
    icon: "✓",
    color: "bg-purple-100 text-purple-900 border-purple-300",
    requiresDictionary: false,
  },
  LOOKUP: {
    label: "Lookup Value",
    description: "Select from predefined list",
    icon: "📋",
    color: "bg-blue-100 text-blue-900 border-blue-300",
    requiresDictionary: true,
  },
  FILE: {
    label: "File Upload",
    description: "Upload a document or image",
    icon: "📎",
    color: "bg-orange-100 text-orange-900 border-orange-300",
    requiresDictionary: false,
  }
}

/**
 * Options for type select dropdown
 */
export const TYPE_OPTIONS = Object.entries(ATTRIBUTE_DATA_TYPES).map(
  ([value, meta]) => ({
    value,
    label: `${meta.icon} ${meta.label}`,
    description: meta.description,
  }),
)

/**
 * Validation constraints
 */
export const ATTRIBUTE_CONSTRAINTS = {
  MAX_ATTRIBUTES_PER_CATEGORY: 50,
  NAME_MIN_LENGTH: 1,
  NAME_MAX_LENGTH: 100,
}
