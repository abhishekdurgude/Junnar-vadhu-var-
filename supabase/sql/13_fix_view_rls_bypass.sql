-- =========================================================
-- FIX: profiles_with_age was created by the postgres role
-- (BYPASSRLS), so it ran with the view owner's privileges by
-- default and silently bypassed the profiles RLS policies —
-- every logged-in user saw every profile_type regardless of
-- visible_profile_type(). Mark it security_invoker so it
-- enforces RLS as the querying user instead.
-- =========================================================

alter view profiles_with_age set (security_invoker = true);
