/**
 * Colonnes produit que le site public a le droit de lire.
 *
 * Les prix d'achat, frais de transport, fournisseur et stock restent privés :
 * le rôle public (anon) de Supabase ne peut lire que ces colonnes-ci.
 * Ne pas remplacer par select("*"), sinon la requête est refusée.
 */
export const PUBLIC_PRODUCT_COLUMNS =
  "id,slug,name,short_description,description,image,images,category,origin,weight_grams,price,old_price,badge,in_stock,usage_tags,featured,sort_order,created_at,usage_ideas,recipe_title,recipe";
