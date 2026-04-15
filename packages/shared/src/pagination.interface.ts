/** Contrats communs de pagination réutilisés sur plusieurs endpoints. */
/** Enveloppe de réponse paginée générique. */
export interface PaginatedResponse<T> {
  data: T[];
  page: number;
  limit: number;
  total: number;
}

/** Paramètres de pagination communs à tous les endpoints liste. */
export interface PaginationParams {
  page: number;
  limit: number;
}
